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
    expect(names(".footer-col-start")).toEqual(["Get Started", "hello@omnikom.io"]);
    expect(names(".footer-legal")).toEqual(["Privacy Policy", "Terms", "Cookie Notice"]);
    expect(document.querySelector(".footer-main .footer-brand-block img")).toBeTruthy();
    expect(src("styles.css")).toContain('grid-template-areas: "explore brand start";');
  });
});
