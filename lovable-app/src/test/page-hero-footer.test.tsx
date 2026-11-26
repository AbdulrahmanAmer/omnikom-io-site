import { readFileSync } from "node:fs";
import path from "node:path";
import { render } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { PageHero } from "@/components/page-hero";
import { SiteFooter } from "@/components/site-shell";

const src = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
const flat = (s: string) => s.replace(/\s+/g, " ");
async function withRouter(node: ReactNode) {
  const root = createRootRoute({ component: () => <>{node}</> });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

describe("inner-page hero (Round 2 C, About first)", () => {
  it("is a centered eyebrow, one headline, one short line and one booking button over a quiet photo", () => {
    render(<PageHero eyebrow="About Omnikom" title="A headline" line="One short line." />);
    const hero = document.querySelector(".page-hero")!;
    expect(hero.querySelectorAll("h1")).toHaveLength(1);
    expect(hero.querySelectorAll(".page-hero-inner > p")).toHaveLength(2);
    const links = hero.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("data-book")).toBe("wizard");
    expect(hero.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("About uses it; the hero's other words stay on the page as left-aligned body text", () => {
    const about = flat(src("routes/about.tsx"));
    expect(about).toContain("<PageHero");
    expect(about).not.toContain("subpage-hero");
    for (const words of [
      "Built for the Work That Keeps Real Estate Moving.",
      "Real estate businesses don't need more disconnected tools or people to supervise.",
      "They need dependable execution behind the opportunities they create.",
      "Omnikom was built around that need.",
      "Start with one function or connect several. Let's build around the way you produce.",
    ])
      expect(about).toContain(words);
  });

  it("animates transform and opacity only, and not at all for reduced motion", () => {
    const css = src("styles.css");
    const frames = css.match(/@keyframes page-hero-in \{([\s\S]*?)\n\}/)?.[1] ?? "";
    const props = [...frames.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    expect(props.length).toBeGreaterThan(0);
    expect(new Set(props)).toEqual(new Set(["opacity", "transform"]));
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*\.page-hero-inner > \* \{\s*animation: none;/,
    );
  });
});

describe("footer (Round 2 D)", () => {
  it("has one link column each side of the logo and line, and the legal links in their own row", async () => {
    await withRouter(<SiteFooter />);
    const names = (sel: string) =>
      [...document.querySelectorAll(`${sel} a`)].map((a) => a.textContent?.trim());
    expect(names(".footer-col-explore")).toEqual([
      "Solutions",
      "How It Works",
      "Pricing",
      "About",
      "FAQ",
    ]);
    expect(names(".footer-col-start")).toEqual([
      "Get Started",
      "Meet our founder",
      "hello@omnikom.io",
    ]);
    expect(document.querySelector(".footer-col-start a:nth-of-type(2)")?.getAttribute("href")).toBe(
      "/founder",
    );
    expect(names(".footer-legal")).toEqual(["Privacy Policy", "Terms", "Cookie Notice"]);
    expect(document.querySelector(".footer-main .footer-brand-block img")).toBeTruthy();
    expect(src("styles.css")).toContain('grid-template-areas: "explore brand start";');
  });
});

describe("the rest of the inner pages (head 17:12)", () => {
  const kept: Record<string, string[]> = {
    "routes/faq.tsx": [
      "Frequently asked questions",
      "Questions? Answered.",
      "Still have a question? Ask Omnikom Advisor or tell us what you need.",
    ],
    "routes/pricing.tsx": [
      "Simple Ways to Work With Omnikom.",
      "Start with dedicated prospecting or build a managed team around the work your business needs most.",
    ],
    "routes/solutions.tsx": [
      "The People Behind Your Next Deal.",
      "One managed partner. Four connected solutions. Built around your business.",
      "From the first seller conversation to the final checklist, Omnikom runs the work behind your deals, while your existing CRM stays the system of record.",
    ],
    "routes/how-it-works.tsx": [
      "Built Around the Way You Already Work.",
      "We keep the setup practical and the responsibilities clear.",
    ],
    "routes/get-started.tsx": [
      "Tell Us What Your Team Needs.",
      "Whether you want one dedicated caller or a coordinated production operation, we'll help you map out the right starting point.",
    ],
    "routes/founder.tsx": [
      "Meet our founder",
      "Our founder's story is coming soon",
      "This page is being built. Check back soon.",
    ],
  };
  for (const [file, words] of Object.entries(kept))
    it(`${file} uses the shared hero as its only h1 and keeps its words`, () => {
      const s = flat(src(file));
      expect(s).toContain("<PageHero");
      expect(s).not.toMatch(/className="subpage-hero[" ]/);
      expect(s).not.toMatch(/<h1|level=\{1\}/);
      for (const w of words) expect(s).toContain(w);
    });

  it("Get Started's hero has no booking button (the form is that page's job); the others keep it", () => {
    expect(flat(src("routes/get-started.tsx"))).toMatch(/<PageHero[^>]*book=\{false\}/);
    for (const f of Object.keys(kept).filter((f) => !f.includes("get-started")))
      expect(flat(src(f))).not.toContain("book={false}");
    render(<PageHero eyebrow="Get started" title="A headline" line="One line." book={false} />);
    expect(document.querySelectorAll(".page-hero a")).toHaveLength(0);
  });
});
