// The card's answers come from the pinned engine and the pinned omnikom-io pack (job C3-SWAP), not from a TypeScript engine of the site.
// The expected line is the pack's own text for trust.privacy_chat (src/lib/advisor/packs/omnikom-io/pack.json).
import { fireEvent, render, screen } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { AssistantCard } from "@/components/assistant-card";

async function open() {
  const root = createRootRoute({ component: () => <AssistantCard variant="hero" /> });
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
  render(<RouterProvider router={router} />);
}

beforeEach(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("the card answers with the pinned engine and pack", () => {
  it(
    "Is my chat stored? is answered as the pack's trust.privacy_chat",
    { timeout: 40000 },
    async () => {
      await open();
      const box = await screen.findByLabelText("Message Omnikom");
      fireEvent.change(box, { target: { value: "Is my chat stored?" } });
      fireEvent.click(screen.getByLabelText("Send message"));
      expect(
        await screen.findByText(
          /This chat is answered in your browser, and what you type is not saved in full\. When a chat ends, your browser sends us a short chat report/,
          {},
          { timeout: 30000 },
        ),
      ).toBeTruthy();
    },
  );
});
