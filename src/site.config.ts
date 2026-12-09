/** Site-wide settings: product name, URLs and the release fallback. */
export const site = {
  name: "Peafowl",
  /** Where the site is served; set by astro.config (SITE_URL + BASE_PATH). */
  url: new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href,
  tagline: "Your API collections, in Git.",
  /** The home page's <title>, after "Peafowl: ". */
  homeTitle: "Open-source Postman alternative, collections in Git",
  description:
    "Peafowl is an open-source, local-first Postman alternative. Collections and environments are plain JSON files you share through Git. No account, no cloud.",
  repo: "Coding-Hands/Peafowl",
  sampleWorkspace: "https://github.com/Coding-Hands/sample-workspace.git",
  /** Used when the build can't reach GitHub's release API (offline builds, rate limits). */
  fallbackVersion: "0.3.2",
  /** Size of the Windows .exe installer, rounded (v0.2.0: 5.23 MB). */
  installerSizeMb: 5,
} as const;

/**
 * Microsoft Clarity project ID (the code in the dashboard's tracking snippet).
 * It's public: it ends up in the page. Empty turns Clarity off.
 */
export const clarityId: string = "zn7adtpq19";

/** Production builds only, so local development isn't recorded. */
export const clarityEnabled = import.meta.env.PROD && clarityId !== "";

export const repoUrl = `https://github.com/${site.repo}`;
export const releasesUrl = `${repoUrl}/releases/latest`;
export const docsUrl = `${repoUrl}/tree/main/docs`;
export const fileUrl = (path: string) => `${repoUrl}/blob/main/${path}`;
