import { describe, expect, it } from "vitest";
import { shouldUseEnquiryScript } from "@/lib/helper-routing";
import { getMockAssistantReply } from "@/lib/assistant-demo";

const idle = { flow: "idle" as const, step: 0 };
describe("AI helper enquiry handoff", () => {
  it("keeps common pricing questions with the AI helper", () => {
    expect(shouldUseEnquiryScript("What do two callers cost?", idle)).toBe(false);
  });
  it("hands hiring enquiries to the script", () => {
    expect(shouldUseEnquiryScript("I need two callers", idle)).toBe(true);
    expect(getMockAssistantReply("I need two callers", idle).progress).toEqual({
      flow: "cold-calling",
      step: 1,
    });
  });
  it("continues the scripted enquiry for the visitor's market", () => {
    expect(shouldUseEnquiryScript("Florida", { flow: "cold-calling", step: 2 })).toBe(true);
  });
  it("answers FAQ interruptions without advancing the enquiry", () => {
    expect(shouldUseEnquiryScript("What is included?", { flow: "cold-calling", step: 2 })).toBe(
      false,
    );
  });
});
