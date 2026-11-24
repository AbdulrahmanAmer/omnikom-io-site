// collect-autocomplete.mjs: US-localised autocomplete from Google (suggestqueries, client=firefox) and Bing (osjson, mkt/cc en-US),
// written in PEWP's capture format (stages/research.md, research-autocomplete.mjs) into <pewp>/captures/autocomplete/<id>--http.<engine>.json.
// Authorised by the owner (chat 2026-11-23 16:07: "gather the data and analyze it"). The skill's own scripts never fetch autocomplete; this one is ours.
// Polite: one request at a time, ~1.3 s apart, stops an engine at the first non-200 or non-JSON answer (429, 403, "sorry" page). Resumes: a file under 30 days old is kept.
// Requests leave through the project's own US exit (ssh tunnel, socks5 127.0.0.1:1081, 34.42.198.254) when it answers; otherwise the run stops (never silently from Egypt).
// Usage: node collect-autocomplete.mjs <pewp dir> [--dry]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const pewp = process.argv[2]; const dry = process.argv.includes("--dry");
if (!pewp) { console.error("usage: node collect-autocomplete.mjs <pewp dir> [--dry]"); process.exit(2); }
const OUT = path.join(pewp, "captures", "autocomplete");
const PROXY = "127.0.0.1:1081";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0";
const DELAY = 1300;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// seeds: [phrase, group, expand a-z?]
const S = [];
const add = (group, list, expand = false) => list.forEach((p) => S.push([p, group, expand]));

// ---- owner scope add 16:12: all five awareness levels, and "any location in the US" ----
const NEW = [];
const addN = (group, list) => list.forEach((p) => NEW.push([p, group, false]));
addN("L1-unaware", ["how to get more seller leads", "how to find motivated sellers", "how to get more listings", "off market real estate leads", "how to find off market properties", "motivated seller leads", "real estate lead generation for agents", "real estate prospecting", "how to prospect for listings", "fsbo leads", "expired listing leads", "wholesaling real estate leads", "real estate investor lead generation", "direct to seller marketing", "real estate team lead generation", "brokerage agent lead generation", "how to get more deals wholesaling", "how to scale real estate wholesaling"]);
addN("L2-problem", ["real estate cold calling is hard", "too busy to cold call real estate", "cold calling burnout real estate", "how to delegate cold calling", "who should do cold calling for my real estate team", "do i need an isa real estate", "how to hire an isa", "when to hire an isa real estate", "how to outsource real estate prospecting", "outsource real estate lead generation", "virtual assistant for real estate", "virtual assistant for cold calling", "real estate virtual assistant cost", "cold calling vs ppc leads", "cold calling vs direct mail real estate", "cold calling vs texting real estate", "how much does it cost to hire a cold caller", "how much to hire a cold caller", "is cold calling worth it for real estate", "does cold calling still work real estate 2026"]);
addN("L3-solution", ["real estate cold calling service", "cold calling service real estate", "outsourced cold calling services", "isa services for real estate agents", "real estate appointment setting service", "seller lead generation service", "real estate telemarketing service", "dedicated cold caller", "virtual cold caller real estate", "managed cold calling service", "real estate lead generation companies", "real estate call center services", "wholesale lead generation service", "acquisition cold calling service"]);
addN("L4-product", ["real estate cold calling service reviews", "best real estate cold calling service", "best cold calling services for real estate", "top real estate cold calling companies", "real estate cold calling company reviews", "real estate cold calling service cost per hour", "cold calling service vs isa", "in house isa vs outsourced isa", "cold caller vs isa", "virtual assistant vs cold calling service", "real estate cold calling agency", "alternatives to hiring cold callers", "hire cold caller per month price", "$1,299 cold caller", "cold calling service no contract real estate", "cold calling service free trial real estate"]);
addN("question", ["can you hire a real estate cold caller", "should i hire a real estate cold caller", "how do i hire a real estate cold caller", "why hire a real estate cold caller", "who does real estate cold calling", "when to hire a real estate cold caller", "how do i start real estate cold calling", "should i outsource real estate cold calling", "how do i outsource real estate cold calling", "can you outsource real estate cold calling", "why outsource real estate cold calling", "should i hire an isa for real estate", "how do i hire an isa for real estate", "what does a real estate isa do", "how much does a real estate cold caller cost"]);
addN("L5-brand", ["omnikom", "omnikom io", "omnikom cold calling", "omnikom real estate", "akcallers", "assistantly", "reva global", "getcallers"]);
// location test: does an engine suggest place forms at all for this service?
addN("loc-form", ["real estate cold calling in", "real estate cold calling service in", "hire real estate cold caller in", "real estate cold callers near", "real estate cold calling near me", "cold calling service real estate near me", "real estate cold calling company in", "realtor in", "real estate agent near", "hard money lender in"]);
const STATES = ["texas", "florida", "california", "arizona", "georgia", "north carolina", "ohio", "tennessee", "illinois", "new york", "pennsylvania", "michigan"];
const CITIES = ["phoenix", "houston", "dallas", "atlanta", "miami", "tampa", "charlotte", "las vegas", "los angeles", "chicago"];
for (const base of ["real estate cold calling", "hire real estate cold caller"]) for (const loc of [...STATES, ...CITIES]) NEW.push([base + " " + loc, "loc-mod", false]);
for (const loc of ["texas", "phoenix"]) NEW.push(["real estate agent " + loc, "loc-control", false]);
for (const loc of STATES.slice(0, 3)) NEW.push([loc + " real estate cold calling", "loc-mod", false]);
add("buyer", ["real estate cold calling", "real estate cold callers", "hire real estate cold caller", "outsourced real estate cold calling", "real estate cold calling service", "cold calling for realtors", "wholesale real estate cold callers", "real estate investor cold calling", "real estate isa", "real estate cold calling cost", "cold callers for real estate"], true);
add("buyer", ["real estate cold calling services", "real estate cold calling company", "real estate cold calling team", "real estate cold caller cost", "cold calling for real estate agents", "real estate brokerage cold calling", "real estate wholesaling cold calling", "cold calling for real estate investors", "real estate investor cold calling service", "real estate virtual assistant cold calling", "outsourced real estate lead generation", "off market real estate leads cold calling", "real estate skip tracing service", "real estate call center", "hire cold callers for real estate", "cold calling company for real estate", "cold calling service for realtors", "dedicated cold caller real estate"]);
add("agents", ["real estate agent cold calling service", "outsourced cold calling for real estate agents", "cold caller for real estate agents", "hire cold caller for realtors", "realtor cold calling service", "listing leads cold calling service"]);
add("brokerages", ["real estate team cold calling service", "brokerage cold calling service", "outsourced prospecting for real estate brokerage", "real estate team cold callers", "brokerage outbound calling team"]);
add("wholesalers", ["cold calling for wholesalers", "hire cold callers for wholesaling", "wholesaling cold calling service", "wholesale real estate cold calling company", "real estate wholesaler cold callers for hire", "wholesaling virtual assistant cold calling"]);
add("investors", ["real estate investor cold callers", "hire cold callers for real estate investors", "off market cold calling service", "acquisitions cold calling service", "cold calling motivated sellers service", "cold calling for property investors"]);
add("isa", ["real estate isa service", "outsourced isa real estate", "inside sales agent real estate outsourced", "hire real estate isa", "real estate isa cost", "virtual isa for real estate", "isa for real estate agents"]);
add("outsourced", ["outsource cold calling real estate", "real estate cold calling outsourcing", "real estate call center services", "real estate lead generation call center", "outsourced cold calling services", "outbound calling service real estate", "real estate telemarketing service", "offshore real estate cold callers", "philippines real estate cold callers"]);
add("pricing", ["real estate cold calling pricing", "how much does cold calling cost real estate", "cold caller cost per hour real estate", "real estate cold calling service pricing", "hire cold caller price", "cost of real estate virtual assistant cold calling", "real estate cold calling per hour rate", "cold calling per lead pricing real estate"]);
// question forms
const qprefix = ["how much does", "how to hire", "what is", "does", "is it worth", "can you", "should i", "why", "who", "when", "where to find", "how do i"];
const qtails = ["real estate cold calling", "a real estate cold caller", "outsourced real estate cold calling", "an isa for real estate"];
for (const p of qprefix) for (const t of qtails.slice(0, p === "how to hire" || p === "where to find" || p === "how do i" ? 3 : 2)) S.push([p + " " + t, "question", false]);
for (const p of ["is cold calling legal for real estate", "do not call list real estate cold calling", "tcpa real estate cold calling", "is it worth outsourcing cold calling", "cold calling vs direct mail real estate", "what does a real estate cold caller do"]) S.push([p, "question", false]);

const items = [];
const seen = new Set();
const push = (phrase, group, parent) => { const k = phrase; if (seen.has(k)) return; seen.add(k); items.push({ phrase, group, parent }); };
for (const [p, g] of NEW) push(p, g, null);
for (const [p, g, ex] of S) { push(p, g, null); if (ex) for (const c of "abcdefghijklmnopqrstuvwxyz") push(p + " " + c, g, p); }
console.log("seeds:", S.length, "requests per engine:", items.length, "total:", items.length * 2);
if (dry) process.exit(0);

function curl(url) {
  const out = execFileSync("curl", ["-s", "-m", "20", "--socks5-hostname", PROXY, "-A", UA, "-w", "\n__HTTP__%{http_code}", url], { encoding: "utf8", maxBuffer: 5e6, timeout: 30000 });
  const i = out.lastIndexOf("\n__HTTP__"); return { body: out.slice(0, i), status: Number(out.slice(i + 9)) };
}
const exit = curl("https://api.ipify.org");
if (exit.status !== 200 || !/^\d+\.\d+\.\d+\.\d+$/.test(exit.body.trim())) { console.error("BLOCKED: the US exit (socks5 127.0.0.1:1081) does not answer | unblocks: bring up the ssh tunnel (head-of-operations/tools/us-vantage-browser.ps1)"); process.exit(3); }
const EXIT_IP = exit.body.trim();
console.log("exit ip:", EXIT_IP);
fs.mkdirSync(OUT, { recursive: true });

const engines = {
  google: { url: (q) => "https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=" + encodeURIComponent(q), parse: (j) => Array.isArray(j) && Array.isArray(j[1]) ? j[1] : null, params: "client=firefox&hl=en&gl=us" },
  bing: { url: (q) => "https://api.bing.com/osjson.aspx?query=" + encodeURIComponent(q) + "&mkt=en-US&cc=US&setlang=en-US", parse: (j) => Array.isArray(j) && Array.isArray(j[1]) ? j[1] : null, params: "mkt=en-US&cc=US&setlang=en-US" },
};
const stopped = {}; let done = 0, skipped = 0, failed = 0, empties = 0;
for (const it of items) {
  for (const [eng, E] of Object.entries(engines)) {
    if (stopped[eng]) continue;
    const id = slug(it.phrase); let file = path.join(OUT, id + "--http." + eng + ".json");
    if (fs.existsSync(file)) { try { const j = JSON.parse(fs.readFileSync(file, "utf8")); if (Date.now() - Date.parse(j.capturedAt) < 30 * 864e5) { skipped++; continue; } } catch {} }
    let res;
    try { res = curl(E.url(it.phrase)); } catch (e) { failed++; stopped[eng] = "curl error: " + String(e.message).slice(0, 100); console.error("STOP", eng, stopped[eng]); continue; }
    let sug = null;
    if (res.status === 200) { try { sug = E.parse(JSON.parse(res.body)); } catch {} }
    if (res.status !== 200 || (sug === null && res.status !== 204)) { stopped[eng] = "HTTP " + res.status + " first 80 chars: " + res.body.slice(0, 80).replace(/\s+/g, " "); console.error("STOP " + eng + " at '" + it.phrase + "': " + stopped[eng]); continue; }
    sug = (sug || []).map(String);
    if (!sug.length) empties++;
    fs.writeFileSync(file, JSON.stringify({ seed: it.phrase, engine: eng, capturedAt: new Date().toISOString(), browser: "node script via curl (US exit " + EXIT_IP + ")", language: "en",
      location: { requested: "United States", footer: "", method: "endpoint parameters " + E.params + "; request left through the US exit " + EXIT_IP + " (ssh tunnel); no city" },
      group: it.group, expandedFrom: it.parent, suggestions: sug, notes: "suggest endpoint, not a results page; suggestion order is the engine's own ranking" }, null, 1) + "\n");
    done++;
    await sleep(DELAY + Math.floor(Math.random() * 400));
  }
  if (Object.keys(stopped).length === 2) break;
}
console.log(JSON.stringify({ done, skipped, failed, empties, stopped }));
process.exit(Object.keys(stopped).length ? 3 : 0);
