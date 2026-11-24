// check-redirects.mjs: deterministic checks of migration/redirect-map.md against migration/_redirects.draft and the 17-page list.
// Usage: node check-redirects.mjs <repo root>   Exit 0 = all pass, 1 = any FAIL. Prints one line per check.
import fs from "node:fs";
import path from "node:path";
const root = process.argv[2]; if (!root) { console.error("usage: node check-redirects.mjs <repo root>"); process.exit(2); }
const map = fs.readFileSync(path.join(root, "migration/redirect-map.md"), "utf8").split("\n");
const draft = fs.readFileSync(path.join(root, "migration/_redirects.draft"), "utf8").split("\n");
const urls60 = fs.readFileSync(path.join(root, "migration/live-2026-11-23/urls.txt"), "utf8").split("\n").map((x) => x.trim()).filter(Boolean);
const PAGES = new Set(["/", "/cold-calling/", "/real-estate-agents/", "/brokerages-teams/", "/wholesalers/", "/real-estate-investors/", "/pricing/", "/how-it-works/", "/case-studies/", "/contact/", "/thank-you/", "/about/", "/faq/", "/privacy/", "/terms/", "/cookies/", "/compliance/"]);
const results = []; const bad = (n, msg) => results.push({ n, ok: false, msg }); const ok = (n, msg) => results.push({ n, ok: true, msg });
const normSlash = (p) => (p === "/" ? "/" : p.replace(/\/+$/, ""));
// table rows: | BT/old BT | decision | reason |   (BT = backtick, written as \x60 so this file has none)
const ROW = /^\| \x60(\/[^\x60]*)\x60 \| (keep at the same path|301 to |410 gone)/;
const rows = []; let inExtra = false;
for (const l of map) {
  if (/^## Extra old addresses/.test(l)) inExtra = true;
  const m = l.match(ROW); if (!m) continue;
  const dec = m[2].startsWith("keep") ? "keep" : m[2].startsWith("301") ? "301" : "410";
  const tgt = dec === "301" ? (l.match(/301 to \x60([^\x60]+)\x60/) || [])[1] : dec === "keep" ? (l.match(/new \x60([^\x60]+)\x60/) || [])[1] : null;
  rows.push({ old: m[1], dec, tgt, extra: inExtra });
}
const main = rows.filter((r) => !r.extra), extra = rows.filter((r) => r.extra);
const inv = new Set(urls60.map(normSlash)), mapped = new Set(main.map((r) => normSlash(r.old)));
const missing = [...inv].filter((u) => !mapped.has(u)), unknown = [...mapped].filter((u) => !inv.has(u));
(urls60.length === 60 && main.length === 60 && !missing.length && !unknown.length && mapped.size === 60 ? ok : bad)("R-01 every one of the 60 live paths has exactly one row", "inventory " + urls60.length + ", rows " + main.length + (missing.length ? ", missing " + missing.join(",") : "") + (unknown.length ? ", not in inventory " + unknown.join(",") : ""));
const cnt = (a, d) => a.filter((r) => r.dec === d).length;
(cnt(main, "keep") === 9 && cnt(main, "301") === 18 && cnt(main, "410") === 33 ? ok : bad)("R-02 summary counts are 9 keep, 18 move, 33 gone", "keep " + cnt(main, "keep") + ", 301 " + cnt(main, "301") + ", 410 " + cnt(main, "410"));
(extra.length === 3 ? ok : bad)("R-03 three extra addresses are listed", "extras " + extra.length);
const t301 = rows.filter((r) => r.dec === "301");
const badT = t301.filter((r) => !PAGES.has(r.tgt) || r.tgt === "/");
(!badT.length ? ok : bad)("R-04 every 301 goes to one of the 17 pages and none to /", badT.length ? "bad: " + badT.map((r) => r.old + "->" + r.tgt).join(", ") : t301.length + " rules checked");
const redirectedOld = new Set(rows.filter((r) => r.dec !== "keep").map((r) => normSlash(r.old)));
const chain = t301.filter((r) => redirectedOld.has(normSlash(r.tgt)));
(!chain.length ? ok : bad)("R-05 no chain: no 301 target is itself redirected or gone", chain.length ? "chain: " + chain.map((r) => r.old + "->" + r.tgt).join(", ") : "none");
const badK = rows.filter((r) => r.dec === "keep" && normSlash(r.tgt || "") !== normSlash(r.old));
(!badK.length ? ok : bad)("R-06 keep rows keep the same path", badK.length ? badK.map((r) => r.old + "->" + r.tgt).join(", ") : cnt(rows, "keep") + " rows");
const rules = draft.filter((l) => /^\//.test(l)).map((l) => l.trim().split(/\s+/));
const malformed = rules.filter((x) => x.length !== 3 || x[2] !== "301");
const fromTo = new Map(); for (const [f, t] of rules) fromTo.set(f, t);
const expect = new Map(); for (const r of t301) { expect.set(r.old, r.tgt); expect.set(r.old + "/", r.tgt); }
const diff = []; for (const [f, t] of expect) if (fromTo.get(f) !== t) diff.push(f + " expected " + t + " got " + (fromTo.get(f) || "no rule"));
for (const f of fromTo.keys()) if (!expect.has(f)) diff.push(f + " has a rule but the map does not say 301");
(!malformed.length && !diff.length ? ok : bad)("R-07 _redirects.draft is exactly the 301 rows (both slash forms, status 301 only)", (malformed.length ? "malformed: " + malformed.map((x) => x.join(" ")).join("; ") + ". " : "") + (diff.length ? diff.join("; ") : rules.length + " rules, 0 differences"));
(rules.length <= 2000 && !rules.some(([f]) => f.includes("*")) ? ok : bad)("R-08 within Cloudflare Pages limits (<=2000 static rules, no wildcards)", rules.length + " rules");
const mapText = map.join("\n");
const states = ["GSC", "Common Crawl", "Wayback"].map((s) => [s, new RegExp(s + "[^\\n]*(BLOCKED|NOT DONE|none|only)", "i").test(mapText)]);
(states.every(([, v]) => v) ? ok : bad)("R-09 the map states the data status of Search Console, Common Crawl and Wayback", states.map(([s, v]) => s + ":" + (v ? "stated" : "MISSING")).join(", "));
let fails = 0; for (const r of results) { console.log((r.ok ? "PASS " : "FAIL ") + r.n + ": " + r.msg); if (!r.ok) fails++; }
console.log(fails ? "FAIL check-redirects: " + fails + " of " + results.length : "PASS check-redirects: " + results.length + " checks");
process.exit(fails ? 1 : 0);
