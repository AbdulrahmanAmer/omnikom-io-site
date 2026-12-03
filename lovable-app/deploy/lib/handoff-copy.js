// The page copy of the developer handoff md (sections of one page each) as JSON, editor notes out (M388 P1b, head Q7).
// The md is never committed (the repo is public); only the pages that go live in the current phase are written to the
// JSON, so a later phase's copy never reaches the repo before that phase goes live: add a path to PHASE_PATHS then.
// Used by deploy/handoff-copy.mjs (--write, --check) and src/test/handoff-copy.test.ts.

export const PHASE_PATHS = [
  "/solutions/cold-calling",
  "/solutions/isa-lead-conversion",
  "/solutions/real-estate-marketing",
  "/solutions/transaction-coordination",
  "/production-teams",
  "/who-we-help/real-estate-teams",
  "/who-we-help/brokerages",
  "/who-we-help/wholesalers",
  "/who-we-help/investors",
];

// Editor notes: a bracketed note that starts with a capital-letter marker. Each marker below is one kind seen in the md
// (VERIFY BEFORE PUBLICATION md line 316, OPTIONAL, ONLY IF CONTRACTUALLY TRUE line 324, APPROVED CLIENT MATERIAL REQUIRED
// and LEGAL REVIEW in the later sections). Any other [CAPITALS marker throws, so a new kind of note cannot slip in.
const NOTE_MARKERS = [
  "VERIFY BEFORE PUBLICATION",
  "OPTIONAL, ONLY IF CONTRACTUALLY TRUE",
  "APPROVED CLIENT MATERIAL REQUIRED",
  "LEGAL REVIEW",
];
const NOTE_START = /\[([A-Z][A-Z0-9 ,/-]{2,}[A-Z0-9])(?=[:\]])/;
const NOTE = /\*{0,2}\[([A-Z][A-Z0-9 ,/-]{2,}[A-Z0-9])(?=[:\]])[^\]]*\]\*{0,2}/g;

// Lines of a page section that are not page copy, each with the md line that shows it:
//  - "---" page separator (md line 403)
//  - "### Eyebrow" and "### Final CTA": field labels, the copy follows on the next lines (md lines 290 and 395)
//  - "| ... |" table rows, routing tables (md line 69)
//  - "**Final developer note:**" (md line 1932; outside the four pages, named so it can never become copy)
const SKIPPED = [/^---+$/, /^### (Eyebrow|Final CTA)$/, /^\|/, /^\*\*Final developer note:\*\*/];

// Head ruling 2026-12-03, by md 1896 ("The document's editorial notes, evidence gates and internal implementation
// instructions are not public website copy."): instructions to the writer that sit inside a copy line. Each is cut from its
// md line; the extractor throws when the text is not on that line, so a changed md cannot silently skip a cut.
// md 393 "Do not assume they are." is NOT cut: it answers the visitor's FAQ question.
export const CUTS = [
  { mdLine: 353, text: " Keep those categories distinct.", replaceWith: "", reason: "md 1896" },
  { mdLine: 433, text: "; do not imply 24/7 response.", replaceWith: ".", reason: "md 1896" },
];

const SECTION = /^# \d+\. .*`(\/[^`]*)`\s*$/;
const ANY_SECTION = /^# \d+\. /;
const LABEL = /^\*\*(Primary CTA|Secondary CTA|Trust line):\*\*\s*(.+)$/;

export function stripEmphasis(text) {
  return text
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/(^|[^\w])_([^_]+)_(?=$|[^\w])/g, "$1$2")
    .trim();
}

function dropNotes(line, n) {
  const out = line.replace(NOTE, (all, marker) => {
    if (!NOTE_MARKERS.includes(marker))
      throw new Error(
        "unknown editor note [" + marker + " on md line " + n + ": " + line.slice(0, 100),
      );
    return "";
  });
  const bad = out.match(NOTE_START);
  if (bad)
    throw new Error(
      "unknown editor note [" + bad[1] + " on md line " + n + ": " + line.slice(0, 100),
    );
  return out.trim();
}

function blocksOf(lines, first, cuts) {
  const blocks = [];
  let seoTitle = "";
  let metaDescription = "";
  let faq = false;
  lines.forEach((raw, i) => {
    const n = first + i;
    let line = raw;
    for (const c of cuts) {
      if (c.mdLine !== n) continue;
      if (!line.includes(c.text))
        throw new Error(
          "cut not found on md line " + n + " (" + c.reason + "): " + JSON.stringify(c.text),
        );
      line = line.replace(c.text, () => c.replaceWith);
    }
    line = dropNotes(line, n);
    if (!line || SKIPPED.some((re) => re.test(line))) return;
    let m;
    if ((m = line.match(/^\*\*SEO title:\*\*\s*(.+)$/)))
      return void (seoTitle = stripEmphasis(m[1]));
    if ((m = line.match(/^\*\*Meta description:\*\*\s*(.+)$/)))
      return void (metaDescription = stripEmphasis(m[1]));
    if ((m = line.match(LABEL))) return void blocks.push(stripEmphasis(m[2]));
    if ((m = line.match(/^\*\*CTA:\*\*\s*(.+?)\s*(?:→.*)?$/)))
      return void blocks.push(stripEmphasis(m[1]));
    if ((m = line.match(/^(#{1,3})\s+(.+)$/))) {
      if (m[1] === "##") faq = /FAQs?$/.test(m[2]);
      return void blocks.push(stripEmphasis(m[2]));
    }
    if (/^\*\*[^*]+\*\*( · \*\*[^*]+\*\*)+$/.test(line))
      return void line.split(" · ").forEach((c) => blocks.push(stripEmphasis(c)));
    if ((m = line.match(/^- (.+)$/))) return void blocks.push(stripEmphasis(m[1]));
    if (faq && (m = line.match(/^\*\*([^*]+\?)\*\*\s+(.+)$/))) {
      blocks.push(stripEmphasis(m[1]), stripEmphasis(m[2]));
      return;
    }
    blocks.push(stripEmphasis(line));
  });
  return { seoTitle, metaDescription, blocks };
}

/** The pages named in paths, in the order of paths, read from the md text. */
export function extractPages(md, paths = PHASE_PATHS, cuts = CUTS) {
  const lines = md.split(/\r?\n/);
  const starts = [];
  lines.forEach((l, i) => {
    const m = l.match(SECTION);
    if (m) starts.push({ i, path: m[1] });
  });
  return paths.map((path) => {
    const s = starts.find((x) => x.path === path);
    if (!s) throw new Error("no section for " + path + " in the md");
    let end = lines.length;
    for (let j = s.i + 1; j < lines.length; j++)
      if (ANY_SECTION.test(lines[j])) {
        end = j;
        break;
      }
    const { seoTitle, metaDescription, blocks } = blocksOf(
      lines.slice(s.i + 1, end),
      s.i + 2,
      cuts,
    );
    if (!seoTitle || !metaDescription || !blocks.length)
      throw new Error("incomplete section " + path);
    return { path, seoTitle, metaDescription, blocks };
  });
}

export function renderJson(pages) {
  return JSON.stringify({ pages }, null, 2) + "\n";
}

/** null when equal, else the first difference as a sentence. */
export function firstDifference(a, b) {
  if (a.length !== b.length) return "page count " + a.length + " vs " + b.length;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (x.path !== y.path) return "page " + (i + 1) + " path " + x.path + " vs " + y.path;
    for (const k of ["seoTitle", "metaDescription"])
      if (x[k] !== y[k])
        return x.path + " " + k + ": " + JSON.stringify(x[k]) + " vs " + JSON.stringify(y[k]);
    const len = Math.max(x.blocks.length, y.blocks.length);
    for (let j = 0; j < len; j++)
      if (x.blocks[j] !== y.blocks[j])
        return (
          x.path +
          " block " +
          (j + 1) +
          ": " +
          JSON.stringify(x.blocks[j]) +
          " vs " +
          JSON.stringify(y.blocks[j])
        );
  }
  return null;
}
