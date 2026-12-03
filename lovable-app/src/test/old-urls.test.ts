// head 2026-11-25 23:15: every omnikom.io URL Google has shown (deploy/old-urls-gsc.txt, 103 from Search Console) must end on a
// live page within ONE hop: either it is a live page, or deploy/_redirects sends it with a 301 straight to one.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const list = (f: string) =>
  readFileSync(f, "utf8")
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("#"));
const urls = list("deploy/old-urls-gsc.txt");
// head M314: the 60 addresses of the old sitemap, same rule.
const sitemap = list("deploy/old-urls-sitemap.txt");
const live = new Set(
  readdirSync("src/routes")
    .filter((f) => f.endsWith(".tsx") && !f.startsWith("__"))
    .map((f) => (f === "index.tsx" ? "/" : "/" + f.replace(/\.tsx$/, ""))),
);
const rules = new Map<string, { to: string; code: string }>();
for (const line of readFileSync("deploy/_redirects", "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const [from = "", to = "", code = ""] = t.split(/\s+/);
  rules.set(from, { to, code });
}
const pathOf = (u: string) => u.replace(/^https?:\/\/[^/]+/, "").replace(/#.*$/, "") || "/";

// head M388 P1b (spec 1844): every legacy legal path (privacy, terms, cookie, policy, compliance) is a legal page or has one 301 hop to one.
// /industries/legal is a vertical (law firms), not a policy: it stays a redirect to /solutions.
const LEGAL = ["/privacy", "/terms", "/cookies"];
const legacyLegal = [
  ...new Set([...urls, ...sitemap].map((u) => pathOf(u).replace(/\/$/, ""))),
].filter((p) => /privacy|terms|cookie|policy|compliance|disclaimer/.test(p));
describe("legacy legal paths", () => {
  it("lists the legal paths of both old lists", () => {
    expect(legacyLegal.sort()).toEqual(["/compliance", "/cookies", "/privacy", "/terms"]);
  });
  it.each(legacyLegal)("%s is a legal page or one 301 to one", (p) => {
    if (LEGAL.includes(p)) {
      expect(
        rules.has(p) || rules.has(p + "/"),
        p + " is a live legal page, never redirected",
      ).toBe(false);
      return;
    }
    for (const from of [p, p + "/"]) {
      const r = rules.get(from);
      expect(r, "no rule for " + from).toBeDefined();
      expect(r!.code).toBe("301");
      expect(LEGAL, from + " does not end on a legal page").toContain(r!.to);
    }
  });
});

describe("old omnikom.io URLs Google shows end on a live page in one hop", () => {
  it("reads 103 + 60 URLs and the live pages", () => {
    expect(urls.length).toBe(103);
    expect(sitemap.length).toBe(60);
    expect(live.has("/solutions")).toBe(true);
  });
  it.each([...new Set([...urls, ...sitemap])])("%s", (u) => {
    const p = pathOf(u);
    const bare = p.length > 1 ? p.replace(/\/$/, "") : p;
    if (live.has(bare)) {
      expect(rules.has(p)).toBe(false); // a live page is never redirected away
      return;
    }
    const r = rules.get(p);
    expect(r, "no 301 rule for " + p).toBeDefined();
    expect(r!.code).toBe("301");
    expect(live.has(r!.to), r!.to + " is not a live page").toBe(true);
    expect(rules.has(r!.to), r!.to + " is itself redirected (a second hop)").toBe(false);
  });
});
