// check-picks.mjs: every title and meta in page-copy-picks.json must be a verbatim line (or table cell) of a CEO doc at the stated line, fit its limit unless flagged, and every phrase must exist in search-data.json.
// Usage: node check-picks.mjs <repo root>   Exit 0 PASS, 1 FAIL.
import fs from "node:fs";
import path from "node:path";
const root = process.argv[2]; if (!root) { console.error("usage: node check-picks.mjs <repo root>"); process.exit(2); }
const docs = { v1: "doc/OMNIKOM_IO_Real_Estate_Cold_Calling_Website_Build_Brief.md", v2: "doc/OMNIKOM_IO_Unified_Growth_Team_Website_Strategy_and_Full_Copy_v2.md" };
const lines = Object.fromEntries(Object.entries(docs).map(([k, f]) => [k, fs.readFileSync(path.join(root, f), "utf8").split("\n")]));
const picks = JSON.parse(fs.readFileSync(path.join(root, ".pewp/plan-scope/page-copy-picks.json"), "utf8"));
const SD = JSON.parse(fs.readFileSync(path.join(root, ".pewp/research/search-data.json"), "utf8"));
const phrases = new Set(SD.phrases.map((p) => p.phrase));
const dec = (s) => s.replace(/&amp;/g, "&");
const bad = [];
let n = 0;
for (const p of picks.picks) {
  for (const [kind, limit] of [["title", 60], ["meta", 160]]) {
    const o = p[kind]; if (!o) { if (!p.flags.some((f) => f.startsWith("GAP " + kind))) bad.push(p.path + " " + kind + " is empty but not flagged GAP"); continue; }
    n++;
    const src = lines[o.doc]?.[o.line - 1];
    if (!src || !dec(src).includes(dec(o.text))) bad.push(p.path + " " + kind + ": text is not on " + o.doc + " line " + o.line);
    if ([...o.text].length !== o.chars) bad.push(p.path + " " + kind + ": chars " + o.chars + " is not the real length " + [...o.text].length);
    if ((o.chars <= limit) !== o.fits) bad.push(p.path + " " + kind + ": fits flag is wrong");
    if (!o.fits && !p.flags.some((f) => f.startsWith(kind.toUpperCase() + " OVER"))) bad.push(p.path + " " + kind + ": over the limit and not flagged");
  }
  if (p.phrase && !phrases.has(p.phrase.phrase)) bad.push(p.path + ": phrase '" + p.phrase.phrase + "' is not in search-data.json");
}
if (bad.length) { for (const b of bad) console.log("FAIL " + b); console.log("FAIL check-picks: " + bad.length + " problem(s)"); process.exit(1); }
console.log("PASS check-picks: " + n + " title/meta values are verbatim at their lines, lengths and flags agree, phrases exist in the data");
