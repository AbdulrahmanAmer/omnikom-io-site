// Splits an Advisor reply into paragraphs of text and same-site links. Pure, no React.

/** One piece of a reply: plain text, or a link to a page on this site. */
export type ReplyPiece =
  { kind: "text"; text: string } | { kind: "link"; text: string; to: string };

const LINK = /\[([^\]\n]{1,80})\]\((\/[^\s()]*)\)/g;

/** Only same-site paths: they start with one "/" and are not "//host" or "/\\host". */
function isSitePath(path: string) {
  return path.startsWith("/") && !path.startsWith("//") && !path.includes("\\");
}

/** Splits a reply into paragraphs (blank-line separated) of text and same-site links. Nothing else is read as markup. */
export function parseReply(text: string): ReplyPiece[][] {
  return text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const pieces: ReplyPiece[] = [];
      let last = 0;
      for (const match of block.matchAll(LINK)) {
        const [whole, label = "", path = ""] = match;
        const at = match.index ?? 0;
        if (!isSitePath(path)) continue;
        if (at > last) pieces.push({ kind: "text", text: block.slice(last, at) });
        pieces.push({ kind: "link", text: label, to: path });
        last = at + whole.length;
      }
      if (last < block.length) pieces.push({ kind: "text", text: block.slice(last) });
      return pieces;
    });
}
