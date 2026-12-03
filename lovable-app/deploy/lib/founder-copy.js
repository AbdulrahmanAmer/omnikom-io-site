// The founder page's copy check (M337; copy swapped to the handoff md's founder copy, md 1081-1111, M388). The copy file is that copy, word for word:
// its "CUSTOMER-FACING COPY" section is published word for word, its "SEO" section is the page's title and meta
// description, and nothing else (the md's developer note, md 1111, is not in the file) may reach the page. Used by deploy/check-founder-copy.mjs (the built founder.html) and
// src/test/founder-page.test.tsx (the rendered component).

const BLOCK_TAGS =
  "address|article|aside|blockquote|br|dd|div|dl|dt|figcaption|figure|footer|h[1-6]|header|hr|li|main|nav|ol|p|section|summary|tr|td|th|ul";

/** The page text of an HTML string: scripts and styles dropped, a space at every block boundary, none at inline tags. */
export function htmlText(html) {
  return html
    .replace(/<(script|style|template|noscript)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(new RegExp("</?(?:" + BLOCK_TAGS + ")(?:\\s[^>]*)?/?>", "gi"), " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

const plain = (s) =>
  s
    .replace(/^#{1,6}\s+/, "")
    .replace(/^- /, "")
    .replace(/^\d+\.\s+/, "")
    .replace(
      /^\*\*(?:Eyebrow|CTA|Secondary CTA|Primary CTA|Pull quote|Title|Meta description):\*\*\s*/i,
      "",
    )
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();

const PUBLISH = "# CUSTOMER-FACING COPY";

/** The lines of text of one part of the copy file: from its heading line (excluded) to the next "---" rule. */
function part(md, heading) {
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const from = lines.findIndex((l) => l.startsWith(heading));
  if (from < 0) throw new Error("copy file: no part " + JSON.stringify(heading));
  const out = [];
  for (const raw of lines.slice(from + 1)) {
    const line = raw.trim();
    if (line === "---") break;
    if (line) out.push(plain(line));
  }
  return out;
}

/** The published text: one entry per line of the "CUSTOMER-FACING COPY" part (eyebrow, name, headings, paragraphs, CTAs). */
export function copyUnits(md) {
  return part(md, PUBLISH);
}

/** The "SEO" part: the page title and meta description; bio = the published paragraph that introduces Dave (Person JSON-LD). */
export function copyMeta(md) {
  const seo = part(md, "# SEO");
  const pick = (label) => {
    const at = md
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .find((l) => l.startsWith("**" + label + ":**"));
    if (!at || !seo.includes(plain(at)))
      throw new Error("copy file: no " + label + " in the SEO part");
    return plain(at);
  };
  const bio = copyUnits(md).find((u) => u.startsWith("Ahmed (Dave) Hany Abdelrahman is "));
  if (!bio) throw new Error("copy file: no published paragraph that introduces Dave");
  return { title: pick("Title"), description: pick("Meta description"), bio };
}

/**
 * The sentences that must never reach the page: every sentence (30 characters or more) of the file outside the
 * published part and the SEO part (the approved-direction header, the optional short version, the developer
 * instructions and the editorial rationale).
 */
export function hiddenSentences(md) {
  const out = [];
  // the file's parts are separated by "---" rules; a part is published when its first heading is the publish or SEO one
  for (const seg of md.replace(/\r\n?/g, "\n").split(/\n---\n/)) {
    const lines = seg.split("\n").map((l) => l.trim());
    const head = lines.find((l) => l.startsWith("# ")) ?? "";
    if (head.startsWith(PUBLISH) || head === "# SEO") continue;
    for (const line of lines) {
      if (!line) continue;
      for (const s of sentences(plain(line).replace(/^\*\*[^*]+:\*\*\s*/, "")))
        if (s.length >= 30) out.push(s);
    }
  }
  return out;
}

/** Sentences of one line, for a readable report when a line is missing. */
export function sentences(unit) {
  return unit.split(/(?<=[.!?][”"]?)\s+(?=[“"A-Z0-9])/);
}

// The labels of the file's non-public parts (brief item 6) and the old page's sections (removed by M337).
const FORBIDDEN = [
  "DEVELOPER INSTRUCTIONS",
  "EDITORIAL RATIONALE",
  "OPTIONAL SHORT VERSION",
  "Approved direction",
  "NOT FOR PUBLIC DISPLAY",
  "CUSTOMER-FACING COPY",
  "DO NOT PUBLISH",
];
export const OLD_SECTIONS = [
  "An Operator First. An Entrepreneur by Design.",
  "Vodafone International Services",
  "A Builder's Mindset.",
  "One Operating Philosophy. Different Industries.",
  "SLO Wellness",
  "Science, Sport, and the Discipline of Execution.",
  "People First. Systems Behind Them. Accountability Throughout.",
  "I Built Omnikom Around a Problem",
  "An Extension of Your Team, Not Another Vendor to Manage.",
  "Build a Stronger Operation Behind Your Real Estate Business.",
  // Dave's earlier founder copy (M337) where it differs from the md (M388): it may not come back. Case matters.
  "MEET THE FOUNDER",
  "bridges international sales",
  "A broader perspective. One philosophy.",
  "straightforward conviction",
  "Across distinct industries",
  "AI infrastructure work, including",
  "seller prospecting, ISA follow-up",
  "managed extension of the client's",
  "rather than replacing either",
  "Producing real estate professionals",
];
export const VENTURES = [
  "OmniSkipX",
  "Matter of Place",
  "The World of ESTATES",
  "OmniSuite",
  "MARY",
];

/**
 * Checks the page text against the copy. Returns the units found, those missing (with their sentences that are
 * missing), the forbidden labels and old sections that occur (each must be 0), and the hidden sentences that leaked.
 */
export function checkCopy(md, text) {
  const units = copyUnits(md);
  const missing = [];
  let sentenceCount = 0;
  for (const u of units) {
    const ss = sentences(u);
    sentenceCount += ss.length;
    if (!text.includes(u))
      missing.push({ unit: u, sentences: ss.filter((s) => !text.includes(s)) });
  }
  const count = (list) => Object.fromEntries(list.map((f) => [f, text.split(f).length - 1]));
  const leaked = hiddenSentences(md).filter((s) => text.includes(s));
  return {
    units: units.length,
    sentences: sentenceCount,
    missing,
    forbidden: count(FORBIDDEN),
    oldSections: count(OLD_SECTIONS),
    leaked,
  };
}

/** External links (http/https, not omnikom.io) found as <a href> values in HTML. */
export function externalLinks(html) {
  return [...html.matchAll(/<a\s[^>]*?\bhref="(https?:\/\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((h) => !/^https?:\/\/(www\.)?omnikom\.io(\/|$)/.test(h));
}

/** Links whose text names a venture (brief item 4: venture names are plain text, no link is approved). */
export function ventureLinks(html) {
  return [...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
    .map((m) => htmlText(m[1]))
    .filter((t) =>
      VENTURES.some((v) => new RegExp("\\b" + v.replace(/ /g, "\\s+") + "\\b").test(t)),
    );
}
