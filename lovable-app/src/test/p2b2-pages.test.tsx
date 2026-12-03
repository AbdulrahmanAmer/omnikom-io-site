import { readFileSync } from "node:fs";
import path from "node:path";
import { act, fireEvent, render, waitFor } from "@testing-library/react";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GetStartedForm } from "@/components/get-started-form";
import { BOOKING_URL } from "@/lib/booking";
import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";
import { companyFaqGroups } from "@/lib/site-faqs";
import { PAGES } from "@/lib/site-seo";
import { TOKEN_WAIT_MS } from "@/lib/turnstile";
import { Route as faqRoute } from "@/routes/faq";
import { Route as getStartedRoute } from "@/routes/get-started";
import handoff from "./fixtures/handoff-copy.json";

// P2b part 2: /faq and /get-started carry the handoff md word for word (JSON from deploy/handoff-copy.mjs), and the
// Get Started form waits long enough for the spam-check token (live: 4.4 to 7.7 s after the first focus).
const fixture = (p: string) => handoff.pages.find((x) => x.path === p)!;
const norm = (x: string) =>
  x
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, "");
const src = (p: string) => readFileSync(path.resolve(__dirname, "..", p), "utf8");

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

type Comp = { options: { component?: unknown; validateSearch?: unknown } };
async function renderRoute(route: Comp, p: string) {
  document.body.innerHTML = "";
  const root = createRootRoute({ component: Outlet });
  const child = createRoute({
    getParentRoute: () => root,
    path: p.split("?")[0]!,
    validateSearch: route.options.validateSearch as never,
    component: route.options.component as never,
  });
  const router = createRouter({
    routeTree: root.addChildren([child as never]),
    history: createMemoryHistory({ initialEntries: [p] }),
  } as never) as unknown as { load(): Promise<void> };
  await router.load();
  return render(<RouterProvider router={router as never} />);
}

function inOrder(text: string, blocks: string[]) {
  let at = 0;
  for (const [i, block] of blocks.entries()) {
    const found = text.indexOf(norm(block), at);
    expect(found, "block " + (i + 1) + " (in order): " + block).toBeGreaterThanOrEqual(0);
    at = found + norm(block).length;
  }
}

describe("SEO lines of /faq and /get-started", () => {
  it("are the md SEO title and meta description character for character", () => {
    expect(PAGES["/faq"]!.title).toBe("Omnikom FAQ | Cold Calling, ISA, Marketing & Transactions");
    expect(PAGES["/faq"]!.description).toBe(
      "Answers about Omnikom's managed real estate cold calling, ISA follow-up, marketing support, transaction coordination, pricing, CRM and onboarding.",
    );
    expect(PAGES["/get-started"]!.title).toBe("Build Your Real Estate Production Team | Omnikom");
    expect(PAGES["/get-started"]!.description).toBe(
      "Tell Omnikom what your real estate business needs. Request dedicated cold callers, ISA follow-up, marketing or transaction support.",
    );
    for (const p of ["/faq", "/get-started"]) {
      expect(PAGES[p]!.title).toBe(fixture(p).seoTitle);
      expect(PAGES[p]!.description).toBe(fixture(p).metaDescription);
    }
  });
});

describe("/faq copy", () => {
  it("shows every block of the md in order, the md H1, six groups, no eyebrow, no hero button", async () => {
    const { container } = await renderRoute(faqRoute, "/faq");
    inOrder(norm(container.textContent!), fixture("/faq").blocks);
    expect(container.querySelector("h1")!.textContent).toBe("Questions? Answered.");
    expect(companyFaqGroups.map((g) => g.title)).toEqual([
      "About Omnikom",
      "Cold Calling",
      "ISA & Lead Conversion",
      "Marketing",
      "Transaction Coordination",
      "Working Together",
    ]);
    expect(container.querySelectorAll("main .eyebrow, main .page-hero-eyebrow")).toHaveLength(0);
    // the header's own Build My Team button is the site's, not the page's
    expect(container.querySelector("main")!.textContent).not.toMatch(
      /Frequently asked questions|Build My Team|Still have a question/,
    );
    expect(container.querySelectorAll(".page-hero a")).toHaveLength(0);
  });

  it("takes the price from pricing.ts and gives the guarantee answer in the md's words only", () => {
    const all = companyFaqGroups.flatMap((g) => g.items);
    const price = all.find((f) => f.question === "How much does one caller cost?")!;
    expect(price.answer).toContain(
      "from $" +
        CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US") +
        "/month for one dedicated caller",
    );
    expect(src("lib/site-faqs.ts")).toContain("CALLER_MONTHLY_PRICE_USD");
    expect(all.find((f) => f.question === "Do you offer a money-back guarantee?")!.answer).toBe(
      "Ask about the applicable agreement and service standards.",
    );
    expect(src("lib/site-faqs.ts")).not.toContain("pricingFaqs");
  });

  it("closes with the md panel: Ask Omnikom Advisor (to the home Advisor) and the booking button", async () => {
    const { container } = await renderRoute(faqRoute, "/faq");
    const closing = container.querySelector(".faq-closing")!;
    expect(closing.querySelector("h2")!.textContent).toBe("Still Have Questions?");
    const advisor = [...closing.querySelectorAll("a")].find((a) =>
      /Ask Omnikom Advisor/.test(a.textContent ?? ""),
    )!;
    expect(advisor.getAttribute("href")).toBe("/#assistant");
    const book = closing.querySelectorAll('a[data-book="wizard"]');
    expect(book).toHaveLength(1);
    expect(norm(book[0]!.textContent!)).toBe(norm("Book a Growth & Strategy Call"));
  });
});

describe("/faq FAQPage JSON-LD", () => {
  it("has exactly the visible questions and answers: same count, text and order", async () => {
    const { container } = await renderRoute(faqRoute, "/faq");
    const questions = [...container.querySelectorAll(".faq-list button")].map((b) =>
      b.textContent!.trim(),
    );
    const answers = [...container.querySelectorAll(".faq-list [role=region]")].map((r) =>
      r.textContent!.trim(),
    );
    expect(questions.length).toBeGreaterThan(28);
    const head = (faqRoute.options.head as unknown as () => unknown)() as {
      meta: Record<string, unknown>[];
    };
    const ld = head.meta.find((m) => "script:ld+json" in m)!["script:ld+json"] as {
      "@graph": {
        "@type": string;
        mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
      }[];
    };
    const node = ld["@graph"].find((n) => n["@type"] === "FAQPage")!;
    expect(node.mainEntity!.map((q) => q.name)).toEqual(questions);
    expect(node.mainEntity!.map((q) => q.acceptedAnswer.text)).toEqual(answers);
  });
});

describe("/get-started copy", () => {
  it("shows every block of the md in order, with the md H1, lead, paragraph and H2 above the form", async () => {
    const { container } = await renderRoute(getStartedRoute, "/get-started");
    // the md's last block is two page parts: the line, then the button (a button label has no full stop)
    inOrder(
      norm(container.textContent!),
      fixture("/get-started").blocks.flatMap((b) =>
        b.startsWith("Prefer to pick a time?")
          ? ["Prefer to pick a time?", "Book a Growth & Strategy Call"]
          : [b],
      ),
    );
    expect(container.querySelector("h1")!.textContent).toBe("Tell Us What Your Team Needs.");
    const panel = container.querySelector(".get-started-form-panel")!;
    expect(panel.querySelector("h2")!.textContent).toBe("Let's Build Your Team.");
    expect(panel.querySelector("form")).toBeTruthy();
    expect(container.querySelectorAll("main .eyebrow, main .page-hero-eyebrow")).toHaveLength(0);
    expect(container.querySelectorAll(".page-hero a")).toHaveLength(0);
    expect(container.querySelector("h3")!.textContent).toBe("What Happens Next?");
  });

  it("keeps editor labels, the Advisor aside and the team-size question off the page", async () => {
    const { container } = await renderRoute(getStartedRoute, "/get-started");
    const text = container.querySelector("main")!.textContent!;
    for (const gone of [
      "Submit CTA",
      "Alternative CTA",
      "Cal.com URL",
      "Keep the existing fields",
      "For the AI Advisor",
      "Consent and privacy",
      "Preserve the consent",
      "Ask Omnikom Advisor",
      "calling capacity",
      "A Few Details to Start",
      "hello@omnikom.io",
    ])
      expect(text, gone).not.toContain(gone);
    expect(container.querySelector(".assistant-card, [data-assistant]")).toBeNull();
    expect(container.querySelector('input[name="teamSize"], [name*="size"]')).toBeNull();
  });

  it("has the md submit label and, outside the form, the booking button", async () => {
    const { container } = await renderRoute(getStartedRoute, "/get-started");
    expect(container.querySelector("button[type=submit]")!.textContent!.trim()).toBe(
      "Request My Team Plan",
    );
    expect(container.querySelectorAll(".get-started-form-panel [data-book]")).toHaveLength(0);
    const book = container.querySelectorAll('main a[data-book="wizard"]');
    expect(book).toHaveLength(1);
    expect(norm(book[0]!.textContent!)).toBe(norm("Book a Growth & Strategy Call"));
    for (const m of container.innerHTML.match(/https?:\/\/[^"' <]*cal\.com[^"' <]*/g) ?? [])
      expect(m).toBe(BOOKING_URL);
  });
});

describe("Get Started form: thank-you wording and the spam-check token", () => {
  type Opts = { callback: (t: string) => void };
  let renders: Opts[] = [];
  let observers: { fire: () => void }[] = [];
  beforeEach(() => {
    renders = [];
    observers = [];
    (window as unknown as { turnstile: unknown }).turnstile = {
      render: (_el: HTMLElement, o: Opts) => {
        renders.push(o);
        return "w1";
      },
      reset: () => {},
      remove: () => {},
      getResponse: () => "",
    };
    globalThis.IntersectionObserver = class {
      cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
        observers.push({
          fire: () => cb([{ isIntersecting: true } as IntersectionObserverEntry], this as never),
        });
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = "";
      thresholds = [];
    } as never;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    delete (window as unknown as { turnstile?: unknown }).turnstile;
  });

  it("starts the widget when the form comes into view, before anyone touches a field", async () => {
    const { container } = await renderRoute(getStartedRoute, "/get-started");
    expect(container.querySelector("form")).toBeTruthy();
    expect(observers.length).toBeGreaterThan(0);
    expect(renders).toHaveLength(0);
    await act(async () => {
      for (const o of observers) o.fire();
    });
    await waitFor(() => expect(renders).toHaveLength(1));
  });

  it("waits for a token that arrives after more than 12 s, then sends it (first submit works)", async () => {
    expect(TOKEN_WAIT_MS).toBeGreaterThan(12_000);
    vi.useFakeTimers({ shouldAdvanceTime: false });
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ ok: true, id: "L-1" }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { container } = await renderRoute(getStartedRoute, "/get-started?interest=cold-calling");
    const form = container.querySelector("form")!;
    await act(async () => {
      fireEvent.submit(form);
      await vi.advanceTimersByTimeAsync(13_000);
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(container.querySelector("button[type=submit]")!.textContent).toContain("Sending");
    expect(renders).toHaveLength(1);
    renders[0]!.callback("late-token");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(
      (fetchMock.mock.calls[0] as unknown as [string, { body: string }])[1].body,
    );
    expect(body["cf-turnstile-response"]).toBe("late-token");
  });

  it("says desired capacity, not desired calling capacity, in the thank-you", () => {
    expect(src("components/get-started-form.tsx")).toContain("goals and desired capacity");
    expect(src("components/get-started-form.tsx")).not.toContain("calling capacity");
    expect(GetStartedForm).toBeTypeOf("function");
  });
});
