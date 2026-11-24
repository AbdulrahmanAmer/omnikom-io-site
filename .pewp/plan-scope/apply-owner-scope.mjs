// apply-owner-scope.mjs: turns the machine research output into the owner-scoped PEWP plan. Re-runnable and deterministic.
// WHY THIS EXISTS: PEWP builds its page list only from research clusters (targets.json). The owner's list is 17 pages and the research
// found one cluster that matches a buyer of the service. This script uses PEWP's own inputs for that and nothing else:
//   1. scoped targets.json = the frozen machine clusters named in owner-pages.json clusterPins, with targetPage and intent pinned (a targets.json field)
//   2. the real plan-site.mjs regenerates plan/ from it
//   3. plan/existing-pages.json (PEWP's own owner-approved list for pages that are not search clusters) carries the other indexable pages
//   4. a small overlay puts the CEO wording and an outline of claim-safe headings into the two planned pages (home, /cold-calling/)
//      and asserts every patch found its target (a patch that did not apply stops the run).
// It is NOT a PEWP feature. It signs nothing. Usage: node apply-owner-scope.mjs <pewp dir> <plan-site.mjs path>
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const [pewp, planSite] = process.argv.slice(2);
if (!pewp || !planSite) { console.error("usage: node apply-owner-scope.mjs <pewp dir> <plan-site.mjs>"); process.exit(2); }
const SD = path.join(pewp, "plan-scope");
const J = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const W = (f, o) => fs.writeFileSync(f, typeof o === "string" ? o : JSON.stringify(o, null, 1) + "\n");
const owner = J(path.join(SD, "owner-pages.json"));
const machine = J(path.join(SD, "targets.machine.json"));
// search-data picks (page-picks.mjs): the title and meta of each page are chosen by rule from the verbatim CEO options, then written over owner-pages.json here.
// The /cold-calling/ H1 is the main-session ruling of 2026-11-23 (doc/build/content-contract.md, h1Text; v2 L371 title wording), not a data pick.
const picksFile = path.join(SD, "page-copy-picks.json");
if (!fs.existsSync(picksFile)) { console.error("FAIL apply-owner-scope: plan-scope/page-copy-picks.json is missing; run page-picks.mjs first"); process.exit(1); }
const picks = J(picksFile);
const COLD_CALLING_H1 = "Real Estate Cold Calling Services";
const today = process.env.SCOPE_TODAY || "2026-11-23";
const must = (cond, msg) => { if (!cond) { console.error("FAIL apply-owner-scope: " + msg); process.exit(1); } };
let picked = 0;
for (const pk of picks.picks) {
  const op = owner.pages.find((x) => x.path === pk.path); must(op, "page-copy-picks.json names " + pk.path + " which is not in owner-pages.json");
  const ov = owner.overlay[pk.path];
  if (pk.title) { op.title = pk.title.text; if (ov) ov.title = pk.title.text; picked++; }
  if (pk.meta) { op.metaDescription = pk.meta.text; if (ov) ov.metaDescription = pk.meta.text; picked++; }
  if (ov) ov.src = "plan-scope/page-copy-picks.json (title and meta: verbatim CEO option " + (pk.title ? pk.title.doc + " L" + pk.title.line : "-") + " / " + (pk.meta ? pk.meta.doc + " L" + pk.meta.line : "-") + ", chosen by rule from search data)" + (pk.path === "/" ? "; H1 owner ruling 2026-11-23 15:44" : "; H1 main-session ruling 2026-11-23");
}
must(owner.overlay["/cold-calling/"], "overlay has no /cold-calling/");
owner.overlay["/cold-calling/"].h1 = COLD_CALLING_H1;
must(picked >= 19, "page-copy-picks.json applied only " + picked + " title/meta values; expected 19 or more (11 titles, 8 metas on 2026-11-23)");
must(owner.overlay["/"].title === picks.picks.find((x) => x.path === "/").title.text, "the home title pick did not reach the overlay");

// 1. scoped targets
const clusters = [];
for (const pin of owner.clusterPins) {
  const c = machine.clusters.find((x) => x.id === pin.id);
  must(c, "cluster " + pin.id + " is not in targets.machine.json");
  clusters.push({ ...c, targetPage: pin.targetPage, intent: pin.intent });
}
W(path.join(pewp, "targets.json"), { ...machine, clusters });

// 2. the real plan stage
const out = execFileSync(process.execPath, [planSite, pewp, "--today", today], { encoding: "utf8", timeout: 120000 });
console.log(out.trim());

// 3. overlay
const smFile = path.join(pewp, "plan", "sitemap.json");
const sm = J(smFile);
const patchBrief = (file, pairs) => {
  let t = fs.readFileSync(file, "utf8");
  for (const [re, rep, label] of pairs) { const n = (t.match(re) || []).length; must(n === 1, file + ": patch '" + label + "' matched " + n + " times, not 1"); t = t.replace(re, () => rep); }
  fs.writeFileSync(file, t);
};
for (const [p, o] of Object.entries(owner.overlay)) {
  const pg = sm.pages.find((x) => x.path === p);
  must(pg, "plan has no page " + p);
  pg.title = o.title; pg.h1 = o.h1; pg.metaDescription = o.metaDescription; pg.wordRange = o.wordRange;
  const isNewPin = owner.pages.find((x) => x.path === p)?.cluster;
  if (isNewPin) pg.isNew = true; // the cluster is pinned to a path, which plan-site reads as 'keep the URL'; /cold-calling/ is a new page on the live site
  const bf = path.join(pewp, pg.brief);
  const pairs = [
    [/^- Title: .*$/m, "- Title: " + o.title, "title"],
    [/^- H1: .*$/m, "- H1: " + o.h1, "h1"],
    [/^- Meta description: .*$/m, "- Meta description: " + o.metaDescription, "meta"],
    [/^- Word range: .*$/m, "- Word range: " + o.wordRange.min + "-" + o.wordRange.max + " (" + o.wordRange.source + ")", "word range"],
    [/^## Outline\n(?:- H2: .*\n)+/m, "## Outline\n" + o.outline.map((h) => "- H2: " + h).join("\n") + "\n", "outline"],
  ];
  if (isNewPin) pairs.push([/^- New page: .*$/m, "- New page: yes", "new page"]);
  patchBrief(bf, pairs);
  const extra = ["- Owner scope (wave A3, " + today + "): the title, H1, meta and outline are the CEO wording (" + o.src + "), not the machine default.",
    ...Object.entries(o.outlineExcluded).map(([h, why]) => "- Outline leaves out \"" + h + "\": " + why + "."),
    ...(isNewPin ? ["- H1 \"" + o.h1 + "\" is the main-session ruling of 2026-11-23 (content-contract h1Text): it carries the cluster query \"real estate cold calling services\". The CEO line \"More Seller Conversations. Without Building a Call Center.\" becomes the display line (eyebrow/display split), not deleted."] : [])];
  fs.appendFileSync(bf, extra.join("\n") + "\n");
}
W(smFile, sm);
const prFile = path.join(pewp, "plan", "priorities.json");
let pr = fs.readFileSync(prFile, "utf8");
must(pr.includes('"what": "Improve /cold-calling/"'), "priorities.json lacks the expected /cold-calling/ item");
pr = pr.replace('"what": "Improve /cold-calling/"', '"what": "Build /cold-calling/ (new page)"');
fs.writeFileSync(prFile, pr);

// 4. existing-pages.json: the indexable owner-list pages that are not search clusters
const ex = owner.pages.filter((p) => !p.noindex && p.path !== "/" && !p.cluster).map((p) => ({ path: p.path, why: p.why }));
must(ex.every((e) => e.why), "an existing-pages entry has no why");
W(path.join(pewp, "plan", "existing-pages.json"), { note: "Owner scope (wave A3, " + today + "): pages of the 17-page working list that are not planned for a search cluster. Noindex pages (/case-studies/, /thank-you/) are deliberately absent: they must stay out of sitemap.xml. Source: plan-scope/owner-pages.json.", pages: ex });

// 5. summary.md gets the 17-page table
const sf = path.join(pewp, "plan", "summary.md");
const rows = owner.pages.map((p) => "| " + p.path + " | " + (p.cluster ? "planned (cluster " + p.cluster + ")" : p.path === "/" ? "planned (home)" : p.noindex ? "noindex, kept out of sitemap.xml" : "existing-pages.json") + " | " + (p.title || "GAP: no title in the CEO docs") + " |");
fs.appendFileSync(sf, "\n## Owner scope: the 17-page working list\n\nThe machine research made a 13-page plan from autocomplete (copy kept in plan-scope/plan.machine-13-pages/). The owner's list is 17 pages. Only the search cluster that matches a buyer of the managed service is planned for search; the other pages are listed, not invented. How: plan-scope/apply-owner-scope.mjs.\n\n| Page | Where it sits in the plan | Title (CEO wording) |\n|---|---|---|\n" + rows.join("\n") + "\n");
// 6. the picture: plan-picture.mjs reads only sitemap.json, so it is fed a scratch copy that also lists the other 15 pages (display only; sitemap.json itself is not changed)
const pic = path.join(path.dirname(planSite), "plan-picture.mjs");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "owner-scope-"));
fs.mkdirSync(path.join(tmp, "plan"));
const aud = new Set(["/real-estate-agents/", "/brokerages-teams/", "/wholesalers/", "/real-estate-investors/"]);
const shown = JSON.parse(JSON.stringify(sm));
for (const p of owner.pages) {
  if (shown.pages.some((x) => x.path === p.path)) continue;
  shown.pages.push({ path: p.path, slug: p.path.replace(/\//g, ""), cluster: null, role: "support", kind: "support", parent: aud.has(p.path) ? "/cold-calling/" : "/", children: [], primaryQuery: null, intent: null, location: null, title: p.title || "", h1: "", metaDescription: p.metaDescription || "", schema: [], programmatic: null, isNew: true, wordRange: null, brief: "" });
}
for (const pg of shown.pages) pg.children = shown.pages.filter((x) => x.parent === pg.path).map((x) => x.path);
W(path.join(tmp, "plan", "sitemap.json"), shown);
fs.copyFileSync(path.join(pewp, "targets.json"), path.join(tmp, "targets.json"));
console.log(execFileSync(process.execPath, [pic, tmp, "--out-dir", path.join(pewp, "plan"), "--today", today], { encoding: "utf8", timeout: 120000 }).trim());
fs.rmSync(tmp, { recursive: true, force: true });
fs.copyFileSync(path.join(SD, "OWNER-SIGN.md"), path.join(pewp, "plan", "OWNER-SIGN.md"));
console.log("PASS apply-owner-scope: " + sm.pages.length + " planned page(s), " + ex.length + " existing-pages entries, 17-page list recorded, " + picked + " title/meta picks applied");
