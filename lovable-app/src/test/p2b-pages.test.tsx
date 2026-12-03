import { readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, waitFor } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PageHero } from "@/components/page-hero";
import { BOOKING_URL } from "@/lib/booking";
import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";
import { companyFaqGroups, pricingPageQuestions } from "@/lib/site-faqs";
import { PAGES } from "@/lib/site-seo";
import { Route as aboutRoute } from "@/routes/about";
import { Route as howRoute } from "@/routes/how-it-works";
import { Route as pricingRoute } from "@/routes/pricing";
import faqBefore from "./fixtures/faq-before-p2b1.json";
import handoff from "./fixtures/handoff-copy.json";

// P2b part 1: /how-it-works, /pricing and /about carry the handoff md word for word (JSON from deploy/handoff-copy.mjs;
// the SEO lines, H1s, CTA routes and the compare table are typed by hand as a second check).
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

function inOrder(text: string, blocks: string[]) {
  let at = 0;
  for (const [i, block] of blocks.entries()) {
    const found = text.indexOf(norm(block), at);
    expect(found, "block " + (i + 1) + " (in order): " + block).toBeGreaterThanOrEqual(0);
    at = found + norm(block).length;
  }
}

const pages = [
  { path: "/how-it-works", route: howRoute, h1: "Built Around the Way You Already Work." },
  { path: "/pricing", route: pricingRoute, h1: "The Right Team. A Clear Monthly Scope." },
  { path: "/about", route: aboutRoute, h1: "Built for the Work That Keeps Real Estate Moving." },
] as const;

const CTAS: Record<string, [string, string][]> = {
  "/how-it-works": [["Build My Team", "/get-started?interest=production-team"]],
  "/pricing": [
    ["Hire a Caller", "/get-started?interest=cold-calling"],
    ["Build My Team", "/get-started?interest=production-team"],
    ["Request My Team Plan", "/get-started?interest=production-team"],
  ],
  "/about": [
    ["Meet the Founder", "/founder"],
    ["Build My Team", "/get-started?interest=production-team"],
  ],
};

describe("SEO lines of /how-it-works, /pricing and /about", () => {
  it("are the md SEO title and meta description character for character", () => {
    expect(PAGES["/how-it-works"]!.title).toBe("How Omnikom's Managed Real Estate Teams Work");
    expect(PAGES["/how-it-works"]!.description).toBe(
      "From discovery and team design to onboarding, CRM handoffs, quality assurance and reporting, see how Omnikom supports your real estate operation.",
    );
    expect(PAGES["/pricing"]!.title).toBe(
      "Real Estate Cold Calling Pricing & Managed Team Quotes | Omnikom",
    );
    expect(PAGES["/pricing"]!.description).toBe(
      "Dedicated real estate cold calling starts from $1,299/month. Get tailored proposals for ISA follow-up, marketing, transaction support and Production Teams.",
    );
    expect(PAGES["/about"]!.title).toBe("About Omnikom | Managed Real Estate Production Support");
    expect(PAGES["/about"]!.description).toBe(
      "Discover why Omnikom brings together experienced people, operational management and connected workflows for producing real estate teams and companies.",
    );
    for (const { path: p } of pages) {
      expect(PAGES[p]!.title).toBe(fixture(p).seoTitle);
      expect(PAGES[p]!.description).toBe(fixture(p).metaDescription);
    }
  });
});

describe.each(pages)("$path copy", ({ path: p, route, h1 }) => {
  it("shows every block of the md in order and the md H1", async () => {
    const { container } = await renderRoute(route, p);
    inOrder(norm(container.textContent!), fixture(p).blocks);
    expect(container.querySelector("h1")!.textContent).toBe(h1);
  });

  it("has the md CTA labels and routes, no /results link, no Cal.com URL but the booking one", async () => {
    const { container } = await renderRoute(route, p);
    const scope = container.querySelector("main") ?? container;
    for (const [label, href] of CTAS[p]!) {
      const hrefs = [...scope.querySelectorAll("a")]
        .filter((a) => norm(a.textContent ?? "") === norm(label))
        .map((a) => a.getAttribute("href"));
      expect(hrefs.length, label).toBeGreaterThan(0);
      for (const h of hrefs) expect(h, label).toBe(href);
    }
    expect(container.querySelector('a[href*="/results"]')).toBeNull();
    for (const m of container.innerHTML.match(/https?:\/\/[^"' <]*cal\.com[^"' <]*/g) ?? [])
      expect(m).toBe(BOOKING_URL);
  });
});

describe("heroes without a button", () => {
  it("the md has no hero button on the three pages", async () => {
    for (const { path: p, route } of pages) {
      const { container } = await renderRoute(route, p);
      expect(container.querySelectorAll(".page-hero a"), p).toHaveLength(0);
    }
  });
});

describe("no eyebrow where the md has none", () => {
  it("/how-it-works and /about show no element with class eyebrow", async () => {
    for (const { path: p, route } of [pages[0], pages[2]]) {
      const { container } = await renderRoute(route, p);
      expect(container.querySelector("main .eyebrow"), p).toBeNull();
    }
  });

  it("PageHero shows the eyebrow only when one is given", () => {
    const { container, rerender } = render(<PageHero title="A headline" />);
    expect(container.querySelector(".eyebrow")).toBeNull();
    rerender(<PageHero eyebrow="AN EYEBROW" title="A headline" />);
    expect(container.querySelector(".page-hero .eyebrow")!.textContent).toBe("AN EYEBROW");
  });
});

describe("/how-it-works", () => {
  it("has the book button with the md label, five steps with the md headings, and the number shown once", async () => {
    const { container } = await renderRoute(howRoute, "/how-it-works");
    const book = container.querySelector("main a[data-book]:not(.page-hero-book)");
    expect(norm(book!.textContent!)).toBe(norm("Book a Growth & Strategy Call"));
    expect([...container.querySelectorAll(".how-step h2")].map((h) => h.textContent)).toEqual([
      "Step 01 \u2014 Tell Us About Your Business",
      "Step 02 \u2014 Define the Services and Responsibilities",
      "Step 03 \u2014 Connect the Tools and Handoffs",
      "Step 04 \u2014 Onboard and Launch",
      "Step 05 \u2014 Review, Adjust and Improve",
    ]);
    expect(container.querySelector(".how-step-marker span")).toBeNull();
    const html = container.innerHTML;
    for (const gone of [
      "From First Conversation to Ongoing Support",
      "Your Clients. Your CRM. Your Decisions.",
      "Tell us how your business operates",
      "Tell Us Where You",
    ])
      expect(html, gone).not.toContain(gone);
  });
});

afterEach(() => vi.unstubAllGlobals());

describe("/pricing", () => {
  it("renders the price from CALLER_MONTHLY_PRICE_USD, in the heading and in the compare table", async () => {
    const { container } = await renderRoute(pricingRoute, "/pricing");
    const price = "$" + CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US");
    expect(container.querySelector(".pricing-card-featured h3")!.textContent).toBe(
      "From " + price + " / month for one dedicated caller",
    );
    expect(container.querySelector("table")!.textContent).toContain(
      "From " + price + "/month for one caller",
    );
    const src = readFileSync(path.resolve(__dirname, "../routes/pricing.tsx"), "utf8");
    expect(src).toContain("CALLER_MONTHLY_PRICE_USD");
    expect(src).not.toContain("1,299");
  });

  it("has no 10,000 records line", async () => {
    const { container } = await renderRoute(pricingRoute, "/pricing");
    expect(container.textContent).not.toContain("10,000");
  });

  it("has the md compare table: real th heads, six body rows, scrolling inside its wrapper", async () => {
    const { container } = await renderRoute(pricingRoute, "/pricing");
    const table = container.querySelector("table")!;
    const rows = (sel: string) =>
      [...table.querySelectorAll(sel)].map((tr) =>
        [...tr.children].map((c) => c.textContent?.trim()),
      );
    expect(rows("thead tr")).toEqual([["", "Dedicated Cold Calling", "Managed Production Team"]]);
    expect(rows("tbody tr")).toEqual([
      [
        "Best for",
        "Getting more organized seller outreach",
        "Coordinating multiple recurring functions",
      ],
      [
        "Focus",
        "Outbound prospecting and handoffs",
        "Prospecting, ISA, marketing and/or transaction administration",
      ],
      ["Staffing", "Dedicated caller", "Defined mix of dedicated roles and scoped specialists"],
      ["CRM", "Agreed handoff/integration", "Connected workflow across included roles"],
      [
        "Management",
        "Calling QA and supervision",
        "Coordinated operating cadence by service scope",
      ],
      ["Public price", "From $1,299/month for one caller", "Tailored proposal"],
    ]);
    expect(table.querySelectorAll("thead th")).toHaveLength(3);
    expect(table.querySelectorAll("tbody th[scope='row']")).toHaveLength(6);
    expect(table.parentElement!.className).toContain("table-scroll");
  });

  it("shows the six md questions in order, answers in the page HTML, and /faq is unchanged", async () => {
    const { container } = await renderRoute(pricingRoute, "/pricing");
    const triggers = [...container.querySelectorAll(".faq-list button")].map((b) =>
      b.textContent?.trim(),
    );
    expect(triggers).toEqual([
      "How many callers should we start with?",
      "What does fully managed mean?",
      "Do you offer a free trial or refund guarantee?",
      "Are ad spend and outside software costs included?",
      "Can we add services later?",
      "Will you replace our CRM?",
    ]);
    expect(pricingPageQuestions).toHaveLength(6);
    const text = norm(container.textContent!);
    for (const q of pricingPageQuestions) expect(text).toContain(norm(q.question + q.answer));
    expect(container.querySelector(".faq-list")!.textContent).toContain(
      "No unconditional free trial, money-back guarantee or service credit is advertised unless the company first approves documented commercial terms. Ask about the applicable service agreement.",
    );
    expect(JSON.stringify(companyFaqGroups)).toBe(JSON.stringify(faqBefore));
  });

  it("has an Ask Omnikom Advisor button that focuses the Advisor's input", async () => {
    // jsdom has no ResizeObserver, which the Advisor card's expand step uses.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const { container } = await renderRoute(pricingRoute, "/pricing");
    const section = container.querySelector(".pricing-assistant-section")!;
    const btn = [...section.querySelectorAll("button")].find(
      (b) =>
        !b.closest(".assistant-wrap") && norm(b.textContent ?? "") === norm("Ask Omnikom Advisor"),
    )!;
    expect(btn).toBeTruthy();
    fireEvent.click(btn);
    await waitFor(() => {
      const ta = section.querySelector(".assistant-wrap textarea");
      expect(ta).not.toBeNull();
      expect(document.activeElement).toBe(ta);
    });
  });
});

// Review fixes (P2b part 1): three layout faults of the new pages, fixed once in the shared CSS and the shared button.
const styles = readFileSync(path.resolve(__dirname, "../styles.css"), "utf8");
const rule = (selector: string) => {
  const found = new RegExp(
    "^" + selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{([^}]*)\\}",
    "m",
  ).exec(styles);
  expect(found, "rule " + selector).not.toBeNull();
  return found![1] ?? "";
};

describe("layout of the P2b part 1 pages", () => {
  it("the step marker column holds only the icon, so the icon sits beside its heading", () => {
    const columns = /grid-template-columns:\s*(\d+)px/.exec(rule(".how-step"));
    expect(Number(columns?.[1] ?? 999)).toBeLessThanOrEqual(32);
  });

  it("the pricing cards do not stretch the text into a blank band above the button", () => {
    expect(rule(".pricing-defines")).not.toMatch(/flex:\s*1|flex-grow/);
    expect(rule(".pricing-grid")).toMatch(/align-items:\s*start/);
  });

  it("the two buttons of the how-it-works closing panel have one height", async () => {
    const { container } = await renderRoute(howRoute, "/how-it-works");
    const build = container.querySelector('.control-actions a[href^="/get-started?"]');
    const book = container.querySelector(".control-actions a[data-book]");
    expect(build, "build button").not.toBeNull();
    expect(book, "book button").not.toBeNull();
    const height = (el: Element | null) => /\bh-\d+\b/.exec(el!.className)?.[0];
    expect(height(book)).toBe(height(build));
  });
});
