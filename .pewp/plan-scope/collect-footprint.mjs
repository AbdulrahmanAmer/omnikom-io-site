// collect-footprint.mjs: weak footprint signal for the old omnikom.io URLs: Common Crawl index (latest crawls) + Wayback CDX. Polite: 3 s apart, stops at the first 429/503.
// Usage: node collect-footprint.mjs <pewp dir>   Writes research/footprint.json (raw rows + per-path summary). Wayback raw rows are also kept in research/wayback-cdx-raw.json.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const pewp = process.argv[2]; if (!pewp) { console.error("usage: node collect-footprint.mjs <pewp dir>"); process.exit(2); }
const UA = "omnikom-relaunch-research/1.0 (owner-authorised, polite)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url) => { const out = execFileSync("curl", ["-s", "-m", "90", "-A", UA, "-w", "\n__HTTP__%{http_code}", url], { encoding: "utf8", maxBuffer: 5e7, timeout: 100000 }); const i = out.lastIndexOf("\n__HTTP__"); return { body: out.slice(0, i), status: Number(out.slice(i + 9)) }; };
const norm = (u) => { try { const x = new URL(u); let p = x.pathname.replace(/\/+$/, ""); return p || "/"; } catch { return null; } };
const result = { generatedAt: new Date().toISOString(), commoncrawl: { crawls: [], rows: [], stopped: null }, wayback: { rows: 0, htmlPaths: {} } };
const col = JSON.parse(get("https://index.commoncrawl.org/collinfo.json").body);
let errs = 0;
for (const c of col.slice(0, 6)) {
  await sleep(3000);
  const res = get(c["cdx-api"] + "?url=omnikom.io/*&output=json&fl=url,status,timestamp,mime&limit=2000");
  if (res.status === 429 || res.status === 503 || res.status === 403) { result.commoncrawl.stopped = c.id + " HTTP " + res.status; break; }
  if (res.status !== 200 && res.status !== 404) { result.commoncrawl.crawls.push({ id: c.id, http: res.status, rows: null, note: "ERROR: the index did not answer; this is NOT 'no captures'" }); errs++; if (errs >= 2) { result.commoncrawl.stopped = "two crawls in a row answered HTTP " + res.status + ": BLOCKED, no Common Crawl signal"; break; } continue; }
  const lines = res.body.split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
  result.commoncrawl.crawls.push({ id: c.id, http: res.status, rows: lines.length, note: res.status === 404 ? "no captures (404 from the index = none for this url)" : "" });
  for (const l of lines) result.commoncrawl.rows.push({ crawl: c.id, ...l, path: norm(l.url) });
}
const wb = JSON.parse(fs.readFileSync(path.join(pewp, "research", "wayback-cdx-raw.json"), "utf8")).slice(1);
result.wayback.rows = wb.length;
for (const [url, ts, st, mime] of wb) {
  if (!/text\/html/.test(mime) || /wp-(content|admin|includes|json)|xmlrpc|feed|\?/.test(url) || !/^2|3/.test(st)) continue;
  const p = norm(url); (result.wayback.htmlPaths[p] ??= []).push(ts.slice(0, 8) + ":" + st);
}
fs.writeFileSync(path.join(pewp, "research", "footprint.json"), JSON.stringify(result, null, 1) + "\n");
console.log(JSON.stringify({ commoncrawl: result.commoncrawl.crawls, stopped: result.commoncrawl.stopped, ccRows: result.commoncrawl.rows.length, waybackHtmlPaths: Object.keys(result.wayback.htmlPaths) }));
