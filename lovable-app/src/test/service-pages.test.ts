import { readFileSync } from "node:fs";
import path from "node:path";
import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { ServicePage } from "@/components/service-page";
import { BOOKING_URL } from "@/lib/booking";
import { SiteHeader } from "@/components/site-shell";
import { PAGES, pageGraph, pageHead } from "@/lib/site-seo";
import { servicePages } from "@/lib/service-pages";
import { Route as solutionsRoute } from "@/routes/solutions";
import { routeTree } from "@/routeTree.gen";
import handoff from "./fixtures/handoff-copy.json";

// The copy itself is src/test/fixtures/handoff-copy.json (extracted from the handoff md by deploy/handoff-copy.mjs, editor notes
// out). Here: the H1, three lines and the CTA of each page, as a second, hand-typed check.
const spec = {
  "/solutions/cold-calling": {
    h1: "More Seller Conversations. Less Calling to Manage.",
    lines: [
      "Your Closers Shouldn't Have to Run the Calling Floor.",
      "Five Callers Should Work Like One Department.",
      "Do you provide the list and dialer?",
    ],
    cta: ["Hire a Caller", "/get-started?interest=cold-calling"],
  },
  "/solutions/isa-lead-conversion": {
    h1: "Good Leads Deserve Better Follow-Up.",
    lines: [
      "Why follow-up becomes a bottleneck",
      "Database reactivation",
      "Is a full-time ISA required?",
    ],
    cta: ["Build My ISA Support", "/get-started?interest=isa"],
  },
  "/solutions/real-estate-marketing": {
    h1: "Show Up Consistently. Stay Focused on Producing.",
    lines: [
      "Your brand matters. So does consistency.",
      "Listing launch materials",
      "Who owns the content?",
    ],
    cta: ["Get Marketing Support", "/get-started?interest=marketing"],
  },
  "/solutions/transaction-coordination": {
    h1: "From Contract to Close, Keep the Details Moving.",
    lines: [
      "Milestone and deadline tracking",
      "Important boundaries",
      "Can your coordinator draft contracts?",
    ],
    cta: ["Request Transaction Support", "/get-started?interest=transaction"],
  },
} as const;
const paths = Object.keys(spec) as (keyof typeof spec)[];

const src = (p: string) => readFileSync(path.resolve(__dirname, "..", "..", p), "utf8");
async function withRouter(node: ReactNode) {
  const root = createRootRoute({ component: () => createElement("div", null, node) });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(createElement(RouterProvider, { router }));
}

const related = {
  "/solutions/cold-calling": ["/pricing", "/solutions/isa-lead-conversion"],
  "/solutions/isa-lead-conversion": ["/solutions/cold-calling", "/how-it-works"],
  "/solutions/real-estate-marketing": ["/solutions/isa-lead-conversion"],
  "/solutions/transaction-coordination": ["/pricing"],
} as const;

const newPaths = [
  "/production-teams",
  "/who-we-help/real-estate-teams",
  "/who-we-help/brokerages",
  "/who-we-help/wholesalers",
  "/who-we-help/investors",
] as const;
const newH1: Record<(typeof newPaths)[number], string> = {
  "/production-teams": "One Team Behind the Work That Drives Your Business.",
  "/who-we-help/real-estate-teams": "Your Agents Should Be With Clients. Not Chasing Every Task.",
  "/who-we-help/brokerages": "Give More Agents a Stronger Operation Behind Them.",
  "/who-we-help/wholesalers": "Spend More Time Evaluating Deals. Less Time Managing Outreach.",
  "/who-we-help/investors": "Keep Your Acquisitions Team Focused on the Right Conversations.",
};
// The home page and /solutions are in the same JSON since P2a part 2 (their own test is home-solutions-copy.test.tsx);
// /how-it-works, /pricing and /about since P2b part 1 (p2b-pages.test.tsx), /faq and /get-started since P2b part 2
// (p2b2-pages.test.tsx), /founder since M388 (founder-page.test.tsx), /insights and its guides since brief I (insights.test.tsx).
const OTHER_TESTS = [
  "/",
  "/solutions",
  "/how-it-works",
  "/pricing",
  "/about",
  "/faq",
  "/get-started",
  "/founder",
  "/insights",
  "/insights/real-estate-cold-calling-team",
  "/insights/isa-vs-cold-caller",
  "/insights/real-estate-transaction-coordinator",
  "/insights/real-estate-team-marketing-support",
];
const fixture = handoff.pages.filter((p) => !OTHER_TESTS.includes(p.path));
// Normalisation, the same on both sides: typographic quotes become straight quotes and every run of whitespace is removed
// (the page puts a heading and its text in separate elements, so a space between them is layout, not copy).
const norm = (x: string) =>
  x
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, "");

describe("service pages (OMNIKOM-IO-P1)", () => {
  it("has exactly the nine pages (four services, production teams, four who-we-help) in the handoff JSON", () => {
    expect(fixture.map((f) => f.path)).toEqual([...paths, ...newPaths]);
  });

  it("shows every block of the handoff copy, in order, and no editor note or cut sentence", async () => {
    for (const f of fixture) {
      const page = servicePages.find((x) => x.path === f.path)!;
      document.body.innerHTML = "";
      await withRouter(createElement(ServicePage, { page }));
      const text = norm(document.body.textContent!);
      let at = 0;
      for (const [i, block] of f.blocks.entries()) {
        const found = text.indexOf(norm(block), at);
        expect(
          found,
          f.path + " block " + (i + 1) + " (in order): " + block,
        ).toBeGreaterThanOrEqual(0);
        at = found + norm(block).length;
      }
      for (const note of ["[VERIFY", "[OPTIONAL", "[APPROVED", "[LEGAL"])
        expect(text.includes(norm(note)), f.path + " shows " + note).toBe(false);
      for (const gone of [
        "VERIFY BEFORE PUBLICATION",
        "ONLY IF CONTRACTUALLY TRUE",
        "Up to 10,000 records per caller per month",
        "universal 2+ years experience",
        // head ruling 2026-12-03 (md 1896): instructions to the writer, not copy
        "Keep those categories distinct.",
        "do not imply 24/7 response",
      ])
        expect(text.includes(norm(gone)), f.path + " must not show: " + gone).toBe(false);
    }
  });

  it("keeps a hyphenated word in a heading whole (nowrap), text unchanged", async () => {
    const page = servicePages.find((x) => x.path === "/solutions/isa-lead-conversion")!;
    document.body.innerHTML = "";
    await withRouter(createElement(ServicePage, { page }));
    const h2 = [...document.querySelectorAll("h2")].find((h) =>
      h.textContent!.startsWith("Example follow-up journey"),
    )!;
    expect(h2.textContent).toBe("Example follow-up journey");
    const nb = h2.querySelector("span.svc-nb");
    expect(nb?.textContent).toBe("follow-up");
    const h1 = document.querySelector("h1")!;
    expect(h1.querySelector("span.svc-nb")?.textContent).toBe("Follow-Up");
    expect(h1.textContent).toBe(page.h1);
  });

  it("keeps the FAQ answer 'Do not assume they are.' on cold calling (it answers the visitor)", async () => {
    document.body.innerHTML = "";
    await withRouter(
      createElement(ServicePage, { page: servicePages.find((x) => x.path === paths[0])! }),
    );
    expect(norm(document.body.textContent!)).toContain(norm("Do not assume they are."));
  });

  it("serves the JSON's title, description and canonical in head()", () => {
    for (const f of fixture) {
      const meta = pageHead(f.path).meta as Record<string, string>[];
      expect(meta.find((m) => "title" in m)?.["title"], f.path).toBe(f.seoTitle);
      expect(meta.find((m) => m["name"] === "description")?.["content"], f.path).toBe(
        f.metaDescription,
      );
      expect(pageHead(f.path).links, f.path).toEqual([
        { rel: "canonical", href: "https://omnikom.io" + f.path },
      ]);
    }
  });

  it("has no rating, review, address or local-business data in any page graph", () => {
    for (const p of Object.keys(PAGES)) {
      const json = JSON.stringify(pageGraph(p)) + JSON.stringify(pageHead(p));
      for (const bad of [
        "AggregateRating",
        "Review",
        "PostalAddress",
        '"address"',
        "LocalBusiness",
      ])
        expect(json, p + " has " + bad).not.toContain(bad);
    }
  });

  it("shows a breadcrumb that matches its JSON-LD, and the related links", async () => {
    for (const p of paths) {
      const page = servicePages.find((s) => s.path === p)!;
      document.body.innerHTML = "";
      await withRouter(createElement(ServicePage, { page }));
      const crumb = document.querySelector('nav[aria-label="Breadcrumb"]');
      expect(crumb, p).not.toBeNull();
      const links = [...crumb!.querySelectorAll("a[href]")];
      expect(links.map((a) => a.getAttribute("href"))).toEqual(["/", "/solutions"]);
      const names = [
        ...links.map((a) => a.textContent),
        crumb!.querySelector('li[aria-current="page"]')?.textContent,
      ];
      const ld = pageGraph(p).find((n) => n["@type"] === "BreadcrumbList") as {
        itemListElement: { name: string; item: string }[];
      };
      expect(names, p).toEqual(ld.itemListElement.map((i) => i.name));
      // P16: the item URLs, not only the names.
      expect(
        ld.itemListElement.map((i) => i.item),
        p + " breadcrumb item URLs",
      ).toEqual(["https://omnikom.io/", "https://omnikom.io/solutions", "https://omnikom.io" + p]);
      const canon = (pageHead(p).links as { rel: string; href: string }[]).find(
        (l) => l.rel === "canonical",
      );
      expect(ld.itemListElement.at(-1)!.item, p + " last crumb = canonical").toBe(canon!.href);
      const rel = document.querySelector('nav[aria-label="Related"]');
      expect(rel, p).not.toBeNull();
      expect(
        [...rel!.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        p,
      ).toEqual(related[p]);
    }
  });

  it("has the four pages with the handoff's H1, SEO title and exact lines", async () => {
    for (const p of paths) {
      const page = servicePages.find((s) => s.path === p);
      expect(page, p).toBeDefined();
      document.body.innerHTML = "";
      await withRouter(createElement(ServicePage, { page: page! }));
      expect(document.querySelectorAll("h1")).toHaveLength(1);
      expect(document.querySelector("h1")!.textContent).toBe(spec[p].h1);
      const text = document.body.textContent!.replace(/\s+/g, " ");
      for (const line of spec[p].lines) expect(text, p + " :: " + line).toContain(line);
      const [label, to] = spec[p].cta;
      const a = [...document.querySelectorAll("a")].find((x) => x.textContent!.includes(label));
      expect(a?.getAttribute("href"), p + " cta").toBe(to);
      // The header's booking link carries the same label (brief M): look in the page body only.
      const book = [...document.querySelectorAll("a")].find(
        (x) =>
          !x.closest(".site-header") && x.textContent!.includes("Book a Growth & Strategy Call"),
      );
      if (p === "/solutions/cold-calling") expect(book?.getAttribute("href")).toBe(BOOKING_URL);
    }
  });

  it("describes each page with one Service node (handoff 26.2)", () => {
    const names = {
      "/solutions/cold-calling": "Cold Calling & Seller Prospecting",
      "/solutions/isa-lead-conversion": "ISA & Lead Conversion",
      "/solutions/real-estate-marketing": "Real Estate Marketing",
      "/solutions/transaction-coordination": "Transaction Coordination",
    } as const;
    for (const p of paths) {
      const graph = pageGraph(p);
      const svc = graph.filter((n) => n["@type"] === "Service");
      expect(svc, p).toHaveLength(1);
      expect(svc[0], p).toMatchObject({
        "@id": "https://omnikom.io" + p + "#service",
        url: "https://omnikom.io" + p,
        name: names[p],
        description: PAGES[p]?.description,
        provider: { "@id": "https://omnikom.io/#organization" },
      });
      // No price or offer: the 1,299 USD offer stays on /pricing only (M388, handoff section B).
      expect(JSON.stringify(svc[0]), p).not.toContain("Offer");
    }
  });

  it("styles section titles and the closing like home (M388 look fix)", async () => {
    for (const p of paths) {
      const page = servicePages.find((s) => s.path === p)!;
      document.body.innerHTML = "";
      await withRouter(createElement(ServicePage, { page }));
      const h2s = [...document.querySelectorAll(".svc-section h2")];
      expect(h2s.length, p).toBeGreaterThan(0);
      for (const h of h2s)
        expect(
          h.closest(".section-heading"),
          p + " h2 without .section-heading: " + h.textContent,
        ).not.toBeNull();
      expect(document.querySelectorAll(".svc-section .eyebrow").length, p + " eyebrow added").toBe(
        0,
      );
      const closing = document.querySelector(".svc-closing");
      expect(
        closing?.querySelector(".production-panel"),
        p + " closing without .production-panel",
      ).not.toBeNull();
      expect(closing?.querySelector(".production-copy h2")?.textContent, p).toBe(page.closing!.h2);
      expect(closing?.querySelectorAll("a").length, p + " closing buttons").toBe(2);
    }
  });

  it("matches a route for each page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const p of paths)
      expect(router.matchRoutes(p).at(-1)?.routeId, p).toBe(
        p.replace("/solutions/", "/solutions_/"),
      );
  });

  it("links each Solutions card to its service page", async () => {
    const Page = solutionsRoute.options.component!;
    await withRouter(createElement(Page));
    const hrefs = [...document.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const p of paths) expect(hrefs, p).toContain(p);
  });

  it("lists the nine in the sitemap and the prerender map, keeping the old eleven", () => {
    const sitemap = src("public/sitemap.xml");
    const pre = src("deploy/prerender.mjs");
    for (const p of [...paths, ...newPaths]) {
      expect(sitemap).toContain("<loc>https://omnikom.io" + p + "</loc>");
      expect(pre).toContain('"' + p + '": "' + p.slice(1) + '.html"');
    }
    // 25 since brief I added /insights and its four guides
    expect((sitemap.match(/<loc>/g) ?? []).length).toBe(25);
    const llms = src("public/llms.txt");
    for (const p of newPaths) expect(llms, p).toContain("](https://omnikom.io" + p + ")");
  });
});

describe("production-teams and who-we-help pages (OMNIKOM-IO-P2A)", () => {
  it("renders each page's md H1 once, with the md SEO title and meta description in head()", async () => {
    for (const p of newPaths) {
      const page = servicePages.find((s) => s.path === p);
      expect(page, p).toBeDefined();
      document.body.innerHTML = "";
      await withRouter(createElement(ServicePage, { page: page! }));
      expect(document.querySelectorAll("h1"), p).toHaveLength(1);
      expect(document.querySelector("h1")!.textContent, p).toBe(newH1[p]);
      const f = fixture.find((x) => x.path === p)!;
      expect(f.blocks, p).toContain(newH1[p]);
      const meta = pageHead(p).meta as Record<string, string>[];
      expect(meta.find((m) => "title" in m)?.["title"], p).toBe(f.seoTitle);
      expect(meta.find((m) => m["name"] === "description")?.["content"], p).toBe(f.metaDescription);
    }
  });

  it("has an eyebrow on /production-teams only", async () => {
    for (const p of newPaths) {
      document.body.innerHTML = "";
      await withRouter(
        createElement(ServicePage, { page: servicePages.find((s) => s.path === p)! }),
      );
      const eyebrow = document.querySelector(".page-hero .eyebrow")?.textContent ?? null;
      expect(eyebrow, p).toBe(p === "/production-teams" ? "THE OMNIKOM PRODUCTION TEAM" : null);
    }
  });

  it("gives every BreadcrumbList a last item equal to the canonical, with item URLs the site serves (head Q8)", () => {
    const served = new Set(
      [...src("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
    );
    for (const p of newPaths) {
      const ld = pageGraph(p).find((n) => n["@type"] === "BreadcrumbList") as {
        itemListElement: { position: number; name: string; item: string }[];
      };
      expect(ld, p).toBeDefined();
      const canon = "https://omnikom.io" + p;
      expect(ld.itemListElement.at(-1)!.item, p).toBe(canon);
      expect(
        ld.itemListElement.map((i) => i.position),
        p,
      ).toEqual([1, 2]);
      expect(ld.itemListElement[0]!.name, p).toBe("Home");
      for (const i of ld.itemListElement) expect(served.has(i.item), p + " " + i.item).toBe(true);
    }
  });

  it("shows the visible breadcrumb: Who We Help as plain text, no link, no hub URL", async () => {
    for (const p of newPaths) {
      document.body.innerHTML = "";
      await withRouter(
        createElement(ServicePage, { page: servicePages.find((s) => s.path === p)! }),
      );
      const crumb = document.querySelector('nav[aria-label="Breadcrumb"]')!;
      const hrefs = [...crumb.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
      expect(hrefs, p).toEqual(["/"]);
      const items = [...crumb.querySelectorAll("li")].map((li) => li.textContent);
      if (p.startsWith("/who-we-help/")) {
        expect(items.slice(0, 2), p).toEqual(["Home", "Who We Help"]);
        expect(items, p).toHaveLength(3);
      } else expect(items, p).toHaveLength(2);
      expect(crumb.querySelector('li[aria-current="page"]')?.textContent, p).toBe(items.at(-1));
    }
  });

  it("links the ten pages from the header, in the desktop and the mobile menu, and never /results", async () => {
    document.body.innerHTML = "";
    await withRouter(createElement(SiteHeader));
    const want = [
      "/solutions",
      "/solutions/cold-calling",
      "/solutions/isa-lead-conversion",
      "/solutions/real-estate-marketing",
      "/solutions/transaction-coordination",
      ...newPaths,
    ];
    for (const sel of ["nav.desktop-nav", "details.mobile-nav"]) {
      const hrefs = [...document.querySelectorAll(sel + " a[href]")].map((a) =>
        a.getAttribute("href"),
      );
      for (const p of want) expect(hrefs, sel + " " + p).toContain(p);
      for (const p of ["/how-it-works", "/pricing", "/about"])
        expect(hrefs, sel + " " + p).toContain(p);
      // FAQ left the header (brief M); it stays in the footer.
      expect(hrefs, sel + " /faq").not.toContain("/faq");
      expect(
        hrefs.some((h) => /results/.test(h ?? "")),
        sel + " has a /results link",
      ).toBe(false);
    }
    const labels = [...document.querySelectorAll("nav.desktop-nav button")].map((b) =>
      b.textContent?.trim(),
    );
    expect(labels).toEqual(["Solutions", "Who We Help"]);
  });

  it("points no CTA of the five pages to /results or to a Cal.com URL other than BOOKING_URL", async () => {
    for (const p of newPaths) {
      document.body.innerHTML = "";
      await withRouter(
        createElement(ServicePage, { page: servicePages.find((s) => s.path === p)! }),
      );
      for (const a of document.querySelectorAll("main a[href]")) {
        const h = a.getAttribute("href")!;
        expect(h, p + " " + a.textContent).not.toMatch(/\/results/);
        if (/cal\.com/.test(h)) expect(h, p).toBe(BOOKING_URL);
      }
    }
    expect(BOOKING_URL).toMatch(/cal\.com/);
  });

  it("matches a route for each of the five pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const p of newPaths) expect(router.matchRoutes(p).at(-1)?.routeId, p).toBe(p);
  });
});
