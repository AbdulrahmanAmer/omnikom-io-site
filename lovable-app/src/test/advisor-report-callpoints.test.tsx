// The 5 call points of the Advisor report in assistant-card.tsx (HANDOVER-omnikom-io-report.md section 4):
// observe after an engine answer, planShown, handoffOpened, qualified once per tab, and never didntAnswer.
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const spy = vi.hoisted(() => ({
  observe: vi.fn(),
  mark: vi.fn(),
}));
vi.mock("@/lib/advisor-report/report", () => ({
  advisorReport: () => ({ session: "t", observe: spy.observe, mark: spy.mark }),
}));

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
async function ask(text: string) {
  const box = await screen.findByLabelText("Message Omnikom");
  fireEvent.change(box, { target: { value: text } });
  fireEvent.click(screen.getByLabelText("Send message"));
}
const marks = () => spy.mark.mock.calls.map((c) => c[0]);

beforeEach(() => {
  // jsdom has no ResizeObserver; the chat scroll container needs one
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  vi.resetModules();
  spy.observe.mockClear();
  spy.mark.mockClear();
});

describe("Advisor report call points in the card", () => {
  // The card marks "qualified" once per tab with a module flag, so this test runs first, before another test can set it.
  it(
    "marks qualified once per tab when the service becomes known",
    { timeout: 40000 },
    async () => {
      await open();
      await ask("I need a cold calling team for my brokerage");
      await waitFor(() => expect(marks()).toContain("qualified"), { timeout: 15000 });
      await ask("How much does it cost?");
      await waitFor(() => expect(spy.observe).toHaveBeenCalledTimes(1), { timeout: 15000 });
      await ask("tell me about xyzzy plugh frobnicate");
      await waitFor(() => expect(spy.observe).toHaveBeenCalledTimes(2), { timeout: 15000 });
      expect(marks().filter((m) => m === "qualified")).toHaveLength(1);
      // Start over forgets the service; naming it again in the same tab must not count a second time
      fireEvent.click(screen.getByLabelText("New conversation"));
      await waitFor(() => expect(screen.queryByText("How much does it cost?")).toBeNull());
      await ask("I need a cold calling team for my brokerage");
      await screen.findByText("I need a cold calling team for my brokerage");
      await new Promise((r) => setTimeout(r, 500));
      expect(marks().filter((m) => m === "qualified")).toHaveLength(1);
      expect(marks()).not.toContain("didntAnswer");
    },
  );

  it(
    "observes an engine answer with the visitor's line, and calls no didntAnswer",
    { timeout: 40000 },
    async () => {
      await open();
      await ask("How much does it cost?");
      await waitFor(() => expect(spy.observe).toHaveBeenCalledTimes(1), { timeout: 15000 });
      const [reply, line] = spy.observe.mock.calls[0]!;
      expect(line).toBe("How much does it cost?");
      expect(["answer", "clarify", "fallback"]).toContain(reply.band);
      expect(marks()).not.toContain("didntAnswer");
    },
  );

  it(
    "marks planShown when a handoff box shows, and handoffOpened on its link",
    { timeout: 40000 },
    async () => {
      await open();
      await ask("tell me about xyzzy plugh frobnicate");
      const link = await screen.findByText(/Request my team plan/, undefined, { timeout: 15000 });
      expect(marks().filter((m) => m === "planShown")).toHaveLength(1);
      expect(marks()).not.toContain("handoffOpened");
      fireEvent.click(link);
      expect(marks().filter((m) => m === "handoffOpened")).toHaveLength(1);
      expect(marks()).not.toContain("didntAnswer");
    },
  );
});
