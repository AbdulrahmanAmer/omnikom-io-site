// AI-LABEL: the chat says it is automated before the first message, in every state of the card.
import { render, waitFor } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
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
