// collect-trends.mjs: relative interest between up to 8 phrasings from Google Trends (unofficial web endpoints, no key), US, past 12 months.
// Chains comparisons of max 5 phrases through ONE anchor phrase so every phrase gets a number on the anchor's scale (anchor = 100).
// Polite: cookie from one page load, 6 s between calls, STOPS at the first 429 / non-JSON answer and records BLOCKED (never retries around it).
// Usage: node collect-trends.mjs <pewp dir> "<anchor>" "<p2>" "<p3>" ...   Writes research/trends-http.json
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
const [pewp, anchor, ...rest] = process.argv.slice(2);
if (!pewp || !anchor) { console.error('usage: node collect-trends.mjs <pewp dir> "<anchor>" "<phrase>" ...'); process.exit(2); }
const PROXY = process.env.TRENDS_NO_PROXY ? null : "127.0.0.1:1081";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0";
const jar = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "trends-")), "jar.txt");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const curl = (url) => { const out = execFileSync("curl", ["-s", "-m", "30", ...(PROXY ? ["--socks5-hostname", PROXY] : []), "-A", UA, "-b", jar, "-c", jar, "-L", "-w", "\n__HTTP__%{http_code}", url], { encoding: "utf8", maxBuffer: 5e7, timeout: 40000 }); const i = out.lastIndexOf("\n__HTTP__"); return { body: out.slice(0, i), status: Number(out.slice(i + 9)) }; };
const result = { generatedAt: new Date().toISOString(), source: "Google Trends web endpoints (trends.google.com/trends/api), geo=US, time='today 12-m', via "+(PROXY?"the US exit (ssh tunnel 34.42.198.254)":"the laptop's own connection (geo=US is a request parameter, so the numbers are still US interest)")+"", anchor, batches: [], phrases: {}, blocked: null };
const fail = (why) => { result.blocked = why; fs.writeFileSync(path.join(pewp, "research", "trends-http.json"), JSON.stringify(result, null, 1) + "\n"); console.log("BLOCKED: " + why + " | unblocks: the main session reads trends.google.com in the owner's browser (import-trends.mjs format) or the owner exports the compare page"); process.exit(3); };
const others = [...new Set(rest.filter((p) => p !== anchor))];
const groups = []; for (let i = 0; i < others.length; i += 4) groups.push([anchor, ...others.slice(i, i + 4)]);
const first = curl("https://trends.google.com/trends/explore?geo=US&hl=en-US"); if (first.status === 429) fail("429 on the cookie page");
for (const g of groups) {
  await sleep(6000);
  const req = { comparisonItem: g.map((k) => ({ keyword: k, geo: "US", time: "today 12-m" })), category: 0, property: "" };
  const ex = curl("https://trends.google.com/trends/api/explore?hl=en-US&tz=-60&req=" + encodeURIComponent(JSON.stringify(req)));
  if (ex.status !== 200) fail("explore HTTP " + ex.status + " for " + JSON.stringify(g));
  let widgets; try { widgets = JSON.parse(ex.body.replace(/^\)\]\}',?\n/, "")).widgets; } catch { fail("explore answered non-JSON for " + JSON.stringify(g) + ": " + ex.body.slice(0, 80).replace(/\s+/g, " ")); }
  const w = widgets.find((x) => x.id === "TIMESERIES"); if (!w) fail("no TIMESERIES widget");
  await sleep(6000);
  const ml = curl("https://trends.google.com/trends/api/widgetdata/multiline?hl=en-US&tz=-60&req=" + encodeURIComponent(JSON.stringify(w.request)) + "&token=" + encodeURIComponent(w.token));
  if (ml.status !== 200) fail("multiline HTTP " + ml.status + " for " + JSON.stringify(g));
  let tl; try { tl = JSON.parse(ml.body.replace(/^\)\]\}',?\n/, "")).default.timelineData; } catch { fail("multiline answered non-JSON: " + ml.body.slice(0, 80).replace(/\s+/g, " ")); }
  const avg = g.map((_, i) => tl.length ? tl.reduce((s, p) => s + (p.value[i] || 0), 0) / tl.length : 0);
  const peak = g.map((_, i) => tl.reduce((s, p) => Math.max(s, p.value[i] || 0), 0));
  result.batches.push({ phrases: g, points: tl.length, from: tl[0]?.formattedTime, to: tl[tl.length - 1]?.formattedTime, averages: avg, peaks: peak });
}
// put everything on the anchor scale (anchor average = 100)
const aAvgs = result.batches.map((b) => b.averages[0]);
result.batches.forEach((b, bi) => b.phrases.forEach((p, i) => { const scale = aAvgs[bi] > 0 ? 100 / aAvgs[bi] : null; result.phrases[p] = { avgOnAnchorScale: scale == null ? null : Math.round(b.averages[i] * scale * 10) / 10, rawAverageInBatch: Math.round(b.averages[i] * 10) / 10, batch: bi }; }));
result.note = "Trends numbers are relative interest, not search counts. 0 means too little data for Google to chart. Anchor scale = this phrase's 12-month average set to 100.";
fs.writeFileSync(path.join(pewp, "research", "trends-http.json"), JSON.stringify(result, null, 1) + "\n");
console.log(JSON.stringify(result.phrases));
