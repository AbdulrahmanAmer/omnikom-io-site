// @ts-check
/**
 * omnikom.io: static Astro site. Two builds (scripts/build.mjs sets the flags; never set them by hand for a deploy):
 *   production (default)  -> dist/          proposed claims, copy gaps and placeholder photos are dropped from the HTML
 *   preview (owner review) -> dist-preview/  PUBLIC_SHOW_PROPOSED=1 and PUBLIC_ALLOW_PLACEHOLDERS=1: shown, with dashed markers
 * Any preview flag sends the output to dist-preview/, so dist/ can never hold a preview build.
 */
import { defineConfig } from "astro/config";
import { readdir, readFile, rm } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const showProposed = process.env.PUBLIC_SHOW_PROPOSED === "1";
const allowPlaceholders = process.env.PUBLIC_ALLOW_PLACEHOLDERS === "1";
const preview = showProposed || allowPlaceholders;

/** @param {string} dir @returns {Promise<string[]>} */
async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

/**
 * Stock photos are design-sample placeholders (owner ruling 2026-11-23 13:36) and must never ship. Production builds
 * delete public/placeholder/ from the output and FAIL if any built file still points at /placeholder/.
 * @returns {import("astro").AstroIntegration}
 */
function placeholderGuard() {
  return {
    name: "omnikom-placeholder-guard",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        if (allowPlaceholders) {
          logger.warn("PREVIEW build: placeholder photos allowed. Never deploy dist-preview/.");
          return;
        }
        await rm(join(out, "placeholder"), { recursive: true, force: true });
        const hits = [];
        for (const f of await walk(out)) {
          if (!/\.(html|css|js|mjs|xml|txt|json|webmanifest|svg)$/i.test(f)) continue;
          if ((await readFile(f, "utf8")).includes("/placeholder/")) hits.push(relative(out, f));
        }
        if (hits.length) {
          throw new Error(`placeholder-guard: the production build references /placeholder/ in: ${hits.join(", ")}. Placeholder photos never ship.`);
        }
        logger.info("placeholder-guard: no placeholder photo in the production output.");
      },
    },
  };
}

export default defineConfig({
  site: "https://omnikom.io",
  output: "static",
  trailingSlash: "always",
  outDir: preview ? "./dist-preview" : "./dist",
  compressHTML: true,
  devToolbar: { enabled: false },
  build: {
    format: "directory",
    // PEWP WG-1: no render-blocking stylesheet. Each page's CSS is small enough to inline (gate checks <= 14 KiB gzip).
    inlineStylesheets: "always",
    assets: "_assets",
  },
  server: { port: 5193, host: "127.0.0.1" },
  integrations: [placeholderGuard()],
});
