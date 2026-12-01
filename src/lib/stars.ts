/** GitHub star count, fetched in the visitor's browser and cached for an hour. */

const TTL = 60 * 60 * 1000;

export function formatStars(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${Math.round(n / 1000)}k`;
}

/**
 * Resolves to the star count, or null when the repo is private (GitHub
 * answers 404), unreachable or rate-limited. Results, including "not
 * public yet", are cached in sessionStorage so each visitor asks at most
 * once an hour.
 */
export async function loadStars(repo: string): Promise<number | null> {
  const key = `peafowl-stars:${repo}`;
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (cached && Date.now() - cached.at < TTL) return cached.stars;
  } catch {}

  let stars: number | null = null;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
      referrerPolicy: "no-referrer",
      credentials: "omit",
    });
    if (res.ok) {
      const data = await res.json();
      if (typeof data.stargazers_count === "number" && !data.private) stars = data.stargazers_count;
    } else if (res.status !== 404) {
      return null; // rate limit or outage: don't cache, try again next page load
    }
  } catch {
    return null;
  }
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), stars }));
  } catch {}
  return stars;
}
