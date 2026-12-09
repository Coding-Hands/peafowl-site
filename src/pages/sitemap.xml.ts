import type { APIRoute } from "astro";
import { absolute } from "../lib/paths";

/** Every indexable page. Add new pages here (the 404 page stays out). */
const pages = ["/", "/postman-alternative/", "/vs/postman/"];

export const GET: APIRoute = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .map((p) => `  <url><loc>${absolute(p)}</loc></url>`)
      .join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
