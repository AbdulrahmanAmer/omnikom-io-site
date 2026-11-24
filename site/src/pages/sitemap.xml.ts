import type { APIRoute } from "astro";
import { loadPages } from "../lib/pages";

/** Indexable pages only. No lastmod: a build-clock date would make two builds differ (PEWP GT-013). */
export const GET: APIRoute = async ({ site }) => {
  const urls = (await loadPages())
    .filter((p) => !p.page.noindex)
    .map((p) => `  <url><loc>${new URL(p.page.path, site).href}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
