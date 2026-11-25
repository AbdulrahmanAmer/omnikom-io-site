// Every old omnikom.io URL Google has shown (deploy/old-urls-gsc.txt, 103) and every address of the old sitemap
// (deploy/old-urls-sitemap.txt, 60) must end 200 within ONE hop, on the same site.
// Usage: node deploy/check-old-urls.mjs [base]
//   no base: each URL as listed (http, www and all), against the live site;
//   a base (a preview): the path of each URL on that base. Exit 1 when any URL fails.
import { readFileSync } from "node:fs";

const base = process.argv[2]?.replace(/\/$/, "");
const list = (f) =>
  readFileSync(new URL(f, import.meta.url), "utf8")
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("#"));

async function check(listed, tries = 3) {
  const r = await once(listed);
  return r && r.startsWith("ERR") && tries > 1 ? (await new Promise((ok) => setTimeout(ok, 1500)), check(listed, tries - 1)) : r;
}

async function once(listed) {
  const path = listed.replace(/^https?:\/\/[^/]+/, "").replace(/#.*$/, "") || "/";
  let u = base ? base + path : listed.replace(/#.*$/, "");
  let hops = 0;
  let code = 0;
  try {
    for (;;) {
      const res = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 omnikom-redirect-check" } });
      code = res.status;
      const loc = res.headers.get("location");
      await res.body?.cancel(); // free the connection (an unread body keeps it busy)
      if (code >= 300 && code < 400 && loc && hops < 3) {
        u = new URL(loc, u).href;
        hops++;
        continue;
      }
      break;
    }
  } catch (e) {
    code = "ERR " + e.name;
  }
  const home = base ? new URL(base).host : "omnikom.io";
  const ok = code === 200 && hops <= 1 && new URL(u).host === home;
  return ok ? null : `${code} after ${hops} hop(s) | ${listed} | ends ${u}`;
}

let failed = 0;
for (const [name, f] of [["Search Console", "./old-urls-gsc.txt"], ["old sitemap", "./old-urls-sitemap.txt"]]) {
  const urls = list(f);
  const bad = [];
  for (let i = 0; i < urls.length; i += 4) bad.push(...(await Promise.all(urls.slice(i, i + 4).map((u) => check(u)))).filter(Boolean));
  console.log(`${base || "omnikom.io (as listed)"}: ${urls.length} old URLs (${name}); ${bad.length} do not end 200 within one hop`);
  for (const b of bad) console.log("  " + b);
  failed += bad.length;
}
process.exit(failed ? 1 : 0);
