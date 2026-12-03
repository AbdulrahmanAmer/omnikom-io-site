import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { Route } from "@/routes/index";

// Owner order 2026-12-03: no third-party brokerage logos or names on the home hero; one trust line in their place.
const OLD_NAMES = [
  "Compass",
  "eXp Realty",
  "CK Capital",
  "Valley to Valley",
  "Intero",
  "Sac Platinum",
  "Elev8",
];

async function renderHome() {
  const root = createRootRoute({ component: Route.options.component! });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

describe("home hero trust line", () => {
  it("says trusted by +100 agents across the 50 states, with no logo, marquee or partner image", async () => {
    const { container } = await renderHome();
    const label = container.querySelector(".home-hero .hero-trusted-label");
    expect(label?.textContent).toBe("trusted by +100 agents across the 50 states");
    expect(container.querySelector(".hero-trusted-logo")).toBeNull();
    expect(container.querySelector(".hero-trusted-marquee")).toBeNull();
    expect(container.querySelector('img[src*="partner-"]')).toBeNull();
  });

  it("the rendered home HTML names none of the old logo brands", async () => {
    const { container } = await renderHome();
    const html = container.innerHTML;
    for (const n of OLD_NAMES) expect(html).not.toContain(n);
  });

  it("the line is shown as the owner wrote it: no uppercase, no tracking, 14px or more on every width", () => {
    const css = readFileSync("src/styles.css", "utf8");
    const rules = [...css.matchAll(/([^{}]*\.hero-trusted-label[^{}]*)\{([^{}]*)\}/g)].map(
      (m) => m[2] ?? "",
    );
    expect(rules.length).toBeGreaterThanOrEqual(2);
    for (const body of rules) {
      expect(body).not.toMatch(/text-transform:\s*uppercase/);
      expect(body).not.toMatch(/letter-spacing:\s*0?\.\d*\s*em/);
      const size = body.match(/font-size:\s*([\d.]+)rem/);
      if (size) expect(Number(size[1])).toBeGreaterThanOrEqual(0.875);
    }
    expect(rules.some((b) => /font-size:\s*0?\.875rem/.test(b))).toBe(true);
  });
});
