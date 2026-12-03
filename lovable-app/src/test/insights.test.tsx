import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { PAGES, pageGraph } from "@/lib/site-seo";
import handoff from "./fixtures/handoff-copy.json";

// OMNIKOM-IO-PHRASES brief I: /insights and its four guides carry the handoff copy word for word (JSON from
// deploy/handoff-copy.mjs), each guide ends with its related links and its one call to action, the hub links the four
// guides, every page shows Home > Insights > page as a visible breadcrumb and as BreadcrumbList, the guides carry an
// Article node, the footer links /insights, and each of the four service pages links its guide.
const HUB = {
  path: "/insights",
  title: "Real Estate Prospecting & Production Guides | Omnikom",
  description:
    "Practical guides to real estate cold calling, ISA follow-up, transaction coordination and marketing support for growing real estate teams.",
  h1: "Better Real Estate Operations Start With Better Decisions.",
  guides: [
    [
      "How to Build a Dedicated Real Estate Cold Calling Team",
      "/insights/real-estate-cold-calling-team",
    ],
    ["ISA vs. Cold Caller: Which Does Your Team Need?", "/insights/isa-vs-cold-caller"],
    [
      "What Does a Real Estate Transaction Coordinator Do?",
      "/insights/real-estate-transaction-coordinator",
    ],
    [
      "What Should a Real Estate Marketing Specialist Handle?",
      "/insights/real-estate-team-marketing-support",
    ],
  ],
};
const ARTICLES = [
  {
    path: "/insights/real-estate-cold-calling-team",
    title: "How to Build a Real Estate Cold Calling Team | Omnikom",
    description:
      "Learn the roles, data, training, legal safeguards, CRM handoffs and measures needed to operate a real estate seller cold calling team.",
    h1: "How to Build a Real Estate Cold Calling Team That Your Agents Can Actually Use",
    related: [
      ["Cold Calling & Seller Prospecting", "/solutions/cold-calling"],
      ["ISA & Lead Conversion", "/solutions/isa-lead-conversion"],
    ],
    cta: ["Explore a Dedicated Calling Team", "/solutions/cold-calling"],
    service: "/solutions/cold-calling",
  },
  {
    path: "/insights/isa-vs-cold-caller",
    title: "Real Estate ISA vs Cold Caller: Roles & Differences | Omnikom",
    description:
      "Understand how real estate cold callers and ISAs differ, where responsibilities overlap and how to decide which role your team needs first.",
    h1: "Real Estate ISA vs. Cold Caller: Which One Does Your Team Actually Need?",
    related: [
      ["ISA & Lead Conversion", "/solutions/isa-lead-conversion"],
      ["Cold Calling", "/solutions/cold-calling"],
    ],
    cta: ["Find the Right Starting Role", "/get-started"],
    service: "/solutions/isa-lead-conversion",
  },
  {
    path: "/insights/real-estate-transaction-coordinator",
    title: "What Does a Real Estate Transaction Coordinator Do? | Omnikom",
    description:
      "Learn the administrative work a transaction coordinator can support, where licensed responsibilities remain and when teams may benefit from TC help.",
    h1: "What Does a Real Estate Transaction Coordinator Do?",
    related: [
      ["Transaction Coordination", "/solutions/transaction-coordination"],
      ["Production Teams", "/production-teams"],
    ],
    cta: ["Discuss Transaction Support", "/get-started?interest=transaction"],
    service: "/solutions/transaction-coordination",
  },
  {
    path: "/insights/real-estate-team-marketing-support",
    title: "Real Estate Marketing Support: What to Delegate | Omnikom",
    description:
      "Discover which listing, social, email and campaign tasks a real estate marketing specialist can support and which decisions remain with the agent or broker.",
    h1: "What Should a Real Estate Marketing Specialist Handle for a Producing Team?",
    related: [
      ["Real Estate Marketing", "/solutions/real-estate-marketing"],
      ["ISA & Lead Conversion", "/solutions/isa-lead-conversion"],
    ],
    cta: ["Explore Marketing Support", "/get-started?interest=marketing"],
    service: "/solutions/real-estate-marketing",
  },
];
const ALL = [HUB.path, ...ARTICLES.map((a) => a.path)];
const ROUTE_FILES: Record<string, string> = {
  "/insights": "insights",
  "/insights/real-estate-cold-calling-team": "insights_/real-estate-cold-calling-team",
  "/insights/isa-vs-cold-caller": "insights_/isa-vs-cold-caller",
  "/insights/real-estate-transaction-coordinator": "insights_/real-estate-transaction-coordinator",
  "/insights/real-estate-team-marketing-support": "insights_/real-estate-team-marketing-support",
};
const SERVICE_ROUTES: Record<string, string> = {
  "/solutions/cold-calling": "solutions_/cold-calling",
  "/solutions/isa-lead-conversion": "solutions_/isa-lead-conversion",
  "/solutions/real-estate-marketing": "solutions_/real-estate-marketing",
  "/solutions/transaction-coordination": "solutions_/transaction-coordination",
};
const routes = import.meta.glob("../routes/**/*.tsx");
const fixture = (p: string) => handoff.pages.find((x) => x.path === p);
const norm = (x: string) =>
  x
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, "");
const read = (p: string) => readFileSync(path.resolve(__dirname, "../..", p), "utf8");

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

type Comp = { options: { component?: unknown; validateSearch?: unknown } };
async function renderPath(p: string, file: string) {
  const load = routes["../routes/" + file + ".tsx"];
  expect(load, "route file src/routes/" + file + ".tsx").toBeDefined();
  const route = ((await load!()) as { Route: Comp }).Route;
  document.body.innerHTML = "";
  const root = createRootRoute({ component: Outlet });
  const child = createRoute({
    getParentRoute: () => root,
    path: p,
    validateSearch: route.options.validateSearch as never,
    component: route.options.component as never,
  });
  const router = createRouter({
    routeTree: root.addChildren([child as never]),
    history: createMemoryHistory({ initialEntries: [p] }),
  } as never) as unknown as { load(): Promise<void> };
  await router.load();
  return render(<RouterProvider router={router as never} />);
}

function inOrder(text: string, blocks: string[]) {
  let at = 0;
  for (const [i, block] of blocks.entries()) {
    const found = text.indexOf(norm(block), at);
    expect(found, "block " + (i + 1) + " (in order): " + block).toBeGreaterThanOrEqual(0);
    at = found + norm(block).length;
  }
}
const hrefs = (el: ParentNode, sel: string) =>
  [...el.querySelectorAll<HTMLAnchorElement>(sel)].map((a) => [
    a.textContent!.trim(),
    a.getAttribute("href"),
  ]);

describe("insights copy", () => {
  it("has the hub and the four guides in the handoff JSON", () => {
    for (const p of ALL) expect(fixture(p), p).toBeDefined();
  });

  it("shows every block of each page in order and no editor label", async () => {
    for (const p of ALL) {
      const { container } = await renderPath(p, ROUTE_FILES[p]!);
      const main = container.querySelector("main")!;
      inOrder(norm(main.textContent ?? ""), fixture(p)?.blocks ?? ["(no fixture for " + p + ")"]);
      for (const bad of [
        "Article links",
        "Related:",
        "CTA:",
        "SEO title",
        "Meta description",
        "GOOGLE",
        "Use internally linked",
      ])
        expect(main.textContent, p + " shows " + bad).not.toContain(bad);
    }
  });

  it("links the four guides from the hub, in order, by their link labels", async () => {
    const { container } = await renderPath(HUB.path, ROUTE_FILES[HUB.path]!);
    const main = container.querySelector("main")!;
    expect(hrefs(main, 'a[href^="/insights/"]')).toEqual(HUB.guides);
    expect(main.querySelector("h1")!.textContent).toBe(HUB.h1);
  });

  it("ends each guide with its Related links and its one call to action", async () => {
    for (const a of ARTICLES) {
      const { container } = await renderPath(a.path, ROUTE_FILES[a.path]!);
      const main = container.querySelector("main")!;
      expect(main.querySelector("h1")!.textContent, a.path).toBe(a.h1);
      const related = main.querySelector('nav[aria-label="Related"]');
      expect(related, a.path).not.toBeNull();
      expect(related!.textContent).toMatch(/^Related/);
      expect(hrefs(related!, "a"), a.path).toEqual(a.related);
      const cta = [...main.querySelectorAll<HTMLAnchorElement>(".svc-actions a")];
      expect(
        cta.map((x) => [x.textContent!.trim(), x.getAttribute("href")]),
        a.path,
      ).toEqual([a.cta]);
      expect(main.innerHTML, a.path).not.toContain("cal.com");
    }
  });

  it("shows the breadcrumb Home > Insights > page (the hub: Home > Insights)", async () => {
    for (const p of ALL) {
      const { container } = await renderPath(p, ROUTE_FILES[p]!);
      const items = [...container.querySelectorAll('nav[aria-label="Breadcrumb"] li')].map((l) =>
        l.textContent!.trim(),
      );
      const a = ARTICLES.find((x) => x.path === p);
      expect(items, p).toEqual(a ? ["Home", "Insights", a.h1] : ["Home", "Insights"]);
    }
  });

  it("links Insights once from the footer's Explore column", async () => {
    const { container } = await renderPath(HUB.path, ROUTE_FILES[HUB.path]!);
    const explore = container.querySelector('footer nav[aria-label="Explore"]');
    expect(hrefs(explore!, 'a[href="/insights"]')).toEqual([["Insights", "/insights"]]);
    expect(container.querySelectorAll('header a[href="/insights"]')).toHaveLength(0);
  });

  it("links each service page to its guide, labelled with the guide's H1", async () => {
    for (const a of ARTICLES) {
      const { container } = await renderPath(a.service, SERVICE_ROUTES[a.service]!);
      const main = container.querySelector("main")!;
      expect(hrefs(main, 'a[href="' + a.path + '"]'), a.service).toEqual([[a.h1, a.path]]);
    }
  });
});

describe("insights head", () => {
  it("gives each page the md SEO title and meta description", () => {
    for (const x of [HUB, ...ARTICLES]) {
      expect(PAGES[x.path]?.title, x.path).toBe(x.title);
      expect(PAGES[x.path]?.description, x.path).toBe(x.description);
      expect(fixture(x.path)?.seoTitle, x.path).toBe(x.title);
      expect(fixture(x.path)?.metaDescription, x.path).toBe(x.description);
    }
  });

  it("gives the guides Article and BreadcrumbList, the hub BreadcrumbList only", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const p of ALL) {
      const graph = PAGES[p] ? pageGraph(p) : [];
      const types = graph.map((n) => n["@type"]);
      const a = ARTICLES.find((x) => x.path === p);
      expect(types.includes("Article"), p).toBe(!!a);
      const crumbs = graph.find((n) => n["@type"] === "BreadcrumbList") as
        { itemListElement: { position: number; name: string; item: string }[] } | undefined;
      expect(crumbs, p).toBeDefined();
      const want = [
        ["Home", "https://omnikom.io/"],
        ["Insights", "https://omnikom.io/insights"],
        ...(a ? [[a.h1, "https://omnikom.io" + a.path]] : []),
      ];
      expect(
        crumbs!.itemListElement.map((i) => [i.name, i.item]),
        p,
      ).toEqual(want);
      expect(crumbs!.itemListElement.map((i) => i.position)).toEqual(want.map((_, i) => i + 1));
      if (!a) continue;
      const art = graph.find((n) => n["@type"] === "Article") as Record<string, unknown>;
      expect(art["headline"]).toBe(a.h1);
      expect(art["description"]).toBe(a.description);
      expect(art["url"]).toBe("https://omnikom.io" + a.path);
      for (const k of ["author", "publisher"]) {
        const o = art[k] as Record<string, string>;
        expect(o["@type"], k).toBe("Organization");
        expect(o["name"], k).toBe("Omnikom");
      }
      const d = art["datePublished"] as string;
      expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(d <= today).toBe(true);
      expect(art["dateModified"]).toBe(d);
    }
  });
});

describe("insights in the crawl and AI files", () => {
  it("lists the five pages in sitemap.xml, 25 locs in all", () => {
    const locs = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(25);
    for (const p of ALL) expect(locs).toContain("https://omnikom.io" + p);
  });

  it("gives llms.txt one line per page with its meta description", () => {
    const llms = read("public/llms.txt");
    const lines = llms.split("\n");
    for (const x of [HUB, ...ARTICLES]) {
      const line = lines.filter((l) => l.includes("](https://omnikom.io" + x.path + ")"));
      expect(line, x.path).toHaveLength(1);
      expect(line[0]).toMatch(/^- \[[^\]]+\]\(https:\/\/omnikom\.io\/[^)]+\): /);
      expect(line[0]!.endsWith("): " + x.description), x.path).toBe(true);
    }
  });

  it("gives llms-full.txt an Insights part with each guide's H1 and description", () => {
    const full = read("public/llms-full.txt");
    expect(full).toContain("\n\n## Insights (https://omnikom.io/insights)\n\n");
    for (const a of ARTICLES)
      expect(full).toContain(
        "### " + a.h1 + " (https://omnikom.io" + a.path + ")\n\n" + a.description + "\n",
      );
    expect(full.match(/[^\n]\n#{2,3} /g) ?? []).toEqual([]);
  });
  it("keeps the service page's guide link in the centred column (no margin shorthand undoing margin-inline: auto)", () => {
    const css = read("src/styles.css");
    const block = css.match(/\n\.svc-guide \{([^}]*)\}/)?.[1];
    expect(block).toBeDefined();
    expect(block).not.toMatch(/(^|[\s;])margin\s*:/);
  });
});
