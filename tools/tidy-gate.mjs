#!/usr/bin/env node
/**
 * tidy-gate: measures the section grammar of doc/decisions/assistantly-layout-study.md on a running build, page by page.
 * Staged plan: doc/build/tidy-stages.md (stage 0 built it; every later stage ends with it).
 *
 * usage: node tools/tidy-gate.mjs <baseUrl> (--routes /,/pricing/ | --dist <builtDir>) [options]
 *   --report            measure and print, never exit 1 (baseline)
 *   --json <file>       write every measured row
 *   --shots <dir>       save a full-page screenshot per route and viewport
 *   --widths 1040,860   enforce rule W: each section's content width sits within --tol px of one of these, or is narrower than the smallest
 *   --tol <px>          width tolerance (default 24)
 *   --max-run <n>       enforce rule T: no more than n sections in a row on the same background (document runs of prose are exempt)
 *   --inject <css>      add CSS to every page (for watched-fail runs only)
 * Rules always enforced: H (section heading lines: desktop <= 2, phone <= 3), S (no text under 14px outside review marks),
 *   D (at most one dark card per row on a light section), O (no sideways scroll).
 * env PLAYWRIGHT_MODULE: file URL or path of playwright's index.mjs (default: the dna-website skill's copy, as in site/scripts/e2e-form.mjs).
 */
import { readdirSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const argv = process.argv.slice(2);
const base = (argv[0] || "").replace(/\/$/, "");
const opt = (k, d) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
if (!base.startsWith("http")) { console.error("usage: node tools/tidy-gate.mjs <baseUrl> (--routes a,b | --dist dir) [--report] [--json f] [--shots dir] [--widths a,b] [--tol px] [--max-run n] [--inject css]"); process.exit(2); }

let routes = opt("--routes") ? opt("--routes").split(",") : [];
if (!routes.length && opt("--dist")) {
  const dist = opt("--dist");
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : f === "index.html" ? [p] : []; });
  routes = walk(dist).map((p) => "/" + relative(dist, p).split("\\").join("/").replace(/index\.html$/, "")).sort();
}
if (!routes.length) { console.error("tidy-gate: no routes (give --routes or --dist)"); process.exit(2); }

const report = has("--report");
const widths = opt("--widths") ? opt("--widths").split(",").map(Number) : null;
const tol = Number(opt("--tol", 24));
const maxRun = opt("--max-run") ? Number(opt("--max-run")) : null;
const inject = opt("--inject");
const shots = opt("--shots");
if (shots) mkdirSync(shots, { recursive: true });

const PW = process.env.PLAYWRIGHT_MODULE || "file:///C:/Users/DELL/.claude/skills/dna-website/node_modules/playwright/index.mjs";
const { chromium } = await import(PW);
const browser = await chromium.launch();
const VIEWPORTS = [{ name: "desktop", w: 1440, hMax: 2 }, { name: "phone", w: 390, hMax: 3 }];
const rows = [];
const breaches = [];

function measure(hMax) {
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return 1; const [r, g, b, a = 1] = m.map(Number); if (a < 0.5) return null; return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const REVIEW = "[data-review],.rv-tab,.rv-tab--item,.proposed-tag,.ds-proofslot,.gap-note,.sr-only,.visually-hidden";
  const shown = (el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0; };
  const out = { overflow: document.documentElement.scrollWidth - window.innerWidth, sections: [] };
  const secs = [...document.querySelectorAll("section.sec")].filter(shown);
  for (const s of secs) {
    const cs = getComputedStyle(s);
    const bgKey = cs.backgroundImage !== "none" ? "image" : cs.backgroundColor;
    const bgL = cs.backgroundImage !== "none" ? (lum(cs.color) > 0.6 ? 0.1 : 0.9) : (lum(cs.backgroundColor) ?? 0.9);
    const kind = ([...s.classList].find((c) => c.startsWith("sec--")) || "sec--?").slice(5);
    const h = s.querySelector(".sec__head .sec__title, .sec__head h2, h1, h2");
    let lines = null, hsize = null, htag = null, htext = null;
    if (h && shown(h)) { const hc = getComputedStyle(h); const lh = parseFloat(hc.lineHeight) || parseFloat(hc.fontSize) * 1.2; lines = Math.round(h.getBoundingClientRect().height / lh); hsize = Math.round(parseFloat(hc.fontSize)); htag = h.tagName.toLowerCase() + (h.classList.contains("is-h1") ? ".is-h1" : ""); htext = h.textContent.trim().slice(0, 50); }
    // content width = what the eye sees: the left-to-right extent of painted boxes (background, shadow, border, media) and text,
    // outside the heading and the review marks; wrapper boxes that paint nothing do not count.
    const inner = s.querySelector(".ds-site-section__inner") || s;
    let minL = Infinity, maxR = -Infinity;
    const take = (r) => { if (r.width < 1 || r.height < 1) return; minL = Math.min(minL, Math.max(0, r.left)); maxR = Math.max(maxR, Math.min(window.innerWidth, r.right)); };
    const tw = document.createTreeWalker(inner, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const el = n.nodeType === 3 ? n.parentElement : n;
      if (!el || el.closest(".sec__head," + REVIEW)) continue;
      if (n.nodeType === 3) { if (!n.textContent.trim() || !shown(el)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) take(r); continue; }
      if (!shown(el)) continue;
      const ec = getComputedStyle(el);
      const bgA = (ec.backgroundColor.match(/[\d.]+/g) || [0, 0, 0, 0])[3] ?? 1;
      const paints = ec.backgroundImage !== "none" || Number(bgA) > 0.05 || ec.boxShadow !== "none" || parseFloat(ec.borderTopWidth) + parseFloat(ec.borderBottomWidth) > 0 || /^(IMG|SVG|VIDEO|CANVAS|INPUT|SELECT|TEXTAREA|BUTTON|svg)$/.test(el.tagName);
      if (paints) take(el.getBoundingClientRect());
    }
    const width = maxR > minL ? Math.round(maxR - minL) : 0;
    const small = [];
    for (const el of s.querySelectorAll("*")) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if (el.closest(REVIEW) || !shown(el)) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 14) small.push(Math.round(fs * 10) / 10 + "px ." + [...el.classList].join(".") + " " + JSON.stringify(el.textContent.trim().slice(0, 30)));
    }
    let darkRows = [];
    if (bgL > 0.5) {
      const cand = [...s.querySelectorAll("*")].filter((el) => {
        if (el.closest(REVIEW) || !shown(el)) return false;
        const r = el.getBoundingClientRect(); if (r.width < 140 || r.height < 80) return false;
        const ec = getComputedStyle(el);
        if (ec.backgroundImage !== "none" && /gradient/.test(ec.backgroundImage)) return lum(ec.color) > 0.6;
        const l = lum(ec.backgroundColor); return l !== null && l < 0.3;
      });
      const outer = cand.filter((el) => !cand.some((o) => o !== el && o.contains(el)));
      const byRow = {};
      for (const el of outer) { const t = Math.round(el.getBoundingClientRect().top / 12); byRow[t] = (byRow[t] || 0) + 1; }
      darkRows = Object.values(byRow);
    }
    out.sections.push({ id: s.id, kind, bgKey, bgL: Math.round(bgL * 100) / 100, doc: s.classList.contains("prose--doc"), lines, hsize, htag, htext, width, small, maxDarkPerRow: Math.max(0, ...darkRows) });
  }
  return out;
}

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: 900 } });
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: "networkidle" });
    await page.addStyleTag({ content: ".ds-reveal{opacity:1!important;transform:none!important} *,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}" + (inject ? "\n" + inject : "") });
    await page.waitForTimeout(150);
    const m = await page.evaluate(measure, vp.hMax);
    if (shots) await page.screenshot({ path: join(shots, (r === "/" ? "home" : r.replace(/^\/|\/$/g, "").split("/").join("__")) + "-" + vp.name + ".png"), fullPage: true });
    const flag = (rule, s, msg) => breaches.push({ rule, route: r, vp: vp.name, id: s ? s.id : "-", msg });
    if (m.overflow > 1) flag("O", null, "sideways scroll " + m.overflow + "px");
    let run = [];
    const closeRun = () => { if (maxRun && run.length > maxRun && !run.every((x) => x.kind === "prose")) flag("T", run[0], run.length + " sections in a row on one background: " + run.map((x) => x.id).join(", ")); };
    m.sections.forEach((s, i) => {
      if (i > 0 && s.bgKey === m.sections[i - 1].bgKey) run.push(s); else { closeRun(); run = [s]; }
      if (s.lines !== null && s.htag !== "h1.is-h1" && !/is-h1/.test(s.htag) && s.lines > vp.hMax) flag("H", s, s.lines + " heading lines (max " + vp.hMax + "): " + s.htext);
      if (s.small.length) flag("S", s, s.small.length + " text under 14px, e.g. " + s.small[0]);
      if (s.maxDarkPerRow > 1) flag("D", s, s.maxDarkPerRow + " dark cards in one row");
      if (widths && vp.name === "desktop" && s.width > 0 && !/^(hero-flow|page-hero|gap)$/.test(s.kind)) {
        const okW = s.width < Math.min(...widths) - tol || widths.some((w) => Math.abs(s.width - w) <= tol);
        if (!okW) flag("W", s, "content width " + s.width + "px not in " + widths.join("/"));
      }
      rows.push({ route: r, vp: vp.name, ...s });
    });
    closeRun();
  }
  await page.close();
}
await browser.close();

for (const r of routes) {
  console.log("\n" + r);
  for (const x of rows.filter((x) => x.route === r && x.vp === "desktop")) {
    const ph = rows.find((y) => y.route === r && y.vp === "phone" && y.id === x.id);
    console.log("  " + (x.id || "?").padEnd(28) + x.kind.padEnd(15) + ("bg " + x.bgL).padEnd(9) + ("w " + x.width).padEnd(8) + ("H " + (x.lines ?? "-") + "/" + (ph?.lines ?? "-")).padEnd(8) + (x.hsize ? x.hsize + "px" : ""));
  }
}
const by = {}; for (const b of breaches) by[b.rule] = (by[b.rule] || 0) + 1;
console.log("\nBREACHES " + breaches.length + " " + JSON.stringify(by));
for (const b of breaches) console.log("  " + b.rule + " " + b.vp.padEnd(8) + b.route + "#" + b.id + "  " + b.msg);
const allW = rows.filter((x) => x.vp === "desktop" && x.width > 0).map((x) => x.width);
const distinct = [...new Set(allW.map((w) => Math.round(w / 20) * 20))].sort((a, b) => a - b);
console.log("WIDTHS (desktop, rounded to 20px): " + distinct.join(" "));
if (opt("--json")) writeFileSync(opt("--json"), JSON.stringify({ base, when: new Date().toISOString(), routes, rules: { widths, tol, maxRun }, breaches, rows }, null, 1));
console.log("RESULT: " + (breaches.length === 0 ? "PASS" : report ? "REPORT (" + breaches.length + " breaches, not enforced)" : "FAIL"));
process.exit(breaches.length && !report ? 1 : 0);
