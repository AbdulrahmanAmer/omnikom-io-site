import { readFileSync } from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { BOOK_LABEL } from "@/components/book-button";
import { SiteHeader } from "@/components/site-shell";

// The site header (job OMNIKOM-IO-PHRASES, slice M): two drop menus, three links, the booking text link and the
// primary button; FAQ only in the footer; How It Works folds into Solutions at 901-959 px; keyboard ready.
async function withRouter(node: ReactNode) {
  const root = createRootRoute({ component: () => createElement("div", null, node) });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(createElement(RouterProvider, { router }));
}
const text = (e: Element | null | undefined) => (e?.textContent ?? "").replace(/\s+/g, " ").trim();
const BOOK = "Book a Growth & Strategy Call";
const SOLUTIONS = [
  "Overview",
  "Cold Calling & Seller Prospecting",
  "ISA & Lead Conversion",
  "Real Estate Marketing",
  "Transaction Coordination",
  "Managed Production Teams",
];
const WHO = ["Real Estate Teams", "Brokerages", "Wholesalers", "Investors & Acquisition Companies"];

describe("site header", () => {
  it("shows Solutions, Who We Help, How It Works, Pricing, About in that order, and no FAQ", async () => {
    await withRouter(createElement(SiteHeader));
    const nav = document.querySelector("nav.desktop-nav")!;
    const top = [...nav.children].map((c) =>
      text(c.matches(".nav-menu") ? c.querySelector("button") : c),
    );
    expect(top).toEqual(["Solutions", "Who We Help", "How It Works", "Pricing", "About"]);
    const all = [...document.querySelectorAll("header a")].map((a) => a.getAttribute("href"));
    expect(all).not.toContain("/faq");
    expect([...document.querySelectorAll("header a")].map(text)).not.toContain("FAQ");
  });

  it("lists the six Solutions and four Who We Help items, and How It Works last in Solutions only for 901-959 px", async () => {
    await withRouter(createElement(SiteHeader));
    const [sol, who] = [...document.querySelectorAll("nav.desktop-nav .nav-menu")];
    const solItems = [...sol!.querySelectorAll(".nav-menu-link")];
    expect(solItems.map(text)).toEqual([...SOLUTIONS, "How It Works"]);
    expect(solItems.at(-1)!.classList.contains("nav-fold")).toBe(true);
    expect(solItems.at(-1)!.getAttribute("href")).toBe("/how-it-works");
    expect([...who!.querySelectorAll(".nav-menu-link")].map(text)).toEqual(WHO);
    const topHiw = [...document.querySelectorAll("nav.desktop-nav > a")].find(
      (a) => text(a) === "How It Works",
    )!;
    expect(topHiw.classList.contains("nav-unfold")).toBe(true);
    const css = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8").replace(
      /\s+/g,
      " ",
    );
    expect(css).toMatch(/\.nav-fold \{ display: none; \}/);
    expect(css).toMatch(
      /@media \(max-width: 959px\) \{[^@]*\.nav-unfold \{ display: none; \}[^@]*\.nav-fold \{ display: block; \}/,
    );
  });

  it("carries the booking link as BookButton with the header label, the same target, and keeps the default label elsewhere", async () => {
    await withRouter(createElement(SiteHeader));
    for (const sel of [".header-actions", "nav[aria-label='Mobile navigation']"]) {
      const a = [...document.querySelectorAll(sel + " a[data-book]")];
      expect(a.map(text), sel).toEqual([BOOK]);
      expect(a[0]!.getAttribute("href"), sel).toBe("/get-started");
      expect(a[0]!.getAttribute("data-book"), sel).toBe("wizard");
    }
    const actions = [...document.querySelectorAll(".header-actions a")].map(text);
    expect(actions).toEqual([BOOK, "Build My Team"]);
    expect(BOOK_LABEL).toBe("Book a 15-min call");
    const css = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8").replace(
      /\s+/g,
      " ",
    );
    expect(css).not.toMatch(/\.header-book \{ display: none; \}/);
  });

  it("gives the phone menu two accordion groups, then How It Works, Pricing, About, Build My Team and the booking link", async () => {
    await withRouter(createElement(SiteHeader));
    const nav = document.querySelector("nav[aria-label='Mobile navigation']")!;
    const groups = [...nav.querySelectorAll(":scope > details.mobile-nav-group")];
    expect(groups.map((g) => text(g.querySelector("summary")))).toEqual([
      "Solutions",
      "Who We Help",
    ]);
    expect([...groups[0]!.querySelectorAll("a")].map(text)).toEqual(SOLUTIONS);
    expect([...groups[1]!.querySelectorAll("a")].map(text)).toEqual(WHO);
    const after = [...nav.querySelectorAll(":scope > a")].map(text);
    expect(after).toEqual(["How It Works", "Pricing", "About", "Build My Team", BOOK]);
  });

  it("opens a menu from its button, closes it with Escape and puts focus back on the button", async () => {
    await withRouter(createElement(SiteHeader));
    const button = screen.getByRole("button", { name: "Solutions" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    act(() => {
      fireEvent.click(button);
    });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const link = screen.getAllByRole("link", { name: "Overview" })[0]!;
    link.focus();
    act(() => {
      fireEvent.keyDown(link, { key: "Escape" });
    });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("shows an open menu by its state, not by focus alone, so Escape can close it while its button has focus", () => {
    const css = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8");
    expect(css).not.toMatch(/\.nav-menu:focus-within \.nav-menu-panel/);
    expect(css).toMatch(/\.nav-menu\[data-open="true"\] \.nav-menu-panel/);
  });

  it("keeps a hover-opened menu shut after Escape until the pointer leaves, and opens it again on click", async () => {
    await withRouter(createElement(SiteHeader));
    const menu = document.querySelector("nav.desktop-nav .nav-menu")!;
    const button = menu.querySelector("button")!;
    fireEvent.mouseEnter(menu);
    expect(menu.getAttribute("data-dismissed")).toBe("false");
    // focus is not in the menu: Escape still dismisses what the pointer opened
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(menu.getAttribute("data-dismissed")).toBe("true");
    fireEvent.mouseLeave(menu);
    expect(menu.getAttribute("data-dismissed")).toBe("false");
    fireEvent.mouseEnter(menu);
    fireEvent.keyDown(button, { key: "Escape" });
    expect(menu.getAttribute("data-dismissed")).toBe("true");
    fireEvent.click(button);
    expect(menu.getAttribute("data-dismissed")).toBe("false");
    expect(menu.getAttribute("data-open")).toBe("true");
  });

  it("opens a menu on hover only while it is not dismissed", () => {
    const css = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8");
    expect(css).toMatch(/\.nav-menu:not\(\[data-dismissed="true"\]\):hover \.nav-menu-panel/);
    expect(css).not.toMatch(/\.nav-menu:hover \.nav-menu-panel/);
  });

  it("gives the logo link, the Menu button and both phone-menu buttons a 44 px minimum height", () => {
    const flat = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8").replace(
      /\s+/g,
      " ",
    );
    expect(flat).toMatch(/\.mobile-nav summary \{[^}]*min-height: 44px/);
    expect(flat).toMatch(/\.mobile-menu-cta \{[^}]*min-height: 44px/);
    expect(flat).toMatch(/\.site-header \.site-wordmark \{[^}]*min-height: 44px/);
  });

  it("gives the desktop booking text link a 44 px minimum height, centred, still without a button box", () => {
    const flat = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8").replace(
      /\s+/g,
      " ",
    );
    const rule = flat.match(
      /\.site-header \.header-book, \.site-header \.header-book:hover \{([^}]*)\}/,
    )![1];
    expect(rule).toMatch(/min-height: 44px/);
    expect(rule).toMatch(/align-items: center/);
    expect(rule).toMatch(/background: transparent/);
    expect(rule).toMatch(/border: 0/);
  });

  it("closes the whole phone menu with Escape, nested group too, and puts focus on its Menu button", async () => {
    await withRouter(createElement(SiteHeader));
    const menu = document.querySelector<HTMLDetailsElement>("details.mobile-nav")!;
    const summary = menu.querySelector(":scope > summary") as HTMLElement;
    const group = menu.querySelector<HTMLDetailsElement>("details.mobile-nav-group")!;
    // focus inside the open menu
    menu.open = true;
    group.open = true;
    const link = group.querySelector("a")!;
    link.focus();
    act(() => {
      fireEvent.keyDown(link, { key: "Escape" });
    });
    expect(menu.open).toBe(false);
    expect(group.open).toBe(false);
    expect(document.activeElement).toBe(summary);
    // opened by a tap, focus not in the menu
    menu.open = true;
    (document.activeElement as HTMLElement).blur();
    act(() => {
      fireEvent.keyDown(document.body, { key: "Escape" });
    });
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  });

  it("leaves a closed phone menu and the focus as they are on Escape", async () => {
    await withRouter(createElement(SiteHeader));
    const menu = document.querySelector<HTMLDetailsElement>("details.mobile-nav")!;
    const other = document.querySelector<HTMLElement>(".header-actions .header-book")!;
    other.focus();
    act(() => {
      fireEvent.keyDown(other, { key: "Escape" });
    });
    expect(menu.open).toBe(false);
    expect(menu.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(other);
  });
});
