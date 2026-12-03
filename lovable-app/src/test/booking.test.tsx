import { readFileSync } from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BookButton } from "@/components/book-button";
import { BookingWizard } from "@/components/booking-wizard";
import { BOOKING_URL, EMBED_SRC, bookingUrl, e164, resetBookingForTests } from "@/lib/booking";
import { CAL_FIELD, calConfig, openBookingWizard, startOf } from "@/lib/booking-wizard";

const src = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
const scripts = (host: string) =>
  [...document.querySelectorAll("script")].filter((s) => s.src.includes(host));
const calScripts = () => scripts("cal.com");
const ID = "L-20261126-140600-0a1b2c3d4e5f";
/** The pop-up has links (Privacy Policy, Terms), so it renders inside a router. */
async function withRouter(node: ReactNode) {
  const root = createRootRoute({ component: () => <>{node}</> });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

// jsdom has no ResizeObserver; the pop-up's checkboxes (Radix) measure themselves with it
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

afterEach(() => {
  resetBookingForTests();
  for (const s of [...calScripts(), ...scripts("challenges.cloudflare.com")]) s.remove();
  vi.restoreAllMocks();
});

describe("booking link (only the fallback when the calendar fails to load)", () => {
  it("is the plain Cal.com page when nothing is known", () => {
    expect(bookingUrl()).toBe("https://cal.com/dave-hany-palhwl/15min");
    expect(bookingUrl({ name: "  ", email: "" })).toBe(BOOKING_URL);
  });

  it("carries name, email, phone, markets and the lead id, every value encoded", () => {
    const url = new URL(
      bookingUrl({
        name: "Zoë O'Brien & Søn + Co",
        email: "a+b@example.com",
        phone: "(415) 555-0100",
        markets: "Phoenix, AZ & Austin, TX",
        leadId: "L-20261126-140600-1234",
      }),
    );
    expect(url.origin + url.pathname).toBe(BOOKING_URL);
    expect(url.searchParams.get("name")).toBe("Zoë O'Brien & Søn + Co");
    expect(url.searchParams.get("email")).toBe("a+b@example.com");
    expect(url.searchParams.get("attendeePhoneNumber")).toBe("+14155550100");
    expect(url.searchParams.get("Which-markets-or-states-do-you-operate-in")).toBe(
      "Phoenix, AZ & Austin, TX",
    );
    expect(url.searchParams.get("metadata[leadId]")).toBe("L-20261126-140600-1234");
    expect([...url.searchParams.keys()]).toHaveLength(5);
  });

  it("sends a phone only in a form Cal.com accepts", () => {
    expect(e164("415-555-0100")).toBe("+14155550100");
    expect(e164("1 415 555 0100")).toBe("+14155550100");
    expect(e164("+44 20 7946 0958")).toBe("+442079460958");
    expect(e164("555-0100")).toBeUndefined();
    expect(e164(undefined)).toBeUndefined();
  });
});

describe("calendar prefill (step 3)", () => {
  it("maps the answers to the event's own fields and carries the lead id", () => {
    expect(
      calConfig({
        name: "Ana",
        leadId: ID,
        businessType: "investor",
        services: ["isa-follow-up"],
        goal: " More listings ",
      }),
    ).toEqual({
      name: "Ana",
      "metadata[leadId]": ID,
      [CAL_FIELD.business]: "Investor",
      [CAL_FIELD.services]: "ISA & Lead Follow-Up",
      [CAL_FIELD.goal]: "More listings",
    });
  });
  it("sends every picked service as a list (the embed repeats the param; Cal.com reads that as the multi-select)", () => {
    const c = calConfig({
      businessType: "spaceship",
      services: ["cold-calling", "marketing", "not-sure"],
    });
    expect(c).toEqual({ [CAL_FIELD.services]: ["Cold Calling", "Marketing"] });
  });
  it("reads the booked time from either Cal.com success event", () => {
    const at = "2026-12-01T17:00:00.000Z";
    expect(startOf({ detail: { data: { startTime: at } } })).toBe(at);
    expect(startOf({ detail: { data: { date: at } } })).toBe(at);
    expect(startOf({ detail: { data: { booking: { startTime: at } } } })).toBe(at);
    expect(startOf({ detail: { data: { startTime: "soon" } } })).toBeUndefined();
    expect(startOf(undefined)).toBeUndefined();
  });
});

describe("Book button and the booking pop-up", () => {
  it("never links to Cal.com: without JavaScript it is a link to the Get Started page", () => {
    render(<BookButton />);
    const link = screen.getByRole("link", { name: /Book a 15-min call/ });
    expect(link.getAttribute("href")).toBe("/get-started");
    expect(link.getAttribute("target")).toBeNull();
    expect(calScripts()).toHaveLength(0);
  });

  it("with no pop-up on the page, a click simply follows the link", () => {
    render(<BookButton />);
    expect(fireEvent.click(screen.getByRole("link", { name: /Book a 15-min call/ }))).toBe(true);
  });

  it("opens the pop-up at step 1 (about you), with no Cal.com script", async () => {
    await withRouter(
      <>
        <BookButton />
        <BookingWizard />
      </>,
    );
    expect(fireEvent.click(screen.getByRole("link", { name: /Book a 15-min call/ }))).toBe(false);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: /Full name/ })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: /Omnikom may contact me/ })).toBeTruthy();
    expect(calScripts()).toHaveLength(0);
  });

  it("leaves a Ctrl click to the browser", async () => {
    await withRouter(
      <>
        <BookButton />
        <BookingWizard />
      </>,
    );
    const link = screen.getByRole("link", { name: /Book a 15-min call/ });
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("step 3 loads the calendar inline with the lead id, then shows the booked time", async () => {
    await withRouter(<BookingWizard />);
    act(() => {
      openBookingWizard({ step: 3, prefill: { name: "Ana", email: "a@example.com", leadId: ID } });
    });
    expect(await screen.findByText("Step 3 of 3")).toBeTruthy();
    await act(async () => {
      await Promise.resolve();
    });
    const loaded = calScripts();
    expect(loaded.map((s) => s.src)).toEqual([EMBED_SRC]);
    await act(async () => {
      loaded[0]!.dispatchEvent(new Event("load"));
      await Promise.resolve();
      await Promise.resolve();
    });
    const q = (window as unknown as { Cal: { q: unknown[][] } }).Cal.q;
    const inline = q.find((x) => x[0] === "inline")?.[1] as
      { calLink: string; config: Record<string, string>; elementOrSelector: unknown } | undefined;
    expect(inline?.calLink).toBe("dave-hany-palhwl/15min");
    expect(inline?.config).toEqual({ name: "Ana", email: "a@example.com", "metadata[leadId]": ID });
    expect(inline?.elementOrSelector).toBeInstanceOf(HTMLElement);
    const on = q.find(
      (x) => x[0] === "on" && (x[1] as { action: string }).action === "bookingSuccessfulV2",
    )?.[1] as { callback: (e: unknown) => void } | undefined;
    act(() => on?.callback({ detail: { data: { startTime: "2026-12-01T17:00:00.000Z" } } }));
    expect(screen.getByText("You're booked")).toBeTruthy();
    expect(screen.getByText(/December 1/)).toBeTruthy();
  });

  it("step 3 without a saved lead id starts at step 1 instead", async () => {
    await withRouter(<BookingWizard />);
    act(() => {
      openBookingWizard({ step: 3, prefill: { name: "Ana" } });
    });
    expect(screen.getByText("Step 1 of 3")).toBeTruthy();
    expect(calScripts()).toHaveLength(0);
  });
});

describe("Book button placement", () => {
  it("sits in the desktop header and in the phone menu on every page", () => {
    const shell = src("components/site-shell.tsx");
    const header = shell.slice(
      shell.indexOf("export function SiteHeader"),
      shell.indexOf("export function SiteFooter"),
    );
    const desktop = header.slice(
      header.indexOf('className="header-actions"'),
      header.indexOf('className="mobile-nav"'),
    );
    const phoneMenu = header.slice(header.indexOf('aria-label="Mobile navigation"'));
    expect(desktop).toContain("<BookButton");
    expect(phoneMenu).toContain("<BookButton");
    expect(shell.match(/<BookingWizard \/>/g)).toHaveLength(1);
  });

  it("the home hero carries the md's two actions and no Book button (the md puts Book in the closing panel)", () => {
    const home = src("routes/index.tsx");
    const hero = home.slice(home.indexOf('className="home-hero'), home.indexOf('id="assistant"'));
    expect(hero).not.toContain("<BookButton");
    expect(home.replace(/\s+/g, " ")).toMatch(/<BookButton[^>]*Book a Growth & Strategy Call/);
  });

  it("is not inside the Build My Team form; the thank-you offers the calendar step", () => {
    // the md's "Prefer to pick a time?" button sits beside the steps, outside .get-started-form-panel (p2b2-pages.test.tsx)
    expect(src("components/get-started-form.tsx")).not.toMatch(/<BookButton[^>]*Book a Growth/);
    expect(src("components/get-started-form.tsx")).toMatch(
      /<BookButton[^>]*label="Pick a time now"[^>]*step=\{3\}/,
    );
  });

  it("nothing but the pop-up's step 3 loads Cal.com", () => {
    for (const f of [
      "components/book-button.tsx",
      "components/get-started-form.tsx",
      "components/assistant-card.tsx",
    ])
      expect(src(f)).not.toMatch(/loadCal|cal\.com/);
  });
});
