// usage: node deploy/check-no-client-logos.mjs <publicDir>
// Owner order 2026-12-03 (legal risk): no third-party client logo or brand name anywhere on omnikom.io.
// Exit 1 naming each file that has a logo-* or partner-* asset, a hero-trusted-logo or marquee element, or one of the old brand names.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2];
if (!root) {
  console.error("usage: node deploy/check-no-client-logos.mjs <publicDir>");
  process.exit(2);
}
const NAMES = [
  /\bCompass\b/i,
  /\beXp Realty\b/i,
  /\bCK Capital\b/i,
  /\bValley to Valley\b/i,
  /\bIntero\b/i,
  /\bSac Platinum\b/i,
  /\bElev8\b/i,
];
const FILE =
  /(^|[\\/])(logo|partner)-(compass|exp-realty|ck-capital|valley-to-valley|intero|sac-platinum|elev8)/i;
const ELEMENT = /hero-trusted-(logo|marquee|track)/;
const TEXT = /\.(html|txt|json|xml|js|mjs|css|svg|webmanifest|md|map)$/i;

const faults = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else {
      const rel = relative(root, p).replace(/\\/g, "/");
      if (FILE.test(rel)) faults.push(rel + ": client logo file");
      if (!TEXT.test(name)) continue;
      const text = readFileSync(p, "utf8");
      if (ELEMENT.test(text))
        faults.push(rel + ": logo strip element (" + text.match(ELEMENT)[0] + ")");
      for (const re of NAMES)
        if (re.test(text)) faults.push(rel + ": client brand name " + text.match(re)[0]);
    }
  }
};
walk(root);
if (faults.length) {
  console.error("check-no-client-logos: " + faults.length + " fault(s)\n" + faults.join("\n"));
  process.exit(1);
}
console.log("check-no-client-logos: OK, no client logo or brand name in " + root);
