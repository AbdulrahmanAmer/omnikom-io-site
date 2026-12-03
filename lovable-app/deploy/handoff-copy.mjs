// usage: node deploy/handoff-copy.mjs <handoff.md> --write [skip-rules.json]   writes src/test/fixtures/handoff-copy.json (the pages of this phase)
//        node deploy/handoff-copy.mjs <handoff.md> --check [skip-rules.json]   exit 1 and the first differing block when the JSON is not what the md gives
// The md is never committed (public repo); only the JSON of the pages that are live is. The optional skip-rules file
// (kept beside the md, never committed) adds deferred entries {mdLine, startsWith, reason} for lines that are not page copy.
import { readFileSync, writeFileSync } from "node:fs";
import {
  CUTS,
  DEFERRED,
  PHASE_PATHS,
  extractPages,
  firstDifference,
  renderJson,
} from "./lib/handoff-copy.js";

const JSON_FILE = new URL("../src/test/fixtures/handoff-copy.json", import.meta.url);
const [mdPath, mode, rulesPath] = process.argv.slice(2);
if (!mdPath || !["--write", "--check"].includes(mode)) {
  console.error(
    "usage: node deploy/handoff-copy.mjs <handoff.md> --write|--check [skip-rules.json]",
  );
  process.exit(2);
}
let pages;
try {
  const rules = rulesPath ? JSON.parse(readFileSync(rulesPath, "utf8")) : [];
  pages = extractPages(readFileSync(mdPath, "utf8"), PHASE_PATHS, CUTS, [...DEFERRED, ...rules]);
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
