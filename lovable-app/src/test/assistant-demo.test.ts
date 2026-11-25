import { describe, expect, it } from "vitest";

import { getMockAssistantReply } from "@/lib/assistant-demo";

const idle = { flow: "idle" as const, step: 0 };

describe("Omnikom assistant demo", () => {
  it("starts the cold-calling guide when visitors choose to find more sellers", () => {
    const response = getMockAssistantReply("Find more sellers", idle);

    expect(response.text).toContain("dedicated, managed real estate callers");
    expect(response.progress).toEqual({ flow: "cold-calling", step: 1 });
  });

  it("quotes only the one-caller starting price, never a multiplied total", () => {
    const response = getMockAssistantReply("What do two callers cost?", idle);

    expect(response.text).toContain("$1,299 per month for one dedicated caller");
    expect(response.text).not.toContain("$2,598");
  });

  it("offers the inquiry form without claiming a live booking", () => {
    const response = getMockAssistantReply("Talk to a person", idle);

    expect(response.showContactLink).toBe(true);
    expect(response.text).toContain("no live booking link configured");
  });
});