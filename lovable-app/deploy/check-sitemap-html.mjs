// usage: node deploy/check-sitemap-html.mjs <publicDir> [--prerender <file>] [--fixture <json>]
//        node deploy/check-sitemap-html.mjs --base https://<host> [...]   reads each page by fetch instead of the folder
// For every <loc> of sitemap.xml: the page's raw html (no JS) has one h1, a title and one canonical = https://omnikom.io + path;
// the handoff pages' title is the seoTitle; sitemap and the prerender pages map list the same 200 pages. Exit 1 names each fault.
import { readFileSync, existsSync } from "node:fs";
import { checkSitemapHtml } from "./lib/built-html.js";

const args = process.argv.slice(2);
const opt = (n) => {
  const i = args.indexOf(n);
  return i < 0 ? null : args.splice(i, 2)[1];
};
const base = opt("--base");
const prerender = opt("--prerender") ?? new URL("./prerender.mjs", import.meta.url);
const fixture =
  opt("--fixture") ?? new URL("../src/test/fixtures/handoff-copy.json", import.meta.url);
const pub = args[0];
if (!base && !pub) {
  console.error(
    "usage: node deploy/check-sitemap-html.mjs <publicDir> | --base <url>  [--prerender <file>] [--fixture <json>]",
  );
  process.exit(2);
}
const sitemapXml = base
  ? await (await fetch(base + "/sitemap.xml", { signal: AbortSignal.timeout(60000) })).text()
  : readFileSync(pub + "/sitemap.xml", "utf8");
const read = base
  ? async (path) => {
      const r = await fetch(base + path, { signal: AbortSignal.timeout(60000) });
      return r.status === 200 ? await r.text() : null;
    }
  : async (_path, file) =>
      existsSync(pub + "/" + file) ? readFileSync(pub + "/" + file, "utf8") : null;
const faults = await checkSitemapHtml({
  sitemapXml,
  prerenderText: readFileSync(prerender, "utf8"),
  fixture: JSON.parse(readFileSync(fixture, "utf8")),
  read,
});
if (faults.length) {
  console.error("check-sitemap-html: " + faults.length + " fault(s)\n" + faults.join("\n"));
  process.exit(1);
}
console.log("check-sitemap-html: OK");
