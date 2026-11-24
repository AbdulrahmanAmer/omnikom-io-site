/** Inline text from the content JSON: HTML-escaped, then **bold** becomes <strong> and [text](https://url) becomes a link.
    Links: http(s) only (so a "javascript:" url can never render); external links carry rel="noopener" and open in the same tab. */
export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
export function inline(s: string | undefined): string {
  if (!s) return "";
  return escapeHtml(s)
    .replace(LINK, (_m, label: string, url: string) => `<a href="${url}" rel="noopener">${label}</a>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}
/** [label](https://url): the url has no spaces or parentheses (spaces are written %20). Matched on the escaped text, so "&" in a url is already "&amp;". */
const LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s()"<>]+)\)/g;
const LINK_RAW = /\[([^\]\n]+)\]\((https?:\/\/[^\s()"<>]+)\)/g;
/** Strips the markup for places that need plain text (aria-labels, <title>). */
export function plain(s: string | undefined): string {
  return (s ?? "").replace(LINK_RAW, "$1").replace(/\*\*(.+?)\*\*/g, "$1");
}
/** "01 — Tell Us What You're Looking For." -> { num: "01", text: "Tell Us What You're Looking For." } */
export function splitNumbered(s: string | undefined, index: number): { num: string; text: string } {
  const m = (s ?? "").match(/^\s*(\d{1,2})\s*[—–-]\s*(.+)$/);
  return m ? { num: m[1].padStart(2, "0"), text: m[2] } : { num: String(index + 1).padStart(2, "0"), text: s ?? "" };
}
/** A trust strip written as one line: "A · B · C" -> ["A", "B", "C"]. */
export function splitStrip(s: string | undefined): string[] {
  return (s ?? "").split(/\s+·\s+/).map((x) => x.trim()).filter(Boolean);
}
