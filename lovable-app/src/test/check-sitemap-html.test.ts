// @vitest-environment node
// deploy/lib/built-html.js: the raw built HTML of every sitemap URL, and of the handoff pages (CLIs: deploy/check-sitemap-html.mjs, deploy/check.mjs).
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";

import {
  checkFixturePages,
  checkSitemapHtml,
  pagesMapOf,
  servedFile,
  readHead,
  sitemapPaths,
} from "../../deploy/lib/built-html.js";

const PRERENDER = [
  "const pages = {",
  '  "/": "index.html",',
  '  "/a": "a.html",',
  '  "/__omnikom-not-found__": "404.html",',
  "};",
  'const interests = ["x"];',
  "for (const v of interests)",
  '  pages["/a?interest=" + v] = "__variants/a/" + v + ".html";',
].join("\n");
const SITEMAP =
  '<?xml version="1.0"?><urlset><url><loc>https://omnikom.io/</loc></url><url><loc>https://omnikom.io/a</loc></url></urlset>';
const page = (o: { title?: string; h1?: number; canon?: string; desc?: string } = {}) =>
  "<html><head>" +
  "<title>" +
  (o.title ?? "Home &amp; more | Omnikom") +
  "</title>" +
  '<meta name="description" content="' +
  (o.desc ?? "A &quot;desc&quot;.") +
  '"/>' +
  (o.canon === ""
    ? ""
    : '<link rel="canonical" href="' + (o.canon ?? "https://omnikom.io/") + '"/>') +
  "</head><body>" +
  "<h1>Heading</h1>".repeat(o.h1 ?? 1) +
  "</body></html>";
const FIXTURE = {
  pages: [
    { path: "/a", seoTitle: "Home & more | Omnikom", metaDescription: 'A "desc".', blocks: [] },
  ],
};
const files = (over: Record<string, string> = {}) => {
  const m: Record<string, string> = {
    "index.html": page(),
    "a.html": page({ canon: "https://omnikom.io/a" }),
    ...over,
  };
  return async (_path: string, file: string) => (file in m ? (m[file] as string) : null);
};
const run = (over: Record<string, string> = {}, o: { prerender?: string; sitemap?: string } = {}) =>
  checkSitemapHtml({
    sitemapXml: o.sitemap ?? SITEMAP,
    prerenderText: o.prerender ?? PRERENDER,
    fixture: FIXTURE,
    read: files(over),
  });

describe("built html checks (head Q15)", () => {
  it("reads the map, the sitemap paths and the head of a page", () => {
    expect(pagesMapOf(PRERENDER)).toEqual({
      "/": "index.html",
      "/a": "a.html",
      "/__omnikom-not-found__": "404.html",
      "/a?interest=x": "__variants/a/x.html",
    });
    expect(sitemapPaths(SITEMAP)).toEqual(["/", "/a"]);
    expect(readHead(page({ canon: "https://omnikom.io/a" }))).toEqual({
      title: "Home & more | Omnikom",
      description: 'A "desc".',
      canonicals: ["https://omnikom.io/a"],
      h1Count: 1,
    });
  });

  it("passes a good tree", async () => {
    expect(await run()).toEqual([]);
  });

  it("fails a route dropped from the map", async () => {
    const f = await run({}, { prerender: PRERENDER.replace('  "/a": "a.html",\n', "") });
    expect(f.join("\n")).toContain("/a is in sitemap.xml but not in the prerender pages map");
  });

  it("fails a map page missing from the sitemap, but not the 404 or the interest variants", async () => {
    const f = await run(
      {},
      { sitemap: SITEMAP.replace("<url><loc>https://omnikom.io/a</loc></url>", "") },
    );
    expect(f).toEqual(["/a is in the prerender pages map (answers 200) but not in sitemap.xml"]);
  });

  it("fails a nested path that the map writes to a file Cloudflare Pages does not serve it from", async () => {
    const f = await run(
      { "a-b.html": page({ canon: "https://omnikom.io/a/b" }) },
      {
        prerender: PRERENDER.replace(
          '  "/a": "a.html",',
          '  "/a": "a.html",\n  "/a/b": "a-b.html",',
        ),
        sitemap: SITEMAP.replace(
          "</urlset>",
          "<url><loc>https://omnikom.io/a/b</loc></url></urlset>",
        ),
      },
    );
    expect(f).toEqual(["/a/b: Cloudflare Pages serves it from a/b.html, the map writes a-b.html"]);
    expect(servedFile("/")).toBe("index.html");
    expect(servedFile("/a")).toBe("a.html");
    expect(servedFile("/a/b")).toBe("a/b.html");
  });

  it("writes every page of the real prerender map where Pages serves it", () => {
    const map = pagesMapOf(readFileSync("deploy/prerender.mjs", "utf8"));
    const wrong = Object.entries(map)
      .filter(([p]) => p !== "/__omnikom-not-found__" && !p.includes("?"))
      .filter(([p, file]) => file !== servedFile(p))
      .map(([p, file]) => p + " -> " + file);
    expect(wrong).toEqual([]);
  });

  it("fails a stripped h1, a doubled h1, an empty title and a wrong or missing canonical", async () => {
    const good = { canon: "https://omnikom.io/a" };
    expect((await run({ "a.html": page({ ...good, h1: 0 }) })).join()).toContain("/a has 0 h1");
    expect((await run({ "a.html": page({ ...good, h1: 2 }) })).join()).toContain("/a has 2 h1");
    expect((await run({ "a.html": page({ ...good, title: " " }) })).join()).toContain(
      "/a has no title",
    );
    expect((await run({ "a.html": page({ canon: "https://omnikom.io/b" }) })).join()).toContain(
      "/a canonical is https://omnikom.io/b, want https://omnikom.io/a",
    );
    expect((await run({ "a.html": page({ canon: "" }) })).join()).toContain("/a has 0 canonical");
  });

  it("fails a page that is not built, and a fixture title that differs", async () => {
    expect((await run({ "a.html": "" })).join()).toContain("/a: no html");
    const f = await run({
      "a.html": page({ canon: "https://omnikom.io/a", title: "Other | Omnikom" }),
    });
    expect(f.join()).toContain(
      '/a title "Other | Omnikom" is not the handoff seoTitle "Home & more | Omnikom"',
    );
  });

  it("checks title, description and canonical of every fixture page (check.mjs)", async () => {
    const map = pagesMapOf(PRERENDER);
    const ok = await checkFixturePages({ fixture: FIXTURE, pagesMap: map, read: files() });
    expect(ok).toEqual([]);
    const bad = await checkFixturePages({
      fixture: FIXTURE,
      pagesMap: map,
      read: files({ "a.html": page({ canon: "https://omnikom.io/a", desc: "Changed." }) }),
    });
    expect(bad.join()).toContain('/a meta description "Changed."');
    const title = await checkFixturePages({
      fixture: FIXTURE,
      pagesMap: map,
      read: files({ "a.html": page({ canon: "https://omnikom.io/a", title: "Other | Omnikom" }) }),
    });
    expect(title.join()).toContain('/a title "Other | Omnikom", want "Home & more | Omnikom"');
    const canon = await checkFixturePages({
      fixture: FIXTURE,
      pagesMap: map,
      read: files({ "a.html": page({ canon: "https://omnikom.io/b" }) }),
    });
    expect(canon.join()).toContain(
      '/a canonical ["https://omnikom.io/b"], want https://omnikom.io/a',
    );
    const none = await checkFixturePages({
      fixture: FIXTURE,
      pagesMap: map,
      read: files({ "a.html": "" }),
    });
    expect(none).toEqual(["/a: no built html"]);
  });
});

describe("deploy/check-sitemap-html.mjs", () => {
  vi.setConfig({ testTimeout: 60000 });
  const dir = mkdtempSync(join(tmpdir(), "csh-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const cli = (args: string[]) =>
    spawnSync("node", ["deploy/check-sitemap-html.mjs", ...args], {
      encoding: "utf8",
      timeout: 60000,
    });
  mkdirSync(join(dir, "public"));
  writeFileSync(join(dir, "public/sitemap.xml"), SITEMAP);
  writeFileSync(join(dir, "public/index.html"), page());
  writeFileSync(join(dir, "public/a.html"), page({ canon: "https://omnikom.io/a" }));
  writeFileSync(join(dir, "map.mjs"), PRERENDER);
  writeFileSync(join(dir, "fixture.json"), JSON.stringify(FIXTURE));
  const opts = ["--prerender", join(dir, "map.mjs"), "--fixture", join(dir, "fixture.json")];

  it("exits 0 on a good scratch tree and 1, naming the fault, on a stripped h1", () => {
    const ok = cli([join(dir, "public"), ...opts]);
    expect(ok.status, ok.stdout + ok.stderr).toBe(0);
    writeFileSync(join(dir, "public/a.html"), page({ canon: "https://omnikom.io/a", h1: 0 }));
    const bad = cli([join(dir, "public"), ...opts]);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain("/a has 0 h1");
  });

  it("deploy/check.mjs <publicDir> checks the head of the handoff pages: 0 good, 1 on a changed meta description", () => {
    const check = () =>
      spawnSync("node", ["deploy/check.mjs", join(dir, "public"), ...opts], {
        encoding: "utf8",
        timeout: 60000,
      });
    writeFileSync(
      join(dir, "public/a.html"),
      page({ canon: "https://omnikom.io/a", title: "Home & more | Omnikom".replace("&", "&amp;") }),
    );
    const ok = check();
    expect(ok.status, ok.stdout + ok.stderr).toBe(0);
    writeFileSync(
      join(dir, "public/a.html"),
      page({ canon: "https://omnikom.io/a", desc: "Changed." }),
    );
    const bad = check();
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('/a meta description "Changed."');
  });

  it("deploy/check.mjs <publicDir> runs where the screenshot browser is not installed (CI)", () => {
    const copy = join(dir, "ci-copy");
    mkdirSync(join(copy, "deploy"), { recursive: true });
    cpSync("deploy/lib", join(copy, "deploy/lib"), { recursive: true });
    const src = readFileSync("deploy/check.mjs", "utf8");
    const browser = /file:\/\/\/C:\/[^"]*playwright[^"]*/;
    expect(src).toMatch(browser);
    writeFileSync(
      join(copy, "deploy/check.mjs"),
      src.replace(browser, "file:///nowhere/playwright/index.mjs"),
    );
    writeFileSync(
      join(dir, "public/a.html"),
      page({ canon: "https://omnikom.io/a", title: "Home & more | Omnikom".replace("&", "&amp;") }),
    );
    const r = spawnSync("node", [join(copy, "deploy/check.mjs"), join(dir, "public"), ...opts], {
      encoding: "utf8",
      timeout: 60000,
    });
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  it("exits 2 with no folder", () => {
    expect(cli([]).status).toBe(2);
  });
});
