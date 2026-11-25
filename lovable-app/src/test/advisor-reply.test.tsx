import { render, screen } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { AdvisorReply } from "@/components/advisor-reply";
import { parseReply } from "@/lib/advisor-reply-parse";

async function show(text: string) {
  const root = createRootRoute({ component: () => <AdvisorReply text={text} /> });
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return render(<RouterProvider router={router} />);
}

describe("AdvisorReply", () => {
  it("renders a [text](/path) link as an anchor to that path", async () => {
    await show("Our [Privacy Policy](/privacy) has the details.");
    const link = await screen.findByRole("link", { name: "Privacy Policy" });
    expect(link.getAttribute("href")).toBe("/privacy");
  });

  it("shows <script> as text and creates no element for it", async () => {
    const { container } = await show("Hello <script>alert(1)</script> there");
    await screen.findByText(/Hello/);
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).toContain("<script>alert(1)</script>");
  });

  it("does not link external, protocol-relative or script URLs", async () => {
    const { container } = await show(
      "[a](https://evil.example) [b](//evil.example/x) [c](javascript:alert(1)) [d](/\\evil.example)",
    );
    await screen.findByText(/evil\.example/);
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toContain("[a](https://evil.example)");
  });

  it("splits blank-line paragraphs and keeps replies without markup as one paragraph", () => {
    expect(parseReply("One.\n\nTwo.")).toHaveLength(2);
    expect(parseReply("Plain reply.")).toEqual([[{ kind: "text", text: "Plain reply." }]]);
  });

  it("links every advisor reply that uses markup to a real page path", () => {
    const pieces = parseReply(
      "See [Pricing](/pricing), [Solutions](/solutions) and the [FAQ](/faq).",
    )[0]!;
    expect(pieces.filter((p) => p.kind === "link").map((p) => (p as { to: string }).to)).toEqual([
      "/pricing",
      "/solutions",
      "/faq",
    ]);
  });
});
