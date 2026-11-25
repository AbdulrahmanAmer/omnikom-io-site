import { describe, expect, it } from "vitest";
import { flowAccepts, routeToScript, shouldUseEnquiryScript } from "@/lib/helper-routing";
import { getScriptedReply, type AssistantProgress } from "@/lib/advisor-script";
import { getEngine, initialState } from "@/lib/advisor-engine";

const idle: AssistantProgress = { flow: "idle", step: 0 };
const ask = (text: string) => getEngine().respond(initialState(), text).reply;

describe("Advisor hand-off between AI answers and the scripted team planning", () => {
  it("keeps common pricing questions with the AI answers", () => {
    expect(shouldUseEnquiryScript("What do two callers cost?", idle)).toBe(false);
  });
  it("hands a plain planning request to the script", () => {
    expect(shouldUseEnquiryScript("I need help finding sellers", idle)).toBe(true);
    expect(getScriptedReply("I need help finding sellers", idle).progress).toMatchObject({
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

describe("head H6.1: cancel, partner, press, legal and hire-it-yourself lines never start the sales planning", () => {
  it.each([
    "I want to cancel my service",
    "I want to stop my service",
    "I want to partner with you",
    "media inquiry",
    "I need legal advice",
    "I can hire a caller on upwork for $5 an hour",
    "should I just hire a caller myself",
    "why not just hire my own caller",
    "why not just use BatchDialer and hire someone myself",
    "who do I talk to once we start",
  ])("%s", (text) => {
    expect(shouldUseEnquiryScript(text, idle)).toBe(false);
    expect(shouldUseEnquiryScript(text, { flow: "cold-calling", step: 2 })).toBe(false);
  });
});

describe("head H6.2: during a planning flow, only an answer to the current step continues it", () => {
  const steps: AssistantProgress[] = [
    { flow: "cold-calling", step: 1 },
    { flow: "cold-calling", step: 2 },
    { flow: "cold-calling", step: 3 },
    { flow: "production-team", step: 1 },
    { flow: "production-team", step: 2 },
    { flow: "support", step: 1 },
    { flow: "support", step: 2 },
    { flow: "support", step: 3 },
  ];
  it.each(["🤔", "ok thanks", "nevermind", "never mind", "tell me about the production team", "ok", "...", "no"])(
    "%s is never stored as an answer",
    (text) => {
      for (const step of steps) expect(shouldUseEnquiryScript(text, step)).toBe(false);
    },
  );
  it("still takes real answers: a market, a business type, a caller count", () => {
    expect(flowAccepts("Phoenix and Scottsdale", { flow: "cold-calling", step: 2 })).toBe(true);
    expect(flowAccepts("we're a brokerage", { flow: "cold-calling", step: 1 })).toBe(true);
    expect(flowAccepts("3", { flow: "cold-calling", step: 3 })).toBe(true);
    expect(flowAccepts("about ten agents", { flow: "production-team", step: 1 })).toBe(false);
    expect(flowAccepts("ten agents", { flow: "production-team", step: 1 })).toBe(true);
    expect(flowAccepts("Phoenix", { flow: "cold-calling", step: 1 })).toBe(false);
  });
  it("sends a chip back to the script only when the script offered it", () => {
    const step = { flow: "cold-calling" as const, step: 3 };
    expect(routeToScript("Five or more", step, ["One caller", "Five or more"], true)).toBe(true);
    expect(routeToScript("Not sure", idle, ["Not sure", "Pricing"], false)).toBe(false);
  });
  it("keeps a phone number line with the engine (its privacy answer), not the person hand-off", () => {
    expect(shouldUseEnquiryScript("call me at 555-123-4567", idle)).toBe(false);
  });
  it("still lets a visitor ask for a person in the middle of a flow", () => {
    expect(shouldUseEnquiryScript("I'd rather talk to a person", { flow: "cold-calling", step: 2 })).toBe(true);
  });
});

describe("head H6.3 and H8: buyer lines go to the engine and get the Get Started link at once", () => {
  it.each([
    "I want to start Monday",
    "I need callers asap",
    "we need to start this week",
    "I want 2 callers starting next week",
    "we'd like to hire a caller",
    "I need a caller asap",
    "I want a quote for 3 callers",
    "how do I sign up",
    "sign me up",
    "where do I pay",
    "I'm interested, what's next?",
  ])("%s", (text) => {
    expect(shouldUseEnquiryScript(text, idle)).toBe(false);
    expect(ask(text).showContactLink).toBe(true);
  });
});
