// usage: node deploy/check-founder-copy.mjs <founder.html> [--copy <copy.md>]
// The built founder page must carry every line of copy sections 1-11 word for word (straight and curly quotes and dashes
// as in the file), its <title> and meta description must be section 12's, its Person JSON-LD description the short bio,
// "DO NOT PUBLISH" and "Research / verification" must occur 0 times, and its only outbound links are OmniSkipX and
// Matter of Place. Default copy: src/test/fixtures/founder-copy.md (sections 1-12 of the head's copy file, no QA part).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_EXTERNAL,
  checkCopy,
  copyMeta,
  externalLinks,
  htmlText,
} from "./lib/founder-copy.js";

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
console.log("lines of copy sections 1-11: " + r.units + " (" + r.sentences + " sentences)");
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
same("title = suggested SEO title", title, meta.title);
same("meta description = suggested meta description", desc, meta.description);
same("Person description = short bio", person?.description ?? "(no Person node)", meta.bio);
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
const extra = out.filter((h) => !ALLOWED_EXTERNAL.includes(h));
if (extra.length)
  failures.push("outbound links outside OmniSkipX and Matter of Place: " + extra.join(" "));

console.log(
  failures.length
    ? "FOUNDER COPY CHECK: RED (" + failures.join("; ") + ")"
    : "FOUNDER COPY CHECK: GREEN",
);
process.exit(failures.length ? 1 : 0);
