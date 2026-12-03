import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { SectionHeading } from "@/components/site-shell";
import { BOOKING_URL } from "@/lib/booking";
import { PAGES } from "@/lib/site-seo";
import { Route as homeRoute } from "@/routes/index";
import { Route as solutionsRoute } from "@/routes/solutions";
import handoff from "./fixtures/handoff-copy.json";

// P2a part 2: the home page and /solutions carry the handoff md word for word. The copy is the handoff JSON
// (deploy/handoff-copy.mjs); the SEO lines, H1s, CTAs and routes below are typed by hand as a second check.
const fixture = (p: string) => handoff.pages.find((x) => x.path === p)!;
const norm = (x: string) =>
  x
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/^(\d\d) \u2014 /, "$1")
    .replace(/\s+/g, "");

async function renderRoute(route: { options: { component?: unknown } }, p: string) {
  document.body.innerHTML = "";
  const root = createRootRoute({ component: route.options.component as never });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: [p] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

function inOrder(text: string, blocks: string[], skip: (b: string) => boolean = () => false) {
  let at = 0;
  for (const [i, block] of blocks.entries()) {
    if (skip(block)) continue;
    const found = text.indexOf(norm(block), at);
    expect(found, "block " + (i + 1) + " (in order): " + block).toBeGreaterThanOrEqual(0);
    at = found + norm(block).length;
  }
}

const linkTo = (c: HTMLElement, label: string) =>
  [...c.querySelectorAll("a")].find((a) => norm(a.textContent ?? "") === norm(label));

describe("SEO lines of / and /solutions", () => {
  it("are the md SEO title and meta description character for character", () => {
    expect(PAGES["/"]!.title).toBe("Managed Real Estate Production Teams & Cold Calling | Omnikom");
    expect(PAGES["/"]!.description).toBe(
      "Dedicated real estate cold callers, ISAs, marketing specialists and transaction support\u2014managed around your team and connected to your existing CRM.",
    );
    expect(PAGES["/solutions"]!.title).toBe(
      "Real Estate Cold Calling, ISA, Marketing & Transaction Support | Omnikom",
    );
    expect(PAGES["/solutions"]!.description).toBe(
      "Explore Omnikom's four connected real estate solutions. Dedicated seller prospecting, ISA follow-up, marketing execution and transaction coordination.",
    );
    for (const p of ["/", "/solutions"]) {
      expect(PAGES[p]!.title).toBe(fixture(p).seoTitle);
      expect(PAGES[p]!.description).toBe(fixture(p).metaDescription);
    }
  });
});

describe("home page copy", () => {
  it("shows every block of the md home copy in order, the H1 and the trust line", async () => {
    const { container } = await renderRoute(homeRoute, "/");
    const text = norm(container.textContent!);
    inOrder(text, fixture("/").blocks);
    expect(norm(container.querySelector("h1")!.textContent!)).toBe(
      norm("Your Real Estate Production Team. Fully Managed."),
    );
    expect(text).toContain(norm("trusted by +100 agents across the 50 states"));
    expect(container.querySelector("#assistant")).not.toBeNull();
  });

  it("puts md 124 directly above the Advisor and has the four md prompts, none deferred", async () => {
    const { container } = await renderRoute(homeRoute, "/");
    const line = [...container.querySelectorAll("p")].find((p) =>
      (p.textContent ?? "").startsWith("Not sure where to start?"),
    )!;
    expect(line.textContent).toBe(
      "Not sure where to start? Tell Omnikom Advisor how your business operates.",
    );
    expect(line.compareDocumentPosition(container.querySelector("#assistant")!) & 4).toBeTruthy();
    expect(
      [...container.querySelectorAll(".advisor-prompts button")].map((b) => b.textContent),
    ).toEqual([
      "\u201CI need 5 callers for my real estate team.\u201D",
      "\u201CWe have leads, but our follow-up is inconsistent.\u201D",
      "\u201CI need marketing and transaction support.\u201D",
      "\u201CHelp me choose between a caller and a complete team.\u201D",
    ]);
  });

  it("has the CTA table (label to href), no /results link, no Cal.com URL but the booking one, no old copy", async () => {
    const { container } = await renderRoute(homeRoute, "/");
    const table: [string, string][] = [
      ["Build My Team", "/get-started?interest=production-team"],
      ["See How It Works", "/how-it-works"],
      ["Explore Cold Calling", "/solutions/cold-calling"],
      ["Explore ISA & Follow-Up", "/solutions/isa-lead-conversion"],
      ["Explore Marketing", "/solutions/real-estate-marketing"],
      ["Explore Transaction Support", "/solutions/transaction-coordination"],
      ["Explore Managed Production Teams", "/production-teams"],
      ["See the Process", "/how-it-works"],
      ["Explore Pricing", "/pricing"],
    ];
    // Every link with that label inside the page body goes to the md path (header and footer links do not count,
    // and a second copy of a label, like the final "Build My Team", may not point elsewhere).
    const scope = container.querySelector("main") ?? container;
    for (const [label, href] of table) {
      const hrefs = [...scope.querySelectorAll("a")]
        .filter((a) => norm(a.textContent ?? "") === norm(label))
        .map((a) => a.getAttribute("href"));
      expect(hrefs.length, label).toBeGreaterThan(0);
      for (const h of hrefs) expect(h, label).toBe(href);
    }
    expect(linkTo(container, "Book a Growth & Strategy Call")).toBeTruthy();
    expect(container.querySelector('a[href*="/results"]')).toBeNull();
    const html = container.innerHTML;
    for (const m of html.match(/https?:\/\/[^"' <]*cal\.com[^"' <]*/g) ?? [])
      expect(m).toBe(BOOKING_URL);
    for (const gone of [
      "Focus on production",
      "Managed, not merely staffed",
      "Hire a Caller",
      "Or ask Omnikom Advisor a question",
      "Need Callers First",
      "What we do",
      "The People Behind Your Next Deal",
      "Don't Just Take Our Word",
    ])
      expect(html, gone).not.toContain(gone);
  });

  it("reads the price from src/lib/pricing.ts", () => {
    const src = readFileSync(path.resolve(__dirname, "../routes/index.tsx"), "utf8");
    expect(src).toContain("CALLER_MONTHLY_PRICE_USD");
  });
});

describe("SectionHeading eyebrow", () => {
  it("shows the eyebrow line only when one is given", () => {
    const { container, rerender } = render(<SectionHeading title="A heading" />);
    expect(container.querySelector(".eyebrow")).toBeNull();
    rerender(<SectionHeading eyebrow="THE PROBLEM" title="A heading" />);
    expect(container.querySelector(".eyebrow")!.textContent).toBe("THE PROBLEM");
  });
});

describe("/solutions copy", () => {
  it("shows every block of the md in order, with the md H1, eyebrow and the four anchors", async () => {
    const { container } = await renderRoute(solutionsRoute, "/solutions");
    inOrder(norm(container.textContent!), fixture("/solutions").blocks);
    expect(container.querySelector("h1")!.textContent).toBe("The People Behind Your Next Deal.");
    expect(container.querySelector(".page-hero .eyebrow")!.textContent).toBe("OUR SOLUTIONS");
    for (const id of ["cold-calling", "isa", "marketing", "transaction-support"])
      expect(container.querySelector("#" + id), id).not.toBeNull();
    expect(container.querySelector(".solution-points")).toBeNull();
  });

  it("has the md CTA labels and paths", async () => {
    const { container } = await renderRoute(solutionsRoute, "/solutions");
    const table: [string, string][] = [
      ["Explore Cold Calling", "/solutions/cold-calling"],
      ["Explore ISA Support", "/solutions/isa-lead-conversion"],
      ["Explore Marketing", "/solutions/real-estate-marketing"],
      ["Explore Transaction Support", "/solutions/transaction-coordination"],
      ["Explore Production Teams", "/production-teams"],
      ["Build My Team", "/get-started?interest=production-team"],
    ];
    // Every link with that label inside the page body goes to the md path (header and footer links do not count,
    // and a second copy of a label, like the final "Build My Team", may not point elsewhere).
    const scope = container.querySelector("main") ?? container;
    for (const [label, href] of table) {
      const hrefs = [...scope.querySelectorAll("a")]
        .filter((a) => norm(a.textContent ?? "") === norm(label))
        .map((a) => a.getAttribute("href"));
      expect(hrefs.length, label).toBeGreaterThan(0);
      for (const h of hrefs) expect(h, label).toBe(href);
    }
  });
});
