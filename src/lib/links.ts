/**
 * Attributes for a link: pages on other sites open in a new tab (with
 * rel="noopener"); links within this site, and direct file downloads,
 * stay in the same tab.
 */
export function linkAttrs(href: string, opts: { download?: boolean } = {}) {
  const external = /^https?:\/\//.test(href);
  return external && !opts.download ? { target: "_blank", rel: "noopener" } : {};
}
