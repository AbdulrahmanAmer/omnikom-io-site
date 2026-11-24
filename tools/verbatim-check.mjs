#!/usr/bin/env node
// tools/verbatim-check.mjs: content gate for site/src/content/pages/*.json. Node only, no dependencies.
//
// 1. Verbatim: every visible string in every page JSON must occur in v1 or v2 (the two CEO docs), after both
//    sides are normalised: whitespace collapsed, curly quotes made straight, all dashes made "-", "…" made "...",
//    markdown emphasis (*, **) and backticks removed. The match is case-sensitive and must start and end on a
//    word boundary (so "aller" does not pass because "caller" exists). Fields that are not visible text are
//    skipped: id, path, kind, src, claim, claims, href, gap. A string with blank-line breaks ("\n\n") is checked
//    paragraph by paragraph. Empty strings are not failures; they are listed as MISSING.
// 2. Structure (content contract): every JSON parses; the 17 pages exist with the right id and path; section kinds
//    are from the contract; exactly one section per page has "h1": true; h1Text only with h1; every claim ID used
//    exists in doc/claims-register.md (a table with "ID" and "Status" columns, statuses from the contract list);
//    every href is one of the 17 paths, a #anchor, tel: or mailto:.
// 3. Search-plan pages (contract ruling 17:22): a page with "copy": "new" is a /vs/ or /situations/ page of the signed page
//    plan (.pewp/plan/sitemap.json, kind comparison or situation; id = its slug, path = its path). Its strings that are not
//    in the docs are listed as NEW COPY (owner review) instead of failing. Structure, claim IDs and hrefs are checked as
//    above, plus, on those pages only:
//    - NUMBER: a digit in any visible string fails unless it sits in an item with "claim" or a section with "claims".
//      The one exception is the price "$1,299" (claim C-15), and it must sit in an item or section tagged C-15.
//    - CTA: every "cta" is { "Build My Team", "/contact/" }; a secondaryCta to /contact/ is labelled "Build My Team".
//    - FACTS: a section "src" that cites "fact <row id>#<n>" must name an existing fact of .pewp/plan/comparison-facts.json.
//    "copy" other than "new", "copy": "new" on one of the 17 CEO pages, and a page that is neither fail.
//    Valid hrefs grow by the paths of the copy:new pages that exist.
// Allowlist: tools/verbatim-allow.json, optional: [{ "text": "...", "reason": "why it cannot come from the docs" }].
// Warnings (exit code unaffected): strings found in v2 only outside its PUBLIC COPY START/END markers (titles,
// metas and h1Text excepted). v1 has no machine-readable markers, so v1 strings are not checked for this.
// Usage: node tools/verbatim-check.mjs [--pages <dir>] [--allow <file>] [--register <file>] [--plan <sitemap.json>] [--facts <file>]
//        Exit 0 = no failures, 1 = failures.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > -1 && process.argv[i + 1] ? resolve(process.argv[i + 1]) : join(ROOT, dflt); };
const DOCS = {
  v1: join(ROOT, 'doc/OMNIKOM_IO_Real_Estate_Cold_Calling_Website_Build_Brief.md'),
  v2: join(ROOT, 'doc/OMNIKOM_IO_Unified_Growth_Team_Website_Strategy_and_Full_Copy_v2.md'),
};
const PAGES_DIR = arg('--pages', 'site/src/content/pages');
const ALLOW_FILE = arg('--allow', 'tools/verbatim-allow.json');
const REGISTER = arg('--register', 'doc/claims-register.md');
const PLAN_FILE = arg('--plan', '.pewp/plan/sitemap.json');
const FACTS_FILE = arg('--facts', '.pewp/plan/comparison-facts.json');
const PRICE = '$1,299', PRICE_CLAIM = 'C-15', CTA_LABEL = 'Build My Team', CTA_HREF = '/contact/';

const SKIP = new Set(['id', 'path', 'kind', 'src', 'claim', 'claims', 'descriptionClaims', 'href', 'gap', 'copy', 'tone', 'variant', 'span', 'visual', 'style', 'align']);
const SEO_FIELDS = new Set(['title', 'description', 'descriptionFallback', 'h1Text']);
const KINDS = new Set(['hero-flow', 'page-hero', 'steps', 'cards', 'checklist', 'price', 'seat-selector', 'comparison', 'faq', 'cta-band', 'prose', 'form', 'audience-grid', 'gap']);
const STATUSES = new Set(['PROPOSED', 'NEEDS-PROOF', 'APPROVED', 'REWORDED', 'DROPPED']);
const PAGES = {
  'home': '/', 'cold-calling': '/cold-calling/', 'real-estate-agents': '/real-estate-agents/', 'brokerages-teams': '/brokerages-teams/',
  'wholesalers': '/wholesalers/', 'real-estate-investors': '/real-estate-investors/', 'pricing': '/pricing/', 'how-it-works': '/how-it-works/',
  'case-studies': '/case-studies/', 'contact': '/contact/', 'thank-you': '/thank-you/', 'about': '/about/', 'faq': '/faq/',
  'privacy': '/privacy/', 'terms': '/terms/', 'cookies': '/cookies/', 'compliance': '/compliance/',
};
const NOINDEX = new Set(['case-studies', 'thank-you']);
const PATHS = new Set(Object.values(PAGES));

export function norm(s) {
  return String(s).normalize('NFC')
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″]/g, '"')
    .replace(/[‐‑‒–—―−]/g, '-')
    .replace(/…/g, '...')
    .replace(/ /g, ' ')
    .replace(/\*+/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
const isWord = c => /[A-Za-z0-9]/.test(c);
export function foundIn(hay, needle) {
  for (let i = hay.indexOf(needle); i !== -1; i = hay.indexOf(needle, i + 1)) {
    const okStart = !isWord(needle[0]) || i === 0 || !isWord(hay[i - 1]);
    const end = i + needle.length;
    const okEnd = !isWord(needle[needle.length - 1]) || end >= hay.length || !isWord(hay[end]);
    if (okStart && okEnd) return true;
  }
  return false;
}

const raw = Object.fromEntries(Object.entries(DOCS).map(([k, p]) => [k, readFileSync(p, 'utf8')]));
const docN = Object.fromEntries(Object.entries(raw).map(([k, t]) => [k, norm(t)]));
const v2Public = norm([...raw.v2.matchAll(/<!--\s*PUBLIC COPY START[^>]*-->([\s\S]*?)<!--\s*PUBLIC COPY END/g)].map(m => m[1]).join('\n'));

let allow = [];
const failures = [], warnings = [], missing = [], allowed = [];
if (existsSync(ALLOW_FILE)) {
  try { allow = JSON.parse(readFileSync(ALLOW_FILE, 'utf8')); } catch (e) { failures.push(['allowlist', basename(ALLOW_FILE), '-', 'does not parse: ' + e.message]); }
  if (!Array.isArray(allow)) { failures.push(['allowlist', basename(ALLOW_FILE), '-', 'must be an array of {text, reason}']); allow = []; }
  allow.forEach((a, i) => { if (!a || typeof a.text !== 'string' || !a.text.trim() || typeof a.reason !== 'string' || !a.reason.trim()) failures.push(['allowlist', basename(ALLOW_FILE), '[' + i + ']', 'entry needs non-empty "text" and "reason"']); });
}
const allowSet = new Map(allow.filter(a => a && typeof a.text === 'string').map(a => [norm(a.text), a]));
const allowUsed = new Set();

// --- claims register ---
const claimIds = new Map();
{
  const lines = readFileSync(REGISTER, 'utf8').split(/\r?\n/);
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.trim());
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith('|')) continue;
    const h = cells(lines[i]); const idI = h.indexOf('ID'), stI = h.indexOf('Status');
    if (idI < 0 || stI < 0 || !/^\|?\s*:?-{3,}/.test(lines[i + 1] || '')) continue;
    for (i = i + 2; i < lines.length && lines[i].trim().startsWith('|'); i++) {
      const r = cells(lines[i]); const id = r[idI], st = r[stI];
      if (!STATUSES.has(st)) failures.push(['register', 'claims-register.md', id, 'status "' + st + '" is not one of ' + [...STATUSES].join(' | ')]);
      if (claimIds.has(id)) failures.push(['register', 'claims-register.md', id, 'duplicate ID']);
      claimIds.set(id, st);
    }
  }
  if (!claimIds.size) failures.push(['register', 'claims-register.md', '-', 'no table with ID and Status columns found']);
}

// --- search-plan pages (copy: "new") and their comparison facts ---
const NEW_PAGES = {}; // id (plan slug) -> path, for the /vs/ and /situations/ pages of the page plan
if (existsSync(PLAN_FILE)) {
  try {
    const sm = JSON.parse(readFileSync(PLAN_FILE, 'utf8'));
    for (const p of (Array.isArray(sm) ? sm : sm.pages) || []) if (p && (p.kind === 'comparison' || p.kind === 'situation') && p.slug && p.path) NEW_PAGES[p.slug] = p.path;
  } catch (e) { failures.push(['plan', basename(PLAN_FILE), '-', 'does not parse: ' + e.message]); }
}
let facts = null;
if (existsSync(FACTS_FILE)) {
  try { facts = JSON.parse(readFileSync(FACTS_FILE, 'utf8')).facts || null; } catch (e) { failures.push(['facts', basename(FACTS_FILE), '-', 'does not parse: ' + e.message]); }
}

// --- pages ---
let checked = 0;
const files = existsSync(PAGES_DIR) ? readdirSync(PAGES_DIR).filter(f => f.endsWith('.json')).sort() : [];
const seen = new Set();
const newCopy = [], newStats = {};
// pre-pass: a copy:new page that exists and is in the plan is a valid link target
const NEW_PATHS = new Set();
for (const f of files) {
  try { const p = JSON.parse(readFileSync(join(PAGES_DIR, f), 'utf8')); const id = f.replace(/\.json$/, ''); if (p && p.copy === 'new' && NEW_PAGES[id] && p.path === NEW_PAGES[id]) NEW_PATHS.add(p.path); } catch { /* reported below */ }
}
const checkHref = (file, where, href) => {
  if (typeof href !== 'string' || !(PATHS.has(href) || NEW_PATHS.has(href) || /^#[A-Za-z][\w-]*$/.test(href) || /^tel:\+?[\d-]+$/.test(href) || /^mailto:\S+@\S+$/.test(href)))
    failures.push(['href', file, where, 'href ' + JSON.stringify(href) + ' is not one of the 17 paths, a copy:new plan page, #anchor, tel: or mailto:']);
};
// NUMBER rule (copy:new pages): tags = the claim IDs of the enclosing section (claims) and item (claim)
function checkNumber(file, where, s, tags) {
  // link targets are addresses, not copy: drop "(url)" after "]" so digits in a URL do not count (main session 18:45)
  const n = norm(s.replace(/\]\((?:https?:|\/)[^)]*\)/g, ']'));
  if (n.includes(PRICE) && !tags.includes(PRICE_CLAIM)) failures.push(['number', file, where, 'the price ' + PRICE + ' is claim ' + PRICE_CLAIM + ': tag its item or section ' + PRICE_CLAIM + ': ' + JSON.stringify(s)]);
  if (/\d/.test(n.split(PRICE).join('')) && tags.length === 0) failures.push(['number', file, where, 'a digit in new copy outside a claim-tagged item or section: ' + JSON.stringify(s)]);
}
function checkString(file, where, key, s, isNew) {
  if (s.trim() === '') { missing.push([file, where]); return; }
  for (const part of s.split(/\n\s*\n/)) {
    const n = norm(part); if (!n) continue;
    checked++;
    const in1 = foundIn(docN.v1, n), in2 = foundIn(docN.v2, n);
    if (in1 || in2) {
      if (!in1 && !SEO_FIELDS.has(key) && !foundIn(v2Public, n)) warnings.push([file, where, 'found in v2 only outside PUBLIC COPY markers', part]);
      if (isNew) newStats[file].verbatim++;
      continue;
    }
    if (isNew) { newCopy.push([file, where, part]); newStats[file].fresh++; continue; }
    if (allowSet.has(n)) { allowUsed.add(n); allowed.push([file, where, part]); continue; }
    failures.push(['verbatim', file, where, JSON.stringify(part)]);
  }
}
function walk(file, node, where, key, isNew = false, tags = []) {
  if (typeof node === 'string') {
    if (SKIP.has(key)) return;
    if (isNew) checkNumber(file, where, node, tags);
    return checkString(file, where, key, node, isNew);
  }
  if (Array.isArray(node)) return node.forEach((x, i) => walk(file, x, where + '[' + i + ']', key, isNew, tags));
  if (node && typeof node === 'object') {
    const t = [...tags, ...(Array.isArray(node.claims) ? node.claims : []), ...(typeof node.claim === 'string' ? [node.claim] : [])];
    // full-draft contract 2026-11-24: a SECTION with "copy": "new" on any page is new copy (owner review), the rest of the page stays verbatim
    const nw = isNew || (node.copy === 'new' && typeof node.kind === 'string');
    if (nw && !newStats[file]) newStats[file] = { fresh: 0, verbatim: 0 };
    for (const [k, v] of Object.entries(node)) walk(file, v, where ? where + '.' + k : k, k, nw, t);
  }
}
for (const f of files) {
  let page;
  try { page = JSON.parse(readFileSync(join(PAGES_DIR, f), 'utf8')); } catch (e) { failures.push(['json', f, '-', 'does not parse: ' + e.message]); continue; }
  const id = f.replace(/\.json$/, ''); seen.add(id);
  const isNew = page.copy === 'new';
  if ('copy' in page && !isNew) failures.push(['structure', f, 'copy', '"copy" is "new" or absent, got ' + JSON.stringify(page.copy)]);
  let expected;
  if (id in PAGES) {
    expected = PAGES[id];
    if (isNew) failures.push(['structure', f, 'copy', 'the 17 contract pages are verbatim CEO copy; "copy": "new" is only for the /vs/ and /situations/ pages of the plan']);
  } else if (id in NEW_PAGES) {
    expected = NEW_PAGES[id];
    if (!isNew) failures.push(['structure', f, 'copy', 'a search-plan page of ' + basename(PLAN_FILE) + ' needs "copy": "new"']);
  } else failures.push(['structure', f, '-', 'not one of the 17 contract pages, nor a /vs/ or /situations/ page of ' + basename(PLAN_FILE)]);
  if (isNew) newStats[f] = { fresh: 0, verbatim: 0 };
  if (page.id !== id) failures.push(['structure', f, 'id', 'id ' + JSON.stringify(page.id) + ' does not match the file name']);
  if (expected !== undefined && page.path !== expected) failures.push(['structure', f, 'path', 'path ' + JSON.stringify(page.path) + ', expected ' + JSON.stringify(expected)]);
  for (const k of ['title', 'description']) if (typeof page[k] !== 'string') failures.push(['structure', f, k, 'must be a string']);
  if (typeof page.noindex !== 'boolean') failures.push(['structure', f, 'noindex', 'must be true or false']);
  if (NOINDEX.has(id) && page.noindex !== true) failures.push(['structure', f, 'noindex', 'the contract says this page is noindex']);
  const secs = Array.isArray(page.sections) ? page.sections : (failures.push(['structure', f, 'sections', 'must be an array']), []);
  const h1s = secs.filter(s => s && s.h1 === true);
  if (h1s.length !== 1) failures.push(['h1', f, 'sections', h1s.length + ' sections have "h1": true; exactly one is required']);
  const ids = new Set();
  secs.forEach((s, i) => {
    const w = 'sections[' + i + ']';
    if (!KINDS.has(s.kind)) failures.push(['structure', f, w + '.kind', 'kind ' + JSON.stringify(s.kind) + ' is not in the contract']);
    if (typeof s.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) failures.push(['structure', f, w + '.id', 'section id must be kebab-case']);
    else if (ids.has(s.id)) failures.push(['structure', f, w + '.id', 'duplicate section id ' + s.id]); else ids.add(s.id);
    if (s.h1 === true && !(typeof s.heading === 'string' && s.heading.trim())) failures.push(['h1', f, w, 'the h1 section has no heading']);
    if ('h1Text' in s && s.h1 !== true) failures.push(['structure', f, w + '.h1Text', 'h1Text is only allowed with "h1": true']);
    if (s.kind === 'gap' ? !(typeof s.gap === 'string' && s.gap.trim()) : 'gap' in s) failures.push(['structure', f, w + '.gap', s.kind === 'gap' ? 'a gap section must say what is missing' : '"gap" is only allowed on kind gap']);
    if ('copy' in s && s.copy !== 'new') failures.push(['structure', f, w + '.copy', 'a section "copy" is "new" or absent']);
    if (s.kind !== 'comparison' && ('columns' in s || 'rows' in s)) failures.push(['structure', f, w, 'columns/rows are for kind comparison only']);
    for (const c of s.claims || []) if (!claimIds.has(c)) failures.push(['claim', f, w + '.claims', c + ' is not in the claims register']);
    for (const k of ['cta', 'secondaryCta']) if (s[k]) checkHref(f, w + '.' + k + '.href', s[k].href);
    if (isNew && s.cta && (s.cta.label !== CTA_LABEL || s.cta.href !== CTA_HREF)) failures.push(['cta', f, w + '.cta', 'on a copy:new page every cta is ' + JSON.stringify({ label: CTA_LABEL, href: CTA_HREF }) + ', got ' + JSON.stringify(s.cta)]);
    if (isNew && s.secondaryCta && s.secondaryCta.href === CTA_HREF && s.secondaryCta.label !== CTA_LABEL) failures.push(['cta', f, w + '.secondaryCta', 'a link to ' + CTA_HREF + ' reads ' + JSON.stringify(CTA_LABEL) + ', got ' + JSON.stringify(s.secondaryCta.label)]);
    if (isNew && typeof s.src === 'string') for (const m of s.src.matchAll(/\bfact\s+([\w-]+)#(\d+)/g)) {
      const list = facts && Array.isArray(facts[m[1]]) ? facts[m[1]] : null;
      if (!list || !list[Number(m[2]) - 1]) failures.push(['fact', f, w + '.src', '"' + m[0] + '" is not a fact of ' + basename(FACTS_FILE) + (list ? ' (row ' + m[1] + ' has ' + list.length + ')' : ' (no such row)')]);
    }
    (s.items || []).forEach((it, j) => {
      if (it.claim !== undefined && !claimIds.has(it.claim)) failures.push(['claim', f, w + '.items[' + j + '].claim', it.claim + ' is not in the claims register']);
      if (it.href !== undefined) checkHref(f, w + '.items[' + j + '].href', it.href);
    });
  });
  walk(f, page, '', '', isNew);
}
for (const id of Object.keys(PAGES)) if (!seen.has(id)) failures.push(['structure', id + '.json', '-', 'page file is missing']);
for (const [n, a] of allowSet) if (!allowUsed.has(n)) warnings.push([basename(ALLOW_FILE), '-', 'allowlist entry not used (remove it)', a.text]);

const out = [];
out.push('verbatim-check: ' + files.length + ' page files, ' + checked + ' strings checked against v1 + v2, ' + claimIds.size + ' claim IDs in the register');
for (const [kind, file, where, msg] of failures) out.push('FAIL  ' + kind + '  ' + file + '  ' + where + '  ' + msg);
for (const [file, where, text] of allowed) out.push('ALLOW ' + file + '  ' + where + '  ' + JSON.stringify(text));
for (const [file, where] of missing) out.push('MISSING (empty string)  ' + file + '  ' + where);
for (const [file, where, msg, text] of warnings) out.push('WARN  ' + file + '  ' + where + '  ' + msg + ': ' + JSON.stringify(text));
for (const [file, where, text] of newCopy) out.push('NEW   ' + file + '  ' + where + '  ' + JSON.stringify(text));
for (const [file, st] of Object.entries(newStats)) out.push('NEW COPY  ' + file + ': ' + st.fresh + ' new strings (owner review), ' + st.verbatim + ' verbatim from the docs');
const vf = failures.filter(x => x[0] === 'verbatim').length;
out.push('RESULT: ' + failures.length + ' failures (' + vf + ' verbatim, ' + (failures.length - vf) + ' structure/claims/href/number/cta/fact), ' + newCopy.length + ' NEW COPY strings on ' + Object.keys(newStats).length + ' copy:new pages, ' + allowed.length + ' allowlisted, ' + missing.length + ' empty strings, ' + warnings.length + ' warnings');
console.log(out.join('\n'));
process.exit(failures.length ? 1 : 0);
