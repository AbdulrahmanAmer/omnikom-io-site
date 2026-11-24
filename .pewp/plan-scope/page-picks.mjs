// page-picks.mjs: picks, per page, the target phrase (from search-data.json) and the best TITLE (<=60) and META (<=160) from the VERBATIM options in the two CEO docs.
// Nothing is written or reworded here: an option is a line of a doc, found by a regex, with its line number. The ranking is fixed below.
// Usage: node page-picks.mjs <repo root>      Reads .pewp/research/search-data.json, both docs, doc/claims-register.md.
// Writes .pewp/plan-scope/page-copy-picks.json (read by apply-owner-scope.mjs) and prints a table.
import fs from "node:fs";
import path from "node:path";
const root = process.argv[2]; if (!root) { console.error("usage: node page-picks.mjs <repo root>"); process.exit(2); }
const V1 = "doc/OMNIKOM_IO_Real_Estate_Cold_Calling_Website_Build_Brief.md", V2 = "doc/OMNIKOM_IO_Unified_Growth_Team_Website_Strategy_and_Full_Copy_v2.md";
const L = (f) => fs.readFileSync(path.join(root, f), "utf8").split("\n");
const v1 = L(V1), v2 = L(V2);
const SD = JSON.parse(fs.readFileSync(path.join(root, ".pewp/research/search-data.json"), "utf8"));
const unescape = (s) => s.replace(/&amp;/g, "&").trim();
const clean = (s) => unescape(s.replace(/^\*\*[^*]+\*\*\s*/, "").replace(/^\*|\*$/g, "").replace(/\s+$/, ""));

// ---- claim C-15 (price) status, read live ----
const reg = fs.readFileSync(path.join(root, "doc/claims-register.md"), "utf8").split("\n").find((l) => /^\| C-15 /.test(l)) || "";
const c15 = (reg.split("|")[3] || "").trim();
const priceAllowed = /^(APPROVED|REWORDED)$/.test(c15);

// ---- the option catalog ----
const PATHMAP = { "/cold-calling-for-realtors/": "/real-estate-agents/", "/brokerage-cold-calling/": "/brokerages-teams/", "/real-estate-wholesaling-cold-calling/": "/wholesalers/", "/cold-calling-for-real-estate-investors/": "/real-estate-investors/", "/results/": "/case-studies/", "/get-started/": "/contact/" };
const pageOf = (heading) => { if (/^#{1,2} .*HOMEPAGE: FULL/i.test(heading)) return "/"; const m = heading.match(/\x60(\/[a-z0-9\/-]*)\x60/); if (!m) return null; return PATHMAP[m[1]] || m[1]; };
const options = []; // {page, kind: title|meta, text, doc, line}
for (const [doc, lines] of [["v1", v1], ["v2", v2]]) {
  let page = null;
  lines.forEach((x, i) => {
    if (/^#{1,3} /.test(x)) { const p = pageOf(x); if (p) page = p; else if (/^#{1,2} /.test(x) && !/SEO|metadata/i.test(x)) page = null; }
    let m;
    if ((m = x.match(/^\*\*(SEO title|Title):\*\*(.*)$/))) { if (page) options.push({ page, kind: "title", text: clean(m[2]), doc, line: i + 1 }); }
    else if ((m = x.match(/^\*\*(Meta description|Description):\*\*(.*)$/))) { if (page) options.push({ page, kind: "meta", text: clean(m[2]), doc, line: i + 1 }); }
  });
}
// v1 checklist table: | url | theme | title |   and the homepage meta line under it
v1.forEach((x, i) => { const m = x.match(/^\| \x60(\/[a-z0-9\/-]*)\x60 \|[^|]*\| (.+?) \|$/); if (m && i > 1040) options.push({ page: PATHMAP[m[1]] || m[1], kind: "title", text: unescape(m[2]), doc: "v1", line: i + 1 }); const h = x.match(/^\*\*Homepage meta description:\*\* \*(.+)\*$/); if (h) options.push({ page: "/", kind: "meta", text: unescape(h[1]), doc: "v1", line: i + 1 }); });

// ---- phrase tokens and the target phrase of each page ----
const STOP = new Set(["for", "of", "a", "an", "the", "to", "in", "and", "with", "your", "you", "is", "do", "does"]);
const stem = (w) => w.replace(/(ing|ers|er|es|s)$/, (m, a, off, str) => (str.length - m.length >= 4 ? "" : m));
const toks = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem));
const cover = (phrase, text) => { const p = toks(phrase), t = toks(text); if (!p.size) return null; let n = 0; for (const w of p) if (t.has(w)) n++; return n / p.size; };
const bad = /\b(reddit|upwork|fiverr|jobs?|salary|near me|in usa|in the world|texas|california|florida|arizona|georgia|new york|phoenix|houston|dallas|atlanta|miami|memphis|nyc)\b/;
const pool = SD.phrases.filter((p) => !p.foreign && !p.brand && !p.places.length && !bad.test(p.phrase));
const A = (min, rx, extra) => ({ rx, extra, min });
const buyer = (p) => !p.lowFit && ["L3-solution", "L4-product"].includes(p.level);
const MATCH = {
  "/": { why: "the plainest buyer phrase for the service itself", test: (p) => buyer(p) && /^(real estate cold callers?|cold callers for real estate)$/.test(p.phrase) },
  "/cold-calling/": { why: "the service phrase, with 'services'", test: (p) => buyer(p) && /^(cold calling services? real estate|real estate cold calling services?)$/.test(p.phrase) },
  "/real-estate-agents/": { why: "buyer phrases that name agents or realtors", test: (p) => buyer(p) && /(agents?|realtors?)/.test(p.phrase) && !/(brokerage|best practices|success rate)/.test(p.phrase) },
  "/brokerages-teams/": { why: "buyer phrases that name a brokerage or team", test: (p) => !p.lowFit && /(brokerage|real estate teams?)/.test(p.phrase) && /(cold call|prospecting)/.test(p.phrase) && ["L1-unaware", "L3-solution", "L4-product"].includes(p.level) },
  "/wholesalers/": { why: "buyer phrases that name wholesalers or wholesaling", test: (p) => buyer(p) && /wholesal/.test(p.phrase) && /(cold call)/.test(p.phrase) },
  "/real-estate-investors/": { why: "buyer phrases that name investors", test: (p) => buyer(p) && /investors?/.test(p.phrase) && /(cold call)/.test(p.phrase) },
  "/pricing/": { why: "price and cost phrases for the service", test: (p) => !p.diy && /(cost|price|pricing|how much|per hour|per call|per lead)/.test(p.phrase) && /(cold call)/.test(p.phrase) && !/(make|earn|salary)/.test(p.phrase) },
  "/how-it-works/": { why: "process phrases for an outsourced calling service", test: (p) => !p.diy && /(outsourc|managed)/.test(p.phrase) && /(process|how)/.test(p.phrase) && /cold call/.test(p.phrase) },
  "/contact/": { why: "hire phrases", test: (p) => buyer(p) && /^hire .*cold call/.test(p.phrase) && !/(wholesal|investor|agents?|realtors?|broker)/.test(p.phrase) },
  "/compliance/": { why: "legal phrases (a trust page: people asking this are mostly not buyers)", test: (p) => /cold call/.test(p.phrase) && /(legal|\blaws?\b|do not call|dnc|tcpa)/.test(p.phrase) && !/^hire /.test(p.phrase) },
};
const NO_PHRASE = { "/case-studies/": "noindex page: it is not meant to be found in search", "/thank-you/": "noindex page", "/about/": "a company page: no service phrase; brand searches are the only match (see the brand rows in search-data.json)", "/faq/": "many questions, not one phrase: see the question list", "/privacy/": "legal page: no target phrase", "/terms/": "legal page: no target phrase", "/cookies/": "legal page: no target phrase" };
const PAGES = ["/", "/cold-calling/", "/real-estate-agents/", "/brokerages-teams/", "/wholesalers/", "/real-estate-investors/", "/pricing/", "/how-it-works/", "/case-studies/", "/contact/", "/thank-you/", "/about/", "/faq/", "/privacy/", "/terms/", "/cookies/", "/compliance/"];

// ---- ranking of copy options (fixed order of rules) ----
const rank = (cands, limit, phrase, ideal) => {
  const scored = cands.map((o) => { const len = [...o.text].length; const c = phrase ? cover(phrase, o.text) : null; const hasPrice = /\$\d/.test(o.text); return { ...o, len, fits: len <= limit, cover: c, hasPrice, priceBlocked: hasPrice && !priceAllowed, over: Math.max(0, len - limit), gap: Math.abs(len - ideal) }; });
  scored.sort((a, b) => (b.fits - a.fits) || (a.priceBlocked - b.priceBlocked) || ((b.cover ?? 0) - (a.cover ?? 0)) || (a.over - b.over) || (a.gap - b.gap) || (a.doc < b.doc ? 1 : -1));
  return scored;
};
const picks = [];
for (const pg of PAGES) {
  const m = MATCH[pg]; const cand = m ? pool.filter(m.test) : [];
  const phrase = cand[0] || null;
  const titles = rank(options.filter((o) => o.page === pg && o.kind === "title"), 60, phrase?.phrase, 52);
  const metas = rank(options.filter((o) => o.page === pg && o.kind === "meta"), 160, phrase?.phrase, 150);
  const flags = [];
  if (!phrase && m) flags.push("NO DATA PHRASE: the data has no phrase for this matcher");
  if (phrase && phrase.lists <= 2) flags.push("THIN: the phrase appears in " + phrase.lists + " autocomplete list(s) only");
  if (!m) flags.push("no phrase by design: " + NO_PHRASE[pg]);
  const t = titles[0] || null, d = metas[0] || null;
  if (!t) flags.push("GAP title: neither CEO doc has a title for this page");
  else { if (!t.fits) flags.push("TITLE OVER 60: " + t.len + " chars (no option fits; this is the closest)"); if (phrase && t.cover < 1) flags.push("title carries " + Math.round(t.cover * 100) + "% of the phrase words"); }
  if (!d) flags.push("GAP meta: neither CEO doc has a meta description for this page");
  else { if (!d.fits) flags.push("META OVER 160: " + d.len + " chars (closest)"); if (phrase && d.cover < 1) flags.push("meta carries " + Math.round(d.cover * 100) + "% of the phrase words"); }
  const strip = (o) => o && { text: o.text, doc: o.doc, line: o.line, chars: o.len, fits: o.fits, coversPhrase: o.cover, hasPrice: o.hasPrice };
  picks.push({ path: pg, phrase: phrase ? { phrase: phrase.phrase, level: phrase.level, score: phrase.score, lists: phrase.lists, google: phrase.google, bing: phrase.bing, why: m.why } : null, runnersUp: cand.slice(1, 4).map((p) => p.phrase + " (" + p.score + ")"), title: strip(t), meta: strip(d), otherTitles: titles.slice(1).map(strip), otherMetas: metas.slice(1).map(strip), flags });
}
const out = { generatedAt: new Date().toISOString(), c15Status: c15, priceAllowedInCopy: priceAllowed, rule: "title: fits 60 > price allowed (C-15) > words of the phrase carried > least over > nearest 52 chars > v2 over v1. meta: same with 160 and 150. Options are verbatim lines of the two CEO docs.", optionsFound: options.length, optionsByDoc: { v1: options.filter((o) => o.doc === "v1").length, v2: options.filter((o) => o.doc === "v2").length }, picks };
fs.writeFileSync(path.join(root, ".pewp/plan-scope/page-copy-picks.json"), JSON.stringify(out, null, 1) + "\n");
console.log("C-15 =", c15, "| options:", options.length, JSON.stringify(out.optionsByDoc));
for (const p of picks) console.log(p.path.padEnd(25), (p.phrase ? p.phrase.phrase + " [" + p.phrase.score + "]" : "-").padEnd(46), "T:" + (p.title ? p.title.chars + (p.title.fits ? "" : "!") + " " + p.title.doc + p.title.line : "GAP"), "M:" + (p.meta ? p.meta.chars + (p.meta.fits ? "" : "!") + " " + p.meta.doc + p.meta.line : "GAP"));
