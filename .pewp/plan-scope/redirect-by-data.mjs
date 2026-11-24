// redirect-by-data.mjs: given a Search Console page export ([{page, clicks, impressions}], the format migrate.mjs --gsc-file takes),
// list every old URL that the map sets to 410 or marks UNSURE yet has clicks or impressions. Those rows need a human decision (301 or keep).
// It never edits the map. Usage: node redirect-by-data.mjs <repo root> <gsc-export.json> [--min-impressions 1]
import fs from "node:fs";
import path from "node:path";
const [root, file, ...rest] = process.argv.slice(2);
if (!root || !file) { console.error("usage: node redirect-by-data.mjs <repo root> <gsc-export.json> [--min-impressions N]"); process.exit(2); }
const minI = Number(rest[rest.indexOf("--min-impressions") + 1]) || 1;
const map = fs.readFileSync(path.join(root, "migration/redirect-map.md"), "utf8").split("\n");
const j = JSON.parse(fs.readFileSync(file, "utf8")); const data = Array.isArray(j) ? j : j.rows;
if (!Array.isArray(data)) { console.error("FAIL: the export has no rows array"); process.exit(1); }
const pathOf = (u) => { try { const p = new URL(u, "https://omnikom.io").pathname.replace(/\/+$/, ""); return p || "/"; } catch { return null; } };
const sig = new Map();
for (const r of data) { const p = pathOf(r.page || (r.keys && r.keys[0])); if (!p) continue; const o = sig.get(p) || { clicks: 0, impressions: 0 }; o.clicks += r.clicks || 0; o.impressions += r.impressions || 0; sig.set(p, o); }
const ROW = /^\| \x60(\/[^\x60]*)\x60 \| (keep at the same path|301 to |410 gone)([^|]*)\| (.*) \|$/;
const flagged = [];
for (const l of map) {
  const m = l.match(ROW); if (!m) continue;
  const old = m[1].replace(/\/+$/, "") || "/", s = sig.get(old);
  const gone = m[2].startsWith("410"), unsure = /UNSURE/.test(l);
  if (s && (s.clicks > 0 || s.impressions >= minI) && (gone || unsure)) flagged.push({ old, decision: m[2].trim(), unsure, ...s });
}
flagged.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);
console.log("export rows:", data.length, "| old paths with any signal:", sig.size, "| 410 or UNSURE rows with signal:", flagged.length);
for (const f of flagged) console.log(("REVIEW " + f.old).padEnd(52), f.decision.padEnd(8), "clicks", String(f.clicks).padStart(5), "impressions", String(f.impressions).padStart(7), f.unsure ? "(UNSURE)" : "");
process.exit(0);
