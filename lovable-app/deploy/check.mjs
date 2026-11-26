// usage: node deploy/check.mjs shots <basesJson> <outDir>  (screenshots of every page, desktop and phone, with page errors)
import { chromium } from "file:///C:/Users/DELL/.claude/skills/dna-website/node_modules/playwright/index.mjs";
import { mkdirSync } from "node:fs";
const [mode, a1, a2] = process.argv.slice(2);
const b = await chromium.launch();
const routes = {
  home: "/",
  solutions: "/solutions",
  "how-it-works": "/how-it-works",
  pricing: "/pricing",
  about: "/about",
  faq: "/faq",
  "get-started": "/get-started",
  privacy: "/privacy",
  terms: "/terms",
  cookies: "/cookies",
  founder: "/founder",
};
async function settle(p) {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) {
    await p.evaluate((y) => scrollTo(0, y), y);
    await p.waitForTimeout(120);
  }
  await p.evaluate(() => scrollTo(0, 0));
  await p.waitForTimeout(1500);
}
if (mode === "shots") {
  const bases = JSON.parse(a1);
  const out = [];
  for (const [label, base] of Object.entries(bases)) {
    mkdirSync(a2 + "/" + label, { recursive: true });
    for (const w of [1440, 390])
      for (const [n, r] of Object.entries(routes)) {
        const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
        const errs = [];
        p.on("console", (m) => {
          if (m.type() === "error") errs.push(m.text().slice(0, 160));
        });
        p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message.slice(0, 160)));
        await p.goto(base + r, { waitUntil: "networkidle" });
        await settle(p);
        await p.screenshot({
          path: a2 + "/" + label + "/" + n + "-" + w + ".png",
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });
        out.push({ label, n, w, errs });
        await p.close();
      }
  }
  console.log(JSON.stringify(out.filter((o) => o.errs.length)), "pages:", out.length);
} else {
  // The old "form" mode checked Lovable's demo form (sends nothing). The form really sends now; it is tested end to end
  // by deploy/e2e-form.mjs (steps A1-A7, B, C), which must pass before any deploy.
  console.error(
    "usage: node deploy/check.mjs shots <basesJson> <outDir>   (the form test is deploy/e2e-form.mjs)",
  );
  process.exitCode = 2;
}
await b.close();
