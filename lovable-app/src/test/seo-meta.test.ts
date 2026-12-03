import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { companyFaqGroups } from "@/lib/site-faqs";
import handoff from "./fixtures/handoff-copy.json";

// Every route file except __root, loaded as a module so a new route without SEO data fails here.
const modules = import.meta.glob("../routes/**/*.tsx", { eager: true }) as Record<
  string,
  { Route?: { options: { head?: () => HeadResult } } }
>;

interface HeadResult {
  meta: Record<string, unknown>[];
  links: { rel: string; href: string }[];
}

const APP = resolve(__dirname, "../..");
const read = (p: string) => readFileSync(resolve(APP, p), "utf8");

const pages = Object.entries(modules)
  .filter(([file]) => !file.endsWith("__root.tsx"))
  .map(([file, mod]) => {
    const route = mod.Route;
    if (!route?.options.head) throw new Error(file + " has no head()");
    const head = route.options.head();
    // route.id is only set once a router has registered the route, so the path comes from the file name.
    const name = file
      .replace(/^.*routes\//, "")
      .replace(/\.tsx$/, "")
      .replace("_/", "/")
      // flat dotted route files (who-we-help.brokerages) serve nested paths
      .replace(/\./g, "/");
    return { file, path: name === "index" ? "/" : "/" + name, head };
  });

const isHandoff = (path: string) =>
  path === "/" ||
  path === "/solutions" ||
  path === "/how-it-works" ||
  path === "/pricing" ||
  path === "/about" ||
  path === "/faq" ||
  path === "/get-started" ||
  path === "/founder" ||
  path === "/insights" ||
  path.startsWith("/insights/") ||
  path.startsWith("/solutions/") ||
  path === "/production-teams" ||
  path.startsWith("/who-we-help/");

const metaOf = (head: HeadResult, key: string) =>
  head.meta.find((m) => m["name"] === key || m["property"] === key) as
    Record<string, string> | undefined;
const titleOf = (head: HeadResult) =>
  (head.meta.find((m) => "title" in m)?.["title"] ?? "") as string;
const graphOf = (head: HeadResult) => {
  const scripts = head.meta.filter((m) => "script:ld+json" in m);
  expect(scripts).toHaveLength(1);
  // Same round trip the router does: it serializes this object into the script element.
  const parsed = JSON.parse(JSON.stringify(scripts[0]!["script:ld+json"])) as {
    "@context": string;
    "@graph": Record<string, unknown>[];
  };
  expect(parsed["@context"]).toBe("https://schema.org");
  return parsed["@graph"];
};
const typesOf = (head: HeadResult) => graphOf(head).map((n) => n["@type"]);

describe("page head: title, description, canonical, social tags", () => {
  it("covers all twenty-five pages", () => {
    expect(pages.map((p) => p.path).sort()).toEqual(
      [
        "/",
        "/about",
        "/founder",
        "/cookies",
        "/faq",
        "/get-started",
        "/how-it-works",
        "/pricing",
        "/privacy",
        "/production-teams",
        "/who-we-help/brokerages",
        "/who-we-help/investors",
        "/who-we-help/real-estate-teams",
        "/who-we-help/wholesalers",
        "/solutions",
        "/solutions/cold-calling",
        "/solutions/isa-lead-conversion",
        "/solutions/real-estate-marketing",
        "/solutions/transaction-coordination",
        "/terms",
        "/insights",
        "/insights/real-estate-cold-calling-team",
        "/insights/isa-vs-cold-caller",
        "/insights/real-estate-transaction-coordinator",
        "/insights/real-estate-team-marketing-support",
      ].sort(),
    );
  });

  it("has a unique title of at most 60 characters ending in the brand", () => {
    const titles = pages.map((p) => titleOf(p.head));
    for (const p of pages) {
      const t = titleOf(p.head);
      expect(t.length).toBeGreaterThan(0);
      // The handoff pages carry the owner's handoff titles word for word (M388), so they get a wider cap.
      expect(t.length).toBeLessThanOrEqual(isHandoff(p.path) ? 75 : 60);
      // Every title ends in the brand; the founder's is Dave's own SEO title ("... | Founder of Omnikom", M337).
      // The md gives two pages a title with no "| Omnikom" suffix; each names the brand inside it.
      const md = ["/how-it-works", "/about", "/faq"].includes(p.path) && t.includes("Omnikom");
      expect(md || t.endsWith("| Omnikom") || t.endsWith("| Founder of Omnikom")).toBe(true);
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("has a unique description of at most 155 characters", () => {
    const descriptions = pages.map((p) => metaOf(p.head, "description")?.["content"] ?? "");
    for (const p of pages) {
      const d = metaOf(p.head, "description")?.["content"] ?? "";
      expect(d.length).toBeGreaterThan(40);
      expect(d.length).toBeLessThanOrEqual(isHandoff(p.path) ? 170 : 155);
    }
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it("gives every handoff page the md SEO title and meta description character for character", () => {
    for (const h of handoff.pages) {
      const page = pages.find((p) => p.path === h.path);
      expect(page, h.path).toBeDefined();
      expect(titleOf(page!.head), h.path).toBe(h.seoTitle);
      expect(metaOf(page!.head, "description")?.["content"], h.path).toBe(h.metaDescription);
    }
  });

  it("has one canonical on omnikom.io, no trailing slash except the home page, equal to og:url", () => {
    const canon = new Set<string>();
    for (const p of pages) {
      const links = p.head.links.filter((l) => l.rel === "canonical");
      expect(links, p.path).toHaveLength(1);
      const href = links[0]!.href;
      expect(href).toBe(p.path === "/" ? "https://omnikom.io/" : "https://omnikom.io" + p.path);
      expect(metaOf(p.head, "og:url")?.["content"]).toBe(href);
      canon.add(href);
    }
    expect(canon.size).toBe(pages.length);
  });

  it("repeats title and description in Open Graph and Twitter tags", () => {
    for (const p of pages) {
      expect(metaOf(p.head, "og:title")?.["content"]).toBe(titleOf(p.head));
      expect(metaOf(p.head, "twitter:title")?.["content"]).toBe(titleOf(p.head));
      expect(metaOf(p.head, "og:description")?.["content"]).toBe(
        metaOf(p.head, "description")?.["content"],
      );
      expect(metaOf(p.head, "twitter:description")?.["content"]).toBe(
        metaOf(p.head, "description")?.["content"],
      );
    }
  });

  it("gives og:image only where an absolute image URL exists (home), and a matching twitter card", () => {
    for (const p of pages) {
      const image = metaOf(p.head, "og:image")?.["content"];
      if (p.path === "/") {
        expect(image).toMatch(/^https:\/\/omnikom\.io\/__l5e\/assets-v1\//);
        expect(metaOf(p.head, "twitter:card")?.["content"]).toBe("summary_large_image");
      } else {
        expect(image, p.path).toBeUndefined();
        expect(metaOf(p.head, "twitter:card")?.["content"], p.path).toBe("summary");
      }
    }
  });
});

describe("JSON-LD", () => {
  it("parses on every page with Organization (email) and WebSite", () => {
    for (const p of pages) {
      const graph = graphOf(p.head);
      const org = graph.find((n) => n["@type"] === "Organization");
      expect(org?.["email"], p.path).toBe("hello@omnikom.io");
      expect(org?.["url"]).toBe("https://omnikom.io/");
      expect(org).not.toHaveProperty("sameAs");
      expect(typesOf(p.head)).toContain("WebSite");
      const webPage = graph.find((n) => n["@type"] === "WebPage");
      expect(webPage?.["url"], p.path).toBe(p.head.links[0]!.href);
      expect(webPage?.["@id"]).toBe(p.head.links[0]!.href + "#webpage");
    }
  });

  it("has BreadcrumbList on subpages only", () => {
    for (const p of pages) {
      const has = typesOf(p.head).includes("BreadcrumbList");
      expect(has, p.path).toBe(p.path !== "/");
    }
  });

  it("has the Person node (name, title, employer, bio, portrait) on /founder only, linked as the page's main entity", () => {
    for (const p of pages)
      expect(typesOf(p.head).includes("Person"), p.path).toBe(p.path === "/founder");
    const founder = pages.find((p) => p.path === "/founder")!;
    const graph = graphOf(founder.head);
    const person = graph.find((n) => n["@type"] === "Person")!;
    const page = graph.find((n) => n["@type"] === "WebPage")!;
    expect(page["mainEntity"]).toEqual({ "@id": person["@id"] });
    expect(person["name"]).toBe("Ahmed (Dave) Hany Abdelrahman");
    expect(person["jobTitle"]).toBe("Founder & CEO");
    expect(person["worksFor"]).toMatchObject({ name: "Omnikom", url: "https://omnikom.io" });
    // M337: the published paragraph of Dave's copy that introduces him (the old short bio is gone)
    expect(String(person["description"])).toMatch(
      /^Ahmed \(Dave\) Hany Abdelrahman is an entrepreneur whose career spans international sales, technology and company building\. As founder of Omnikom, /,
    );
    expect(person["image"]).toMatch(/^https:\/\/omnikom\.io\/img\/dave-portrait-854\.jpg$/);
  });

  it("has FAQPage on /faq only, built from exactly the visible FAQs", () => {
    for (const p of pages)
      expect(typesOf(p.head).includes("FAQPage"), p.path).toBe(p.path === "/faq");
    const faq = pages.find((p) => p.path === "/faq")!;
    const node = graphOf(faq.head).find((n) => n["@type"] === "FAQPage") as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    const visible = companyFaqGroups.flatMap((g) => g.items);
    expect(node.mainEntity.map((q) => q.name)).toEqual(visible.map((f) => f.question));
    expect(node.mainEntity.map((q) => q.acceptedAnswer.text)).toEqual(visible.map((f) => f.answer));
  });

  it("has the four services on /solutions and the 1,299 USD offer on /pricing only", () => {
    const solutions = pages.find((p) => p.path === "/solutions")!;
    expect(graphOf(solutions.head).filter((n) => n["@type"] === "Service")).toHaveLength(4);
    for (const p of pages) {
      const offers = JSON.stringify(graphOf(p.head)).includes('"Offer"');
      expect(offers, p.path).toBe(p.path === "/pricing");
    }
    const pricing = pages.find((p) => p.path === "/pricing")!;
    expect(JSON.stringify(graphOf(pricing.head))).toContain('"price":1299');
  });
});

describe("crawl and AI files", () => {
  // A page marked robots noindex would stay out of the sitemap and llms.txt (none is, since the founder page went live).
  const noindex = (p: (typeof pages)[number]) =>
    String(metaOf(p.head, "robots")?.["content"] ?? "").includes("noindex");
  const canonicals = pages.filter((p) => !noindex(p)).map((p) => p.head.links[0]!.href);

  it("indexes /founder (the founder page is written): no robots noindex on any page; /founder is in sitemap.xml, llms.txt and llms-full.txt, not in the header nav", () => {
    expect(pages.filter(noindex).map((p) => p.path)).toEqual([]);
    expect(read("public/sitemap.xml")).toContain("<loc>https://omnikom.io/founder</loc>");
    expect(read("public/llms.txt")).toContain("](https://omnikom.io/founder)");
    expect(read("public/llms-full.txt")).toContain("## Founder (https://omnikom.io/founder)");
    // M388: the founder text in both files is the md's (md 1093 paragraph; md 1085 description)
    expect(read("public/llms.txt")).toContain(
      "[Meet our founder](https://omnikom.io/founder): Meet Ahmed (Dave) Hany Abdelrahman, founder of Omnikom. Building connected real estate operations through sales leadership, technology and disciplined execution.\n",
    );
    expect(read("public/llms-full.txt")).toContain(
      "## Founder (https://omnikom.io/founder)\n\nAhmed (Dave) Hany Abdelrahman is an entrepreneur whose career spans international sales, technology and company building.",
    );
    expect(read("public/llms-full.txt")).not.toContain("career bridges");
    expect(read("src/components/site-shell.tsx")).not.toMatch(/\{ label: "[^"]*", to: "\/founder"/);
  });

  it("lists every page in sitemap.xml and nothing else", () => {
    const locs = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect([...locs].sort()).toEqual([...canonicals].sort());
  });

  it("allows the search and AI crawlers and names the sitemap", () => {
    const robots = read("public/robots.txt");
    for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "OAI-SearchBot"])
      expect(robots).toMatch(new RegExp("User-agent: " + bot + "\\nAllow: /\\n"));
    expect(robots).toContain("Sitemap: https://omnikom.io/sitemap.xml");
    expect(robots).not.toMatch(/Disallow:\s*\//);
  });

  it("serves llms.txt (llmstxt.org shape) and llms-full.txt linking every page", () => {
    const llms = read("public/llms.txt");
    expect(llms.startsWith("# Omnikom\n")).toBe(true);
    expect(llms).toMatch(/\n> /);
    for (const c of canonicals) expect(llms).toContain("](" + c + ")");
    const full = read("public/llms-full.txt");
    for (const g of companyFaqGroups) for (const f of g.items) expect(full).toContain(f.question);
  });

  it("gives llms-full.txt the /faq answers word for word, each group heading and each block set apart by a blank line", () => {
    const full = read("public/llms-full.txt");
    for (const g of companyFaqGroups) {
      expect(full, g.title).toContain("### " + g.title + "\n\n");
      for (const f of g.items)
        expect(full, f.question).toContain("**" + f.question + "**\n\n" + f.answer + "\n");
    }
    // a heading follows a blank line, never the end of a paragraph
    expect(full.match(/[^\n]\n#{2,3} /g) ?? []).toEqual([]);
  });

  it("adds noindex for the preview hosts in the headers assemble.mjs appends, not for omnikom.io", () => {
    const asm = read("deploy/assemble.mjs");
    expect(asm).toContain("https://omnikom-relaunch.pages.dev/*\\n  X-Robots-Tag: noindex");
    expect(asm).toContain("https://:branch.omnikom-relaunch.pages.dev/*\\n  X-Robots-Tag: noindex");
    expect(asm).not.toMatch(/https:\/\/omnikom\.io\/\*/);
  });

  it("keeps the go-live redirects one hop, never to the home page, only to real routes", () => {
    const paths = new Set(pages.map((p) => p.path));
    const rules = read("deploy/_redirects")
      .split("\n")
      .filter((l) => l && !l.startsWith("#"))
      .map((l) => l.split(/\s+/));
    expect(rules.length).toBeGreaterThan(30);
    const sources = rules.map((r) => r[0]!);
    for (const [from, to, status] of rules) {
      expect(status).toBe("301");
      expect(to).not.toBe("/");
      expect(paths.has(to!), from + " -> " + to).toBe(true);
      expect(sources, to).not.toContain(to);
    }
    expect(new Set(sources).size).toBe(sources.length);
  });
});

describe("contact email", () => {
  it("is shown in the footer and the legal pages", () => {
    expect(read("src/components/site-shell.tsx")).toContain("mailto:hello@omnikom.io");
    expect(read("src/components/legal-page.tsx")).toContain("mailto:hello@omnikom.io");
    expect(read("src/routes/privacy.tsx")).toContain("hello@omnikom.io");
  });
});
