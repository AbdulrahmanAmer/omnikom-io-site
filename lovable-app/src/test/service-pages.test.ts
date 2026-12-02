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
import { PAGES, pageGraph } from "@/lib/site-seo";
import { servicePages } from "@/lib/service-pages";
import { Route as solutionsRoute } from "@/routes/solutions";
import { routeTree } from "@/routeTree.gen";

// Exact copy of the handoff file (OMNIKOM_IO_..._HANDOFF_2026.md, sections 3-6): H1, a title SEO and three lines each.
const spec = {
  "/solutions/cold-calling": {
    h1: "More Seller Conversations. Less Calling to Manage.",
    title: "Dedicated Real Estate Cold Calling & Seller Prospecting | Omnikom",
    lines: [
      "Your Closers Shouldn't Have to Run the Calling Floor.",
      "Five Callers Should Work Like One Department.",
      "Do you provide the list and dialer?",
    ],
    cta: ["Hire a Caller", "/get-started?interest=cold-calling"],
  },
  "/solutions/isa-lead-conversion": {
    h1: "Good Leads Deserve Better Follow-Up.",
    title: "Real Estate ISA Services & Lead Follow-Up | Omnikom",
    lines: [
      "Why follow-up becomes a bottleneck",
      "Database reactivation",
      "Is a full-time ISA required?",
    ],
    cta: ["Build My ISA Support", "/get-started?interest=isa"],
  },
  "/solutions/real-estate-marketing": {
    h1: "Show Up Consistently. Stay Focused on Producing.",
    title: "Real Estate Marketing Specialists & Listing Support | Omnikom",
    lines: [
      "Your brand matters. So does consistency.",
      "Listing launch materials",
      "Who owns the content?",
    ],
    cta: ["Get Marketing Support", "/get-started?interest=marketing"],
  },
  "/solutions/transaction-coordination": {
    h1: "From Contract to Close, Keep the Details Moving.",
    title: "Real Estate Transaction Coordination & Administrative Support | Omnikom",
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

describe("service pages (OMNIKOM-IO-P1)", () => {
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
        itemListElement: { name: string }[];
      };
      expect(names, p).toEqual(ld.itemListElement.map((i) => i.name));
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
      expect(PAGES[p]?.title, p).toBe(spec[p].title);
      const [label, to] = spec[p].cta;
      const a = [...document.querySelectorAll("a")].find((x) => x.textContent!.includes(label));
      expect(a?.getAttribute("href"), p + " cta").toBe(to);
      const book = [...document.querySelectorAll("a")].find((x) =>
        x.textContent!.includes("Book a Growth & Strategy Call"),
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

  it("lists the four in the sitemap and the prerender map, keeping the old eleven", () => {
    const sitemap = src("public/sitemap.xml");
    const pre = src("deploy/prerender.mjs");
    for (const p of paths) {
      expect(sitemap).toContain("<loc>https://omnikom.io" + p + "</loc>");
      expect(pre).toContain('"' + p + '": "' + p.slice(1).replace("/", "-") + '.html"');
    }
    expect((sitemap.match(/<loc>/g) ?? []).length).toBe(15);
  });
});
