// AI-LABEL: the chat says it is automated before the first message, in every state of the card.
import { render, waitFor } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { AssistantCard } from "@/components/assistant-card";

const LABEL = "Omnikom Advisor \u00b7 automated assistant";

async function open(variant: "hero" | "panel") {
  const root = createRootRoute({ component: () => <AssistantCard variant={variant} /> });
  const gs = createRoute({
    getParentRoute: () => root,
    path: "/get-started",
    component: () => null,
  });
  const router = createRouter({
    routeTree: root.addChildren([gs]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

beforeEach(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("the chat label says the Advisor is automated", () => {
  it("before ready and once ready, with no message sent", { timeout: 20000 }, async () => {
    const { container } = await open("hero");
    const mode = () => container.querySelector(".assistant-mode");
    expect(mode()?.textContent).toBe(LABEL);
    await waitFor(() => expect(mode()?.getAttribute("data-mode")).toBe("pricing"), {
      timeout: 15000,
    });
    expect(mode()?.textContent).toBe(LABEL);
  });
});

describe("the chat label reads as a disclosure, not a footnote", () => {
  it("is 14px (0.875rem) in the primary text colour, with no other rule on it", () => {
    const css = readFileSync(join(process.cwd(), "src/styles.css"), "utf8");
    const rules = [...css.matchAll(/([^{}]*assistant-mode[^{}]*)\{([^}]*)\}/g)];
    expect(rules.map((r) => r[1]?.trim())).toEqual([".assistant-mode"]);
    const body = rules[0]?.[2] ?? "";
    expect(body).toMatch(/font-size:\s*0\.875rem;/);
    expect(body).toMatch(/color:\s*var\(--color-foreground\);/);
  });
});
