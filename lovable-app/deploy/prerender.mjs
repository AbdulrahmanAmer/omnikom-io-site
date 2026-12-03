// Save the Lovable app's own server-rendered HTML (from a local wrangler dev on BASE) as static Pages files.
// usage: node prerender-lovable.mjs <base> <publicDir> <outDir>
import { cpSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
const [base, pub, out] = process.argv.slice(2);
rmSync(out, { recursive: true, force: true });
cpSync(pub, out, { recursive: true });
const pages = {
  "/": "index.html",
  "/solutions": "solutions.html",
  "/solutions/cold-calling": "solutions/cold-calling.html",
  "/solutions/isa-lead-conversion": "solutions/isa-lead-conversion.html",
  "/solutions/real-estate-marketing": "solutions/real-estate-marketing.html",
  "/solutions/transaction-coordination": "solutions/transaction-coordination.html",
  "/production-teams": "production-teams.html",
  "/who-we-help/real-estate-teams": "who-we-help/real-estate-teams.html",
  "/who-we-help/brokerages": "who-we-help/brokerages.html",
  "/who-we-help/wholesalers": "who-we-help/wholesalers.html",
  "/who-we-help/investors": "who-we-help/investors.html",
  "/how-it-works": "how-it-works.html",
  "/pricing": "pricing.html",
  "/about": "about.html",
  "/faq": "faq.html",
  "/get-started": "get-started.html",
  "/privacy": "privacy.html",
  "/terms": "terms.html",
  "/cookies": "cookies.html",
  "/founder": "founder.html",
  "/insights": "insights.html",
  "/insights/real-estate-cold-calling-team": "insights/real-estate-cold-calling-team.html",
  "/insights/isa-vs-cold-caller": "insights/isa-vs-cold-caller.html",
  "/insights/real-estate-transaction-coordinator":
    "insights/real-estate-transaction-coordinator.html",
  "/insights/real-estate-team-marketing-support":
    "insights/real-estate-team-marketing-support.html",
  "/__omnikom-not-found__": "404.html",
};
const interests = [
  "cold-calling",
  "isa-follow-up",
  "isa",
  "marketing",
  "transaction-support",
  "transaction",
  "production-team",
  "not-sure",
];
for (const v of interests)
  pages["/get-started?interest=" + v] = "__variants/get-started/" + v + ".html";
const log = [];
for (const [p, f] of Object.entries(pages)) {
  const r = await fetch(base + p, { signal: AbortSignal.timeout(60000) });
  const html = await r.text();
  const want = f === "404.html" ? 404 : 200;
  if (r.status !== want) throw new Error(p + " status " + r.status);
  if (html.includes("127.0.0.1") || html.includes("localhost"))
    throw new Error(p + " has a local URL");
  mkdirSync((out + "/" + f).replace(/\/[^/]+$/, ""), { recursive: true });
  writeFileSync(out + "/" + f, html);
  log.push(r.status + " " + p + " -> " + f + " " + html.length);
}
mkdirSync(out + "/../functions/api/public", { recursive: true });
console.log(log.join("\n"));
