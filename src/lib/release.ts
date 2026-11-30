import { site, releasesUrl } from "../site.config";
import { env } from "./env";

export type Platform = "windows" | "macos" | "linux";

export interface Installer {
  platform: Platform;
  label: string;
  note: string;
  url: string;
  sizeMb?: number;
}

export interface ReleaseInfo {
  version: string;
  date?: string;
  stars?: number;
  installers: Installer[];
  /** True when the data came from GitHub at build time. */
  live: boolean;
}

/** Installer kinds, matched against the file names Tauri produces. */
const KINDS: { platform: Platform; label: string; note: string; match: RegExp }[] = [
  { platform: "windows", label: ".exe installer", note: "Recommended · Windows 10/11", match: /-setup\.exe$/i },
  { platform: "windows", label: ".msi", note: "For managed installs", match: /\.msi$/i },
  { platform: "macos", label: ".dmg", note: "Apple silicon & Intel · macOS 10.15+", match: /\.dmg$/i },
  { platform: "linux", label: ".AppImage", note: "Any distro · updates itself", match: /\.AppImage$/i },
  { platform: "linux", label: ".deb", note: "Debian, Ubuntu", match: /\.deb$/i },
  { platform: "linux", label: ".rpm", note: "Fedora, openSUSE", match: /\.rpm$/i },
];

function fallback(): ReleaseInfo {
  return {
    version: site.fallbackVersion,
    live: false,
    installers: KINDS.map(({ platform, label, note }) => ({ platform, label, note, url: releasesUrl })),
  };
}

async function gh(path: string): Promise<any> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "peafowl-site-build",
  };
  const token = env("GITHUB_TOKEN");
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`https://api.github.com/${path}`, { headers, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`GitHub ${path}: ${res.status}`);
  return res.json();
}

let cached: Promise<ReleaseInfo> | undefined;

/**
 * Latest release, looked up once per build. Before launch (private repo) or
 * if GitHub can't be reached, falls back to the version in site.config and
 * links to the releases page.
 */
export function getRelease(): Promise<ReleaseInfo> {
  if (!site.launched) return Promise.resolve(fallback());
  cached ??= (async () => {
    try {
      const [release, repo] = await Promise.all([gh(`repos/${site.repo}/releases/latest`), gh(`repos/${site.repo}`)]);
      const assets: { name: string; browser_download_url: string; size: number }[] = release.assets ?? [];
      const installers: Installer[] = [];
      for (const kind of KINDS) {
        const asset = assets.find((a) => kind.match.test(a.name) && !a.name.endsWith(".sig"));
        installers.push({
          platform: kind.platform,
          label: kind.label,
          note: kind.note,
          url: asset?.browser_download_url ?? releasesUrl,
          sizeMb: asset ? Math.round((asset.size / 1048576) * 10) / 10 : undefined,
        });
      }
      return {
        version: String(release.tag_name ?? site.fallbackVersion).replace(/^v/, ""),
        date: release.published_at,
        stars: repo.stargazers_count,
        installers,
        live: true,
      };
    } catch (err) {
      console.warn(`[release] Using fallback release info: ${(err as Error).message}`);
      return fallback();
    }
  })();
  return cached;
}
