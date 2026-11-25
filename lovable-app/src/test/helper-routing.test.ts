import { describe, expect, it } from "vitest";
import { shouldUseEnquiryScript } from "@/lib/helper-routing";
import { getScriptedReply } from "@/lib/advisor-script";

const idle = { flow: "idle" as const, step: 0 };
describe("Advisor hand-off between AI answers and the scripted team planning", () => {
  it("keeps common pricing questions with the AI answers", () => {
    expect(shouldUseEnquiryScript("What do two callers cost?", idle)).toBe(false);
  });
  it("hands hiring requests to the script", () => {
    expect(shouldUseEnquiryScript("I need two callers", idle)).toBe(true);
    expect(getScriptedReply("I need two callers", idle).progress).toMatchObject({
      flow: "cold-calling",
      step: 1,
    });
  });
  it("continues the scripted planning for the visitor's market", () => {
    expect(shouldUseEnquiryScript("Florida", { flow: "cold-calling", step: 2 })).toBe(true);
  });
  it("answers FAQ interruptions without advancing the planning", () => {
    expect(shouldUseEnquiryScript("What is included?", { flow: "cold-calling", step: 2 })).toBe(
      false,
    );
  });
});
