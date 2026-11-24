import type { APIRoute } from "astro";
import { IS_PREVIEW } from "../lib/env";

/** Search and AI crawlers named on purpose, so an "allow" is on record for each (PEWP AEO). */
const BOTS = ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended", "Bingbot"];

export const GET: APIRoute = ({ site }) => {
  const body = IS_PREVIEW
    ? "User-agent: *\nDisallow: /\n"
    : [
        ...BOTS.map((b) => `User-agent: ${b}\nAllow: /\n`),
        "User-agent: *\nAllow: /\n",
        `Sitemap: ${new URL("/sitemap.xml", site).href}\n`,
      ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
