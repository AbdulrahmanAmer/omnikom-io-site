import { readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BookButton } from "@/components/book-button";
import { BOOKING_URL, EMBED_SRC, bookingUrl, e164, resetBookingForTests } from "@/lib/booking";

const src = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");
const calScripts = () =>
  [...document.querySelectorAll("script")].filter((s) => s.src.includes("cal.com"));

afterEach(() => {
  resetBookingForTests();
  for (const s of calScripts()) s.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("booking link", () => {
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

describe("Book button", () => {
  it("is a real link to the booking page, opening in a new tab, with no Cal.com script before a click", () => {
    render(<BookButton />);
    const link = screen.getByRole("link", { name: /Book a 15-min call/ });
    expect(link.getAttribute("href")).toBe(BOOKING_URL);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(calScripts()).toHaveLength(0);
  });

  it("loads Cal.com's embed only on a click, and opens its popup when it loads", () => {
    render(<BookButton prefill={{ name: "Ana", leadId: "L-1" }} />);
    const link = screen.getByRole("link", { name: /Book a 15-min call/ });
    const clicked = fireEvent.click(link);
    expect(clicked).toBe(false); // default prevented: the popup opens instead of a tab
    const scripts = calScripts();
    expect(scripts.map((s) => s.src)).toEqual([EMBED_SRC]);
    const cal = (window as unknown as { Cal: { q: unknown[][] } }).Cal;
    expect(cal.q[0]).toEqual(["init", { origin: "https://app.cal.com" }]);
    scripts[0]!.dispatchEvent(new Event("load"));
    return Promise.resolve().then(() =>
      Promise.resolve().then(() => {
        expect(cal.q.at(-1)).toEqual([
          "modal",
          {
            calLink: "dave-hany-palhwl/15min",
            calOrigin: "https://app.cal.com",
            config: { name: "Ana", "metadata[leadId]": "L-1" },
          },
        ]);
      }),
    );
  });

  it("opens the same link in a new tab when the embed script fails", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue({ opener: {} } as unknown as Window);
    render(<BookButton prefill={{ email: "a+b@example.com" }} />);
    fireEvent.click(screen.getByRole("link", { name: /Book a 15-min call/ }));
    calScripts()[0]!.dispatchEvent(new Event("error"));
    await new Promise((r) => setTimeout(r, 0));
    expect(open).toHaveBeenCalledWith(BOOKING_URL + "?email=a%2Bb%40example.com", "_blank");
    expect(calScripts()).toHaveLength(0);
  });

  it("opens the link in a new tab when the embed is too slow (3 s)", async () => {
    vi.useFakeTimers();
    const open = vi.spyOn(window, "open").mockReturnValue({ opener: {} } as unknown as Window);
    render(<BookButton />);
    fireEvent.click(screen.getByRole("link", { name: /Book a 15-min call/ }));
    await vi.advanceTimersByTimeAsync(3001);
    expect(open).toHaveBeenCalledWith(BOOKING_URL, "_blank");
  });

  it("leaves a Ctrl or middle click to the browser (new tab), with no script", () => {
    render(<BookButton />);
    const link = screen.getByRole("link", { name: /Book a 15-min call/ });
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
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
  });

  it("is a full-width button in the home hero on a phone", () => {
    const home = src("routes/index.tsx");
    const hero = home.slice(home.indexOf('className="home-hero'), home.indexOf('id="assistant"'));
    expect(hero).toMatch(/<BookButton[^>]*className="hero-book"/);
    expect(src("styles.css")).toMatch(/\.hero-book \{\s*display: none;/);
  });

  it("sits on the contact page above the form", () => {
    const page = src("routes/get-started.tsx");
    const book = page.indexOf("<BookButton");
    expect(book).toBeGreaterThan(-1);
    expect(book).toBeLessThan(page.indexOf("<GetStartedForm"));
  });
});
