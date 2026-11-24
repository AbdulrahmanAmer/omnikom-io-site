import type { APIRoute } from "astro";
import { loadPages } from "../lib/pages";
import { pageDescription, pageTitle, h1Words } from "../lib/seo";

/** PEWP WG-6: begins with "# ", links resolve to built pages. Each indexable page: its H1 text as the link text, its meta description (the page's own, else the layout fallback). */
export const GET: APIRoute = async ({ site }) => {
  const pages = (await loadPages()).filter((p) => !p.page.noindex);
  const home = pages.find((p) => p.page.path === "/")?.page;
  const lines = ["# Omnikom", ""];
  const homeDesc = home ? pageDescription(home) : "";
  if (homeDesc) lines.push(`> ${homeDesc}`, "");
  lines.push("## Pages", "");
  for (const { page } of pages) {
    const desc = pageDescription(page);
    lines.push(`- [${h1Words(page) || pageTitle(page)}](${new URL(page.path, site).href})${desc ? `: ${desc}` : ""}`);
  }
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
