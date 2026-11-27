// The founder page's copy check. The copy file (sections 1-11 are published word for word, section 12 is the page's
// title, meta description and short bio) is the one source; the page's HTML must carry every line of it. Used by
// deploy/check-founder-copy.mjs (the built founder.html) and src/test/founder-page.test.tsx (the rendered component).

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
    .replace(/^\*\*(?:Eyebrow|CTA|Secondary CTA|Primary CTA|Pull quote):\*\*\s*/, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim();

/** The section 1-11 text of the copy file, one entry per line of text (heading, paragraph, list item, quote, label). */
export function copyUnits(md) {
  const from = md.indexOf("## 1. ");
  const to = md.indexOf("## 12. ");
  if (from < 0 || to < from) throw new Error("copy file: sections 1 and 12 not found");
  const units = [];
  for (const raw of md.slice(from, to).split("\n")) {
    const line = raw.trim();
    if (!line || line === "---" || /^## \d+\. /.test(line)) continue;
    units.push(plain(line));
  }
  return units;
}

/** Section 12: the suggested SEO title, meta description and the short bio. */
export function copyMeta(md) {
  const from = md.indexOf("## 12. ");
  if (from < 0) throw new Error("copy file: section 12 not found");
  const s12 = md.slice(from);
  const pick = (re, what) => {
    const m = s12.match(re);
    if (!m) throw new Error("copy file: no " + what);
    return plain(m[1]);
  };
  return {
    title: pick(/\*\*Suggested SEO title:\*\*\s*(.+)/, "SEO title"),
    description: pick(/\*\*Suggested meta description:\*\*\s*(.+)/, "meta description"),
    bio: pick(/\n(\*\*Ahmed \(Dave\) Hany Abdelrahman\*\* is[^\n]+)/, "short bio"),
  };
}

/** Sentences of one line, for a readable report when a line is missing. */
export function sentences(unit) {
  return unit.split(/(?<=[.!?][”"]?)\s+(?=[“"A-Z0-9])/);
}

const FORBIDDEN = ["DO NOT PUBLISH", "Research / verification", "EDITORIAL / DEVELOPER QA"];
export const ALLOWED_EXTERNAL = ["https://www.omniskipx.com/", "https://matterofplace.com/"];

/**
 * Checks the page text against the copy. Returns the units found, those missing (with their sentences that are
 * missing), and the forbidden strings that occur (each must be 0).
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
  const forbidden = Object.fromEntries(FORBIDDEN.map((f) => [f, text.split(f).length - 1]));
  return { units: units.length, sentences: sentenceCount, missing, forbidden };
}

/** External links (http/https, not omnikom.io) found as <a href> values in HTML. */
export function externalLinks(html) {
  return [...html.matchAll(/<a\s[^>]*?\bhref="(https?:\/\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((h) => !/^https?:\/\/(www\.)?omnikom\.io(\/|$)/.test(h));
}
