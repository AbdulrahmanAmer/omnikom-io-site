// search-score.mjs: deterministic scoring of the search data gathered on 2026-11-23. No judgement in the head: every rule is a regex or a number below.
// Reads  <pewp>/captures/autocomplete/*.json (PEWP capture format, browser and http), <pewp>/captures/serp/*.json (Bing results: related searches, titles),
//        <pewp>/research/trends-http.json (optional), <pewp>/research/gsc.json (optional; blocked = no rows).
// Writes <pewp>/research/search-data.json  and prints the tables.   Usage: node search-score.mjs <pewp dir> [--quiet]
import fs from "node:fs";
import path from "node:path";
const pewp = process.argv[2]; const quiet = process.argv.includes("--quiet");
if (!pewp) { console.error("usage: node search-score.mjs <pewp dir>"); process.exit(2); }
const J = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return null; } };
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9$' ]+/g, " ").replace(/\s+/g, " ").trim();

// ---------- rules (the only place a phrase is judged) ----------
export const RE = {
  topic: /(cold call|cold caller|\bisa\b|inside sales|call cent|telemarket|outsourc|virtual assistant|virtual isa|appointment sett|seller lead|motivated seller|off.?market|listing lead|lead gen|prospecting|fsbo|expired listing|wholesal|skip trac|dedicated caller|managed calling)/,
  realEstate: /(real estate|realtor|wholesal|investor|brokerage|broker|\bagents?\b|propert|homeowner|\bseller|listing|\bisa\b|fsbo|off.?market|\bhouses?\b|flip|\breo\b|acquisition)/,
  brand: /(omnikom|akcallers|assistantly|reva global|getcallers)/,
  diy: /(script|tips\b|technique|strateg|training|course|how to cold call|how to do cold|objection|rebuttal|pdf|template|worksheet|ideas\b|best practices|\bexamples?\b|\bsamples?\b|statistic|\bstats\b|salary|\bjobs?\b|career|work from home|remote|hindi|spanish|\bfree\b|youtube|\bbook|software|\bapp\b|\bapps\b|dialer|what is cold calling|what is cold call|success rate|success stor|cheat sheet|letters?\b|\btext\b|texting|\bsms\b|\bemail|\bcrm\b|\bai\b|chatgpt|commercial real estate|\bdata\b|\blists?\b|\bgames?\b|quotes?\b|interview|role.?play|job description|how much (does|do) .* (make|earn)|\bmake money|\bearn\b|\bcommission\b|\bcourse|\bclass\b|\bcertif)/,
  compliance: /(\blegal\b|\blaws?\b|do not call|\bdnc\b|tcpa|\billegal\b|allowed|regulation|compliance|\bcan you\b)/,
  question: /^(who|what|when|where|why|how|does|do|is|are|can|should|will|which|would|did|am|isn t)\b/,
  foreign: /(mount isa|\bqld\b|queensland|australia|\buk\b|united kingdom|\bindia\b|\bhindi\b|ireland|nigeria|philippines|pakistan|canada|toronto|dubai|\bsouth africa\b|\bmedical\b)/,
  L5: /(omnikom|akcallers|assistantly|reva global|getcallers)/,
  L4: /(\bprice|pricing|\bcosts?\b|how much|per hour|per month|per lead|\breviews?\b|\bbest\b|\btop\b|\bvs\b|versus|alternativ|compar|cheap|affordable|\brates?\b|worth it|worth\b|\$\d|no contract|free trial|\bquote)/,
  L3: /(service|services|company|companies|agency|agencies|\bhire\b|hiring|outsourc|for hire|\bteam\b|provider|call cent|dedicated|managed|virtual cold|virtual isa|appointment sett|cold callers?\b|isa services|lead generation companies)/,
  L2: /(delegate|too busy|burnout|do i need|when (should|to)|who should|still work|how to outsource|how to hire|virtual assistant|\bisa\b|hard\b|worth)/,
};
const US_PLACES = ["alabama","alaska","arizona","arkansas","california","colorado","connecticut","delaware","florida","georgia","hawaii","idaho","illinois","indiana","iowa","kansas","kentucky","louisiana","maine","maryland","massachusetts","michigan","minnesota","mississippi","missouri","montana","nebraska","nevada","new hampshire","new jersey","new mexico","new york","north carolina","north dakota","ohio","oklahoma","oregon","pennsylvania","rhode island","south carolina","south dakota","tennessee","texas","utah","vermont","virginia","washington","west virginia","wisconsin","wyoming","phoenix","houston","dallas","atlanta","miami","tampa","charlotte","las vegas","los angeles","chicago","san antonio","san diego","austin","denver","seattle","orlando","jacksonville","nashville","columbus","detroit","boston","philadelphia","brooklyn","new york city","nyc","indianapolis","fort worth","oakland","sacramento","raleigh","kansas city","st louis","baltimore","cleveland","pittsburgh","memphis","louisville","orlando","cincinnati","portland","minneapolis"];
export const placeIn = (p) => { const t = " " + p + " "; return US_PLACES.filter((x) => t.includes(" " + x + " ")); };
export function classify(p) {
  const onTopic = RE.topic.test(p) && (RE.realEstate.test(p) || RE.brand.test(p));
  const brand = RE.brand.test(p);
  if (!onTopic && !brand) return { onTopic: false };
  const foreign = RE.foreign.test(p);
  const diy = RE.diy.test(p) && !RE.L4.test(p); // "best ... software" etc. is still tools: diy wins unless it is a price/review/vs phrase
  const compliance = RE.compliance.test(p);
  const question = RE.question.test(p);
  let level;
  if (RE.L5.test(p)) level = "L5-brand";
  else if (RE.L4.test(p)) level = "L4-product";
  else if (RE.L3.test(p) && !/^(how|what|why)\b/.test(p)) level = "L3-solution";
  else if (RE.L2.test(p)) level = "L2-problem";
  else level = "L1-unaware";
  const bare = /^(real estate cold calling|cold calling real estate|cold calling for real estate|cold calling for realtors|real estate cold calls?|cold calling in real estate)$/.test(p);
  return { onTopic: true, brand, diy, compliance, question, level, bare, lowFit: diy || foreign || (compliance && !RE.L3.test(p)), foreign, places: placeIn(p) };
}

// ---------- load ----------
const acDir = path.join(pewp, "captures", "autocomplete");
const files = fs.readdirSync(acDir).filter((f) => f.endsWith(".json")).sort();
const rows = []; const lists = [];
// seeds written by the early question generator that are not English ("can you a real estate cold caller"): their completions are noise, so they are skipped
const BAD_SEED = /^(can you|should i|how do i|why|who|when) (a real estate cold callers?|an isa for real estate|real estate cold calling|outsourced real estate cold calling)$/;
let badSeedFiles = 0;
for (const f of files) {
  const j = J(path.join(acDir, f)); if (!j || !Array.isArray(j.suggestions)) continue;
  if (BAD_SEED.test(norm(j.seed))) { badSeedFiles++; continue; }
  const method = /--http\./.test(f) ? "http" : "browser";
  const seed = norm(j.seed);
  lists.push({ file: f, seed, engine: j.engine, method, group: j.group || null, expandedFrom: j.expandedFrom ? norm(j.expandedFrom) : null, capturedAt: j.capturedAt, n: j.suggestions.length });
  j.suggestions.forEach((s, i) => { const p = norm(s); if (p && p !== seed) rows.push({ phrase: p, seed, engine: j.engine, method, pos: i + 1, file: f, expanded: !!j.expandedFrom, group: j.group || null }); });
}
const serpDir = path.join(pewp, "captures", "serp");
const related = [];
for (const f of fs.existsSync(serpDir) ? fs.readdirSync(serpDir) : []) { const j = f.endsWith(".bing.json") ? J(path.join(serpDir, f)) : null; if (j) (j.relatedSearches || []).forEach((s, i) => related.push({ phrase: norm(s), query: j.query, pos: i + 1, file: f })); }
const trends = J(path.join(pewp, "research", "trends-http.json"));
const gscDoc = J(path.join(pewp, "research", "gsc.json"));
const gscOk = gscDoc?.status !== "blocked" && Array.isArray(gscDoc?.rows);

// ---------- aggregate ----------
const by = new Map();
const get = (p) => { if (!by.has(p)) by.set(p, { phrase: p, google: 0, bing: 0, related: 0, lists: new Set(), bestPos: 99, bestPosBase: 99, seeds: new Set(), files: [] }); return by.get(p); };
for (const r of rows) { const a = get(r.phrase); a[r.engine]++; a.lists.add(r.engine + "|" + r.seed); a.seeds.add(r.seed); a.bestPos = Math.min(a.bestPos, r.pos); if (!r.expanded) a.bestPosBase = Math.min(a.bestPosBase, r.pos); if (a.files.length < 3) a.files.push(r.file); }
for (const r of related) { const a = get(r.phrase); a.related++; a.lists.add("related|" + r.query); }
const maxLists = Math.max(1, ...[...by.values()].filter((a) => classify(a.phrase).onTopic).map((a) => a.lists.size));
const W_ = gscOk ? { src: 0.30, breadth: 0.30, pos: 0.20, gsc: 0.20 } : { src: 0.375, breadth: 0.375, pos: 0.25, gsc: 0 };
const nSrcMax = gscOk ? 4 : 3;
const gscBy = new Map(); if (gscOk) for (const g of gscDoc.rows) { const q = norm(g.query); const o = gscBy.get(q) || { clicks: 0, impressions: 0 }; o.clicks += g.clicks?.value ?? g.clicks ?? 0; o.impressions += g.impressions?.value ?? g.impressions ?? 0; gscBy.set(q, o); }
const maxImpr = Math.max(1, ...[...gscBy.values()].map((x) => x.impressions));
const phrases = [];
for (const a of by.values()) {
  const c = classify(a.phrase); if (!c.onTopic) continue;
  const nSources = (a.google ? 1 : 0) + (a.bing ? 1 : 0) + (a.related ? 1 : 0) + (gscBy.has(a.phrase) ? 1 : 0);
  const breadth = Math.log(1 + a.lists.size) / Math.log(1 + maxLists);
  const posScore = 1 / a.bestPos;
  const g = gscBy.get(a.phrase);
  const score = 100 * (W_.src * (nSources / nSrcMax) + W_.breadth * breadth + W_.pos * posScore + W_.gsc * (g ? g.impressions / maxImpr : 0));
  const tr = trends?.phrases?.[a.phrase]?.avgOnAnchorScale ?? null;
  phrases.push({ phrase: a.phrase, ...c, google: a.google, bing: a.bing, related: a.related, nSources, lists: a.lists.size, bestPos: a.bestPos, bestPosBase: a.bestPosBase === 99 ? null : a.bestPosBase, score: Math.round(score * 10) / 10, trends: tr, gscImpressions: g?.impressions ?? null, gscClicks: g?.clicks ?? null });
}
phrases.sort((x, y) => y.score - x.score || y.lists - x.lists || x.phrase.split(" ").length - y.phrase.split(" ").length || (x.phrase < y.phrase ? -1 : 1)); // ties: more lists, then the shorter phrase, then alphabetical
phrases.forEach((p, i) => (p.rank = i + 1));

// ---------- location test ----------
// Question: do the engines, unprompted, suggest US place forms for this service? Three measures, each per engine:
//  (1) service seeds that END in "in"/"near" (place slot open): how many of the suggestions put a place there, and are they the same few places that appear for nonsense completions?
//  (2) controls that are genuinely local (realtor in, hard money lender in, real estate agent near): how many distinct places appear. If the service shows far fewer, there is no place demand.
//  (3) seeds where WE typed the place: what does the engine add after it? (rules/scripts/laws = DIY-legal; service/company/hire/cost = buyer intent). Echoing the typed place proves nothing and is not counted.
const SERVICE_SLOT = new Set(["real estate cold calling in", "real estate cold calling service in", "hire real estate cold caller in", "real estate cold calling company in", "real estate cold callers near", "real estate cold calling near me", "cold calling service real estate near me"]);
const CONTROL_SLOT = new Set(["realtor in", "real estate agent near", "hard money lender in"]);
const BUYER_TAIL = /(service|company|companies|agency|hire|hiring|price|pricing|cost|reviews?|near me|outsourc|\bisa\b|virtual|quote|per hour|per month)/;
const location = { engines: {}, note: "Echoing a place we typed is not counted. A place counts only when the engine puts it in an open slot, or adds buyer words after a typed place." };
for (const eng of ["google", "bing"]) {
  const inSlot = (set) => lists.filter((l) => l.engine === eng && set.has(l.seed));
  const sums = (set) => { const L = inSlot(set); const R = rows.filter((x) => x.engine === eng && set.has(x.seed)); const withPlace = R.filter((x) => placeIn(x.phrase).length); return { seeds: L.length, suggestions: R.length, withPlace: withPlace.length, distinctPlaces: [...new Set(withPlace.flatMap((x) => placeIn(x.phrase)))].sort(), nonsenseCompletions: R.filter((x) => /(square dance|angular|in the world|earle meets world|\bin spanish\b|in hindi)/.test(x.phrase)).map((x) => x.phrase) }; };
  const modLists = lists.filter((l) => l.engine === eng && l.group === "loc-mod");
  const tails = []; let echoOnly = 0;
  for (const l of modLists) for (const x of rows.filter((q) => q.engine === eng && q.seed === l.seed)) { const tail = x.phrase.startsWith(l.seed) ? x.phrase.slice(l.seed.length).trim() : null; if (!tail) { echoOnly++; continue; } tails.push({ seed: l.seed, tail }); }
  const buyerTails = tails.filter((t) => BUYER_TAIL.test(t.tail) && !/^(real estate cold calling|hire real estate cold caller)$/.test(t.seed));
  const diyTails = tails.filter((t) => /(rules?|laws?|requirements?|script|regulations?|license|legal|salary|jobs?)/.test(t.tail));
  location.engines[eng] = { service: sums(SERVICE_SLOT), controls: sums(CONTROL_SLOT), typedPlace: { seeds: modLists.length, suggestions: tails.length, withBuyerWordsAfterPlace: buyerTails.length, buyerExamples: buyerTails.slice(0, 8).map((t) => t.seed + " + " + t.tail), withRulesScriptLawsAfterPlace: diyTails.length, diyExamples: diyTails.slice(0, 8).map((t) => t.seed + " + " + t.tail) } };
}
const gs = location.engines.google, bs = location.engines.bing;
// Rule (fixed before looking at the result): place demand needs ALL of: both engines put a place in >=50% of the open-slot suggestions for service phrases, AND >=10% of what an engine adds after a place we typed carries buyer words.
const shareP = (e) => (e.service.suggestions ? e.service.withPlace / e.service.suggestions : 0);
const typedBuyer = (e) => (e.typedPlace.suggestions ? e.typedPlace.withBuyerWordsAfterPlace / e.typedPlace.suggestions : 0);
location.rule = "place demand = (google open-slot share >= 0.5) AND (bing open-slot share >= 0.5) AND (buyer words after a typed place >= 0.10 on each engine that answers)";
location.numbers = { googleOpenSlotShare: +shareP(gs).toFixed(2), bingOpenSlotShare: +shareP(bs).toFixed(2), googleBuyerAfterPlace: +typedBuyer(gs).toFixed(3), bingBuyerAfterPlace: bs.typedPlace.suggestions ? +typedBuyer(bs).toFixed(3) : "bing returned no suggestions after a typed place" };
const demand = shareP(gs) >= 0.5 && shareP(bs) >= 0.5 && typedBuyer(gs) >= 0.10 && (!bs.typedPlace.suggestions || typedBuyer(bs) >= 0.10);
location.verdict = demand ? "ENGINES SUGGEST PLACE FORMS: review before ruling out location pages" : "NO PLACE DEMAND FOR THIS SERVICE (rule not met, see numbers)";

// ---------- questions ----------
const questions = phrases.filter((p) => p.question && !(p.diy && !p.compliance)).map((p) => ({ phrase: p.phrase, level: p.level, compliance: p.compliance, lowFit: p.lowFit, score: p.score, google: p.google, bing: p.bing, related: p.related, lists: p.lists }));
const out = { generatedAt: new Date().toISOString(), inputs: { skippedGarbledSeedFiles: badSeedFiles, autocompleteFiles: lists.length, suggestionRows: rows.length, serpRelatedRows: related.length, trends: !!trends && !trends.blocked, gsc: gscOk ? "rows" : "BLOCKED" }, weights: W_, formula: "score = 100 x (w.src x sources/" + nSrcMax + " + w.breadth x ln(1+lists)/ln(1+" + maxLists + ") + w.pos x 1/bestPosition" + (gscOk ? " + w.gsc x impressions/max" : "") + ")", phrases, location, questions };
fs.writeFileSync(path.join(pewp, "research", "search-data.json"), JSON.stringify(out, null, 1) + "\n");
if (!quiet) {
  const fit = phrases.filter((p) => !p.lowFit && !p.bare);
  console.log("lists:", lists.length, "rows:", rows.length, "on-topic phrases:", phrases.length, "buyer-fit (not DIY, not bare head):", fit.length, "questions:", questions.length);
  for (const lv of ["L1-unaware", "L2-problem", "L3-solution", "L4-product", "L5-brand"]) { console.log("\n== " + lv); fit.filter((p) => p.level === lv).slice(0, 8).forEach((p) => console.log(String(p.rank).padStart(4), p.score.toFixed(1).padStart(5), "src" + p.nSources, "lists" + String(p.lists).padStart(3), "pos" + p.bestPos, p.phrase)); }
  console.log("\nlocation verdict:", location.verdict, JSON.stringify({google:{service:{...location.engines.google.service,nonsenseCompletions:undefined},controlsPlaces:location.engines.google.controls.distinctPlaces.length},bing:{service:location.engines.bing.service.withPlace,controlsPlaces:location.engines.bing.controls.distinctPlaces.length}}));
}
