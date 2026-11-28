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

import { FounderPage } from "@/components/founder-page";
import { pageGraph } from "@/lib/site-seo";
import {
  ALLOWED_EXTERNAL,
  checkCopy,
  copyMeta,
  copyUnits,
  externalLinks,
  htmlText,
} from "../../deploy/lib/founder-copy.js";

const src = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
// Sections 1-12 of the head's copy file (the editorial QA part is not in it). One source for this test, the CLI check and the page.
const copy = src("test/fixtures/founder-copy.md");

async function renderPage() {
  const root = createRootRoute({ component: FounderPage });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

describe("founder page copy (sections 1-11 as written)", () => {
  it("carries every line of the copy file word for word, and nothing marked do-not-publish", async () => {
    const { container } = await renderPage();
    const result = checkCopy(copy, htmlText(container.innerHTML));
    expect(result.units).toBeGreaterThan(100);
    expect(result.missing).toEqual([]);
    expect(htmlText(container.innerHTML)).not.toMatch(/founder page should/i);
    expect(result.forbidden).toEqual({
      "DO NOT PUBLISH": 0,
      "Research / verification": 0,
      "EDITORIAL / DEVELOPER QA": 0,
    });
  });

  it("the check is not vacuous: one altered word, or the old placeholder, turns it red", async () => {
    const { container } = await renderPage();
    const text = htmlText(container.innerHTML);
    const unit = "Omnikom was built to bring those moving parts together.";
    expect(text).toContain(unit);
    const altered = checkCopy(
      copy,
      text.replace(unit, "Omnikom was made to bring those moving parts together."),
    );
    expect(altered.missing.map((m) => m.unit)).toEqual([unit]);
    const curly = checkCopy(copy, text.replace("“A good operation", '"A good operation'));
    expect(curly.missing).toHaveLength(1);
    const placeholder = checkCopy(copy, "Meet our founder Our founder's story is coming soon");
    expect(placeholder.missing.length).toBeGreaterThan(100);
    expect(checkCopy(copy, text + " DO NOT PUBLISH").forbidden["DO NOT PUBLISH"]).toBe(1);
  });

  it("the copy fixture is the publishable part only", () => {
    expect(copy).not.toContain("DO NOT PUBLISH");
    expect(copy).not.toContain("Research / verification");
    // a developer instruction about "the founder page" is not reader text (look round 1)
    expect(copy).not.toMatch(/the founder page should/i);
    expect(copy.startsWith("## 1. HERO")).toBe(true);
    expect(copyUnits(copy)[0]).toBe("MEET THE FOUNDER");
  });
});

describe("founder page structure", () => {
  it("has one h1 (the name), the portrait with real size and a modern format first, and the two CTAs", async () => {
    const { container } = await renderPage();
    const h1 = container.querySelectorAll("h1");
    expect(h1).toHaveLength(1);
    expect(h1[0]!.textContent).toBe("Ahmed (Dave) Hany Abdelrahman");
    const img = container.querySelector(".founder-hero picture img")!;
    expect(img.getAttribute("width")).toBe("430");
    expect(img.getAttribute("height")).toBe("644");
    expect(img.getAttribute("fetchpriority")).toBe("high");
    expect(img.getAttribute("loading")).not.toBe("lazy");
    expect(img.getAttribute("alt")).toMatch(/Dave/);
    const types = [...container.querySelectorAll(".founder-hero picture source")].map((s) =>
      s.getAttribute("type"),
    );
    expect(types).toEqual(["image/avif", "image/webp"]);
    expect(container.querySelectorAll(".founder-portrait")).toHaveLength(1);
    const hero = container.querySelector(".founder-hero")!;
    expect(
      [...hero.querySelectorAll(".founder-actions a")].map((a) => a.textContent?.trim()),
    ).toEqual(["Build My Team", "Book a Conversation"]);
  });

  it("sends the CTAs to the site's existing targets: Get Started for the team, the booking pop-up for the call", async () => {
    const { container } = await renderPage();
    const team = [...container.querySelectorAll("main .founder-actions a:not([data-book])")];
    expect(team).toHaveLength(2);
    for (const a of team)
      expect(a.getAttribute("href")).toBe("/get-started?interest=production-team");
    const calls = [...container.querySelectorAll("main .founder-actions a[data-book=wizard]")];
    expect(calls.map((a) => a.textContent?.trim())).toEqual([
      "Book a Conversation",
      "Book a Growth & Strategy Call",
    ]);
    for (const a of calls) expect(a.getAttribute("href")).toBe("/get-started");
    expect(container.querySelector("main form")).toBeNull();
  });

  it("links out only to OmniSkipX and Matter of Place, in a new tab with rel noopener", async () => {
    const { container } = await renderPage();
    const links = externalLinks(container.innerHTML);
    expect(links.sort()).toEqual([...ALLOWED_EXTERNAL].sort());
    for (const a of container.querySelectorAll("main a[href^='https://']")) {
      expect(a.getAttribute("target")).toBe("_blank");
      expect(a.getAttribute("rel")).toBe("noopener");
    }
  });

  it("shows no price, no client result and no logo strip", async () => {
    const { container } = await renderPage();
    const main = container.querySelector("main")!.textContent ?? "";
    expect(main).not.toMatch(/\$\s?\d/);
    expect(container.querySelector(".hero-trusted-by")).toBeNull();
  });
});

describe("founder page metadata and styles", () => {
  it("title, description and the Person node are copy section 12", () => {
    const meta = copyMeta(copy);
    const head = src("lib/site-seo.ts");
    expect(head).toContain(meta.title);
    expect(head).toContain(meta.description);
    const person = pageGraph("/founder").find((n) => n["@type"] === "Person") as Record<
      string,
      unknown
    >;
    expect(person["name"]).toBe("Ahmed (Dave) Hany Abdelrahman");
    expect(person["jobTitle"]).toBe("Founder & CEO");
    expect(person["description"]).toBe(meta.bio);
    expect(person["worksFor"]).toMatchObject({
      "@type": "Organization",
      name: "Omnikom",
      url: "https://omnikom.io",
    });
    expect(person["image"]).toBe("https://omnikom.io/img/dave-portrait-854.jpg");
    expect(person).not.toHaveProperty("sameAs");
  });

  it("animates transform and opacity only, and not at all for reduced motion", () => {
    const css = src("styles.css");
    const frames = css.match(/@keyframes founder-in \{([\s\S]*?)\n\}/)?.[1] ?? "";
    const props = [...frames.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    expect(props.length).toBeGreaterThan(0);
    expect(new Set(props)).toEqual(new Set(["opacity", "transform"]));
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{\s*\.founder-hero-head > \*,\s*\.founder-hero-body > \* \{\s*animation: none;/,
    );
    const founderCss = css.slice(css.indexOf("/* Founder page"));
    expect(founderCss).not.toMatch(/gradient|box-shadow|filter: blur/);
  });

  it("on a phone the closing buttons take the full width of the text column (look r2, defect 1)", () => {
    const css = src("styles.css");
    const phone = css.slice(
      css.indexOf("@media (max-width: 640px) {", css.indexOf("/* Close. */")),
    );
    const block = phone.match(/\.founder-final \.founder-actions \{([^}]*)\}/)?.[1] ?? "";
    expect(block).toMatch(/justify-self:\s*stretch/);
    expect(block).toMatch(/width:\s*100%/);
    expect(phone).toMatch(/\.founder-actions > a \{\s*width: 100%;/);
  });
});
