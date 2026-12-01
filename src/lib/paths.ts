/** Paths that respect the site's base (e.g. /peafowl-site on github.io). */

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** A root-relative path, e.g. path("/favicon.svg") → "/peafowl-site/favicon.svg". */
export const path = (p: string) => `${base}${p}`;

/** An absolute URL on this site, for canonical links, social images and the sitemap. */
export const absolute = (p: string) => new URL(path(p), import.meta.env.SITE).href;
