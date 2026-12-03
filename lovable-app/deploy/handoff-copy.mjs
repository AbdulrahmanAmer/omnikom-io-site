// usage: node deploy/handoff-copy.mjs <handoff.md> --write   writes src/test/fixtures/handoff-copy.json (the pages of this phase)
//        node deploy/handoff-copy.mjs <handoff.md> --check   exit 1 and the first differing block when the JSON is not what the md gives
// The md is never committed (public repo); only the JSON of the pages that are live is.
import { readFileSync, writeFileSync } from "node:fs";
import { extractPages, firstDifference, renderJson } from "./lib/handoff-copy.js";

const JSON_FILE = new URL("../src/test/fixtures/handoff-copy.json", import.meta.url);
const [mdPath, mode] = process.argv.slice(2);
if (!mdPath || !["--write", "--check"].includes(mode)) {
  console.error("usage: node deploy/handoff-copy.mjs <handoff.md> --write|--check");
  process.exit(2);
}
let pages;
try {
  pages = extractPages(readFileSync(mdPath, "utf8"));
} catch (e) {
  console.error("handoff-copy: " + e.message);
  process.exit(1);
}
if (mode === "--write") {
  writeFileSync(JSON_FILE, renderJson(pages));
  console.log(
    "handoff-copy: wrote " +
      pages.length +
      " pages, " +
      pages.reduce((n, p) => n + p.blocks.length, 0) +
      " blocks",
  );
} else {
  const diff = firstDifference(JSON.parse(readFileSync(JSON_FILE, "utf8")).pages, pages);
  if (diff) {
    console.error("handoff-copy: the JSON differs from the md. First difference: " + diff);
    process.exit(1);
  }
  console.log("handoff-copy: OK, the JSON is what the md gives (" + pages.length + " pages)");
}
