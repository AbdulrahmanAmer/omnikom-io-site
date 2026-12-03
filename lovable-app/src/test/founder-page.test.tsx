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
  OLD_SECTIONS,
  checkCopy,
  copyMeta,
  copyUnits,
  externalLinks,
  hiddenSentences,
  htmlText,
  ventureLinks,
} from "../../deploy/lib/founder-copy.js";

const src = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
// The handoff md's founder copy (md 1081-1111, M388): its "CUSTOMER-FACING COPY" part is the page, its "SEO" part the title and meta.
// One source for this test, the CLI check and the page.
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

describe("founder page copy (the handoff md's founder copy, word for word)", () => {
  it("carries every line of the customer-facing copy word for word, nothing of the file's other parts, and none of the old sections", async () => {
    const { container } = await renderPage();
    const result = checkCopy(copy, htmlText(container.innerHTML));
    expect(result.units).toBe(13);
    expect(result.missing).toEqual([]);
    expect(result.forbidden).toEqual({
      "DEVELOPER INSTRUCTIONS": 0,
      "EDITORIAL RATIONALE": 0,
      "OPTIONAL SHORT VERSION": 0,
      "Approved direction": 0,
      "NOT FOR PUBLIC DISPLAY": 0,
      "CUSTOMER-FACING COPY": 0,
      "DO NOT PUBLISH": 0,
    });
    expect(result.leaked).toEqual([]);
    expect(Object.values(result.oldSections).every((n) => n === 0)).toBe(true);
  });

  it("the check is not vacuous: one altered word, a leaked instruction or label, or an old section turns it red", async () => {
    const { container } = await renderPage();
    const text = htmlText(container.innerHTML);
    const unit = "Why Omnikom";
    expect(text).toContain(unit);
    const altered = checkCopy(copy, text.replace(unit, "Why Omnicom"));
    expect(altered.missing.map((m) => m.unit)).toEqual([unit]);
    const dash = "transactions—not managing";
    expect(text).toContain(dash);
    expect(checkCopy(copy, text.replace(dash, "transactions - not managing")).missing).toHaveLength(
      1,
    );
    const withHidden =
      copy + "\n---\n\n# DEVELOPER INSTRUCTIONS\n\nKeep Omnikom front and center.\n";
    expect(checkCopy(withHidden, text + " Keep Omnikom front and center.").leaked).toEqual([
      "Keep Omnikom front and center.",
    ]);
    expect(
      checkCopy(copy, text + " OPTIONAL SHORT VERSION").forbidden["OPTIONAL SHORT VERSION"],
    ).toBe(1);
    expect(checkCopy(copy, text + " SLO Wellness").oldSections["SLO Wellness"]).toBe(1);
    // Dave's earlier sentences that differ from the md may not come back (M388)
    for (const s of [
      "bridges international sales",
      "A broader perspective. One philosophy.",
      "Across distinct industries",
      "straightforward conviction",
      "MEET THE FOUNDER",
    ])
      expect(checkCopy(copy, text + " " + s).oldSections[s], s).toBe(1);
    const old = checkCopy(copy, "An Operator First. An Entrepreneur by Design. Meet our founder");
    expect(old.missing.length).toBeGreaterThan(10);
  });

  it("the copy fixture is the md's founder copy: the published part runs from the name to the two CTAs, no eyebrow, no developer note", () => {
    const units = copyUnits(copy);
    expect(units[0]).toBe("Ahmed (Dave) Hany Abdelrahman");
    expect(units).not.toContain("MEET THE FOUNDER");
    expect(units.slice(-2)).toEqual(["Build My Team", "Book a Conversation"]);
    for (const u of units)
      expect(u).not.toMatch(/DEVELOPER|EDITORIAL|OPTIONAL SHORT|Approved direction/);
    // md 1111 (the developer note) is not in the repo
    expect(copy).not.toMatch(/Retain approved portrait|unverified career timeline/);
    expect(hiddenSentences(copy)).toEqual([]);
    expect(OLD_SECTIONS.length).toBeGreaterThan(5);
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
    expect(team.map((a) => a.textContent?.trim())).toEqual(["Build My Team", "Build My Team"]);
    for (const a of team)
      expect(a.getAttribute("href")).toBe("/get-started?interest=production-team");
    const calls = [...container.querySelectorAll("main .founder-actions a[data-book=wizard]")];
    expect(calls.map((a) => a.textContent?.trim())).toEqual([
      "Book a Conversation",
      "Book a Conversation",
    ]);
    for (const a of calls) expect(a.getAttribute("href")).toBe("/get-started");
    expect(container.querySelector("main form")).toBeNull();
  });

  it("names the ventures as plain text: no outbound link and no link on a venture name (no destination is approved)", async () => {
    const { container } = await renderPage();
    expect(externalLinks(container.innerHTML)).toEqual([]);
    expect(ventureLinks(container.innerHTML)).toEqual([]);
    const strong = [...container.querySelectorAll("main strong")].map((s) => s.textContent);
    for (const v of ["OmniSkipX", "Matter of Place", "The World of ESTATES", "OmniSuite", "MARY"])
      expect(strong).toContain(v);
    expect(ventureLinks('<a href="/x"><strong>OmniSkipX</strong></a>')).toEqual(["OmniSkipX"]);
  });

  it("shows no price, no client result and no logo strip", async () => {
    const { container } = await renderPage();
    const main = container.querySelector("main")!.textContent ?? "";
    expect(main).not.toMatch(/\$\s?\d/);
    expect(container.querySelector(".hero-trusted-by")).toBeNull();
  });
});

describe("founder page metadata and styles", () => {
  it("title and description are the SEO part word for word; the Person node's description is the paragraph that introduces Dave (md 1093)", () => {
    const meta = copyMeta(copy);
    const head = src("lib/site-seo.ts");
    expect(meta.title).toBe("Ahmed (Dave) Hany Abdelrahman | Founder of Omnikom");
    expect(meta.description).toBe(
      "Meet Ahmed (Dave) Hany Abdelrahman, founder of Omnikom. Building connected real estate operations through sales leadership, technology and disciplined execution.",
    );
    expect(head).toContain(JSON.stringify(meta.title));
    expect(head).toContain(JSON.stringify(meta.description));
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
