// usage: node deploy/check-founder-copy.mjs <founder.html> [--copy <copy.md>]
// M337 (2026-11-28), copy swapped to the handoff md's founder copy (md 1081-1111) in M388. The built founder page must carry every line of the copy file's "CUSTOMER-FACING
// COPY" part word for word; its <title> and meta description must be the "SEO" part's, word for word; its Person JSON-LD
// description is the published paragraph that introduces Dave. None of the file's other parts may reach the page: the
// labels "DEVELOPER INSTRUCTIONS", "EDITORIAL RATIONALE", "OPTIONAL SHORT VERSION", "Approved direction" (and the rest
// in lib/founder-copy.js) occur 0 times, and no sentence of those parts occurs. The old page's sections occur 0 times.
// The venture names are plain text: the page has no outbound link and no link whose text names a venture.
// Default copy: src/test/fixtures/founder-copy.md (the handoff md's founder copy, md 1081-1111).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkCopy, copyMeta, externalLinks, htmlText, ventureLinks } from "./lib/founder-copy.js";

const args = process.argv.slice(2);
const copyAt = args.includes("--copy")
  ? args[args.indexOf("--copy") + 1]
  : fileURLToPath(new URL("../src/test/fixtures/founder-copy.md", import.meta.url));
const htmlAt = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--copy");
if (!htmlAt || !copyAt) {
  console.error("usage: node deploy/check-founder-copy.mjs <founder.html> [--copy <copy.md>]");
  process.exit(2);
}
const md = readFileSync(copyAt, "utf8");
const html = readFileSync(htmlAt, "utf8");
const text = htmlText(html);
const r = checkCopy(md, text);
const meta = copyMeta(md);
const failures = [];

console.log("copy: " + copyAt);
console.log("html: " + htmlAt);
console.log("lines of the customer-facing copy: " + r.units + " (" + r.sentences + " sentences)");
console.log("lines missing from the page: " + r.missing.length);
for (const m of r.missing) {
  console.log("  MISSING: " + m.unit.slice(0, 110) + (m.unit.length > 110 ? "..." : ""));
  for (const s of m.sentences.slice(0, 3)) console.log("    sentence: " + s.slice(0, 110));
}
if (r.missing.length) failures.push("lines missing");
for (const [k, n] of Object.entries(r.forbidden)) {
  console.log('"' + k + '" occurs ' + n + " times");
  if (n !== 0) failures.push(k);
}
const old = Object.entries(r.oldSections).filter(([, n]) => n !== 0);
console.log("old sections still on the page: " + old.length);
for (const [k, n] of old) console.log("  OLD: " + k + " (" + n + ")");
if (old.length) failures.push("old sections");
console.log("sentences of the non-public parts on the page: " + r.leaked.length);
for (const s of r.leaked) console.log("  LEAKED: " + s.slice(0, 110));
if (r.leaked.length) failures.push("non-public text");

const title = htmlText((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1] ?? "");
const desc = htmlText(
  (html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i) ?? [])[1] ?? "",
);
const ld = [
  ...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
].map((m) =>
  JSON.parse(
    m[1]
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&")
      .replace(/&#x27;/g, "'"),
  ),
);
const person = ld.flatMap((d) => d["@graph"] ?? [d]).find((n) => n["@type"] === "Person");
const same = (label, got, want) => {
  const ok = got === want;
  console.log(label + ": " + (ok ? "ok" : "DIFFERENT\n  got:  " + got + "\n  want: " + want));
  if (!ok) failures.push(label);
};
same("title = SEO title", title, meta.title);
same("meta description = SEO meta description", desc, meta.description);
same(
  "Person description = the paragraph that introduces Dave",
  person?.description ?? "(no Person node)",
  meta.bio,
);
same("Person name", person?.name ?? "(none)", "Ahmed (Dave) Hany Abdelrahman");
same("Person jobTitle", person?.jobTitle ?? "(none)", "Founder & CEO");
same(
  "Person worksFor",
  person?.worksFor?.name + " " + person?.worksFor?.url,
  "Omnikom https://omnikom.io",
);
console.log(
  "Person sameAs: " + (person && "sameAs" in person ? JSON.stringify(person.sameAs) : "none"),
);

const out = [...new Set(externalLinks(html))];
console.log("outbound links: " + JSON.stringify(out));
if (out.length) failures.push("outbound links: " + out.join(" "));
const vl = ventureLinks(html);
console.log("links naming a venture: " + JSON.stringify(vl));
if (vl.length) failures.push("venture links");

console.log(
  failures.length
    ? "FOUNDER COPY CHECK: RED (" + failures.join("; ") + ")"
    : "FOUNDER COPY CHECK: GREEN",
);
process.exit(failures.length ? 1 : 0);
