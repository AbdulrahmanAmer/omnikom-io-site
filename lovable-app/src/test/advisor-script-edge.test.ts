// Edge cases of the scripted Advisor, written to close the gaps the StrykerJS run (2026-11-25) found in
// src/lib/advisor-script.ts and src/lib/advisor-answers.ts. The snapshot locks every scripted reply word for word: a change
// to the Advisor's wording must show up here, be checked against the CEO copy, and be listed for the owner.
import { afterEach, describe, expect, it, vi } from "vitest";

import { answerFromSite, NO_MATCH_TEXT, tokens } from "@/lib/advisor-answers";
import {
  businessTypeOf,
  getScriptedReply,
  HANDOFF_KEY,
  saveHandoff,
  takeHandoff,
  type AssistantProgress,
} from "@/lib/advisor-script";

const idle: AssistantProgress = { flow: "idle", step: 0 };
function walk(inputs: string[], start: AssistantProgress = idle) {
  let progress = start;
  return inputs.map((input) => {
    const r = getScriptedReply(input, progress);
    progress = r.progress;
    return r;
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

describe("scripted Advisor: every reply, word for word", () => {
  const paths: Record<string, string[]> = {
    "cold calling": ["Find more sellers", "Agent team", "  Austin, Texas  ", "One caller"],
    "production team": ["Build a complete team", "2 to 4", "Ohio"],
    support: ["Marketing & transactions", "Several functions", "Wholesaler", "Georgia"],
    price: ["How much does it cost?"],
    crm: ["Do you work with my CRM?"],
    guarantee: ["Do you guarantee appointments?"],
    person: ["Talk to someone"],
    "ask again": ["Ask another question"],
    "build my team": ["Build my team"],
    "request my team plan": ["Request my team plan"],
    "send my details": ["send my details"],
    fallback: ["something unrelated"],
  };
  for (const [name, inputs] of Object.entries(paths))
    it(name, () => {
      expect(walk(inputs)).toMatchSnapshot();
    });
});

describe("scripted Advisor: what each phrase starts", () => {
  const flowOf = (text: string) => getScriptedReply(text, idle).progress.flow;

  it("seller, call and prospect words start the cold-calling guide, singular or plural", () => {
    for (const t of [
      "a seller",
      "sellers",
      "cold call",
      "cold calls",
      "calling",
      "a caller",
      "callers",
      "a prospect",
      "prospects",
    ])
      expect(flowOf(t), t).toBe("cold-calling");
  });

  it("follow-up, ISA, marketing, transaction and admin words start the support guide", () => {
    for (const t of [
      "follow up",
      "follow-up",
      "followup",
      "isa",
      "marketing",
      "a transaction",
      "transactions",
      "admin",
    ])
      expect(flowOf(t), t).toBe("support");
  });

  it("team words start the production-team guide", () => {
    for (const t of ["complete team", "a full team", "production team", "all four"])
      expect(flowOf(t), t).toBe("production-team");
  });

  it("asking for a person works however it is put", () => {
    for (const t of [
      "Talk to someone",
      "talk to a person",
      "talk to a human",
      "talk to your team",
      "speak with a person",
      "speak to someone",
      "human please",
      "call me",
      "contact me",
    ]) {
      const r = getScriptedReply(t, idle);
      expect(r.showContactLink, t).toBe(true);
      expect(r.quickReplies, t).toEqual(["Ask another question"]);
    }
  });

  it("button phrases match only exactly", () => {
    expect(getScriptedReply("Ask another question please", idle).text).not.toBe(
      getScriptedReply("Ask another question", idle).text,
    );
    expect(getScriptedReply("ask another question", idle).quickReplies).toEqual([
      "What does cold calling cost?",
      "What is included?",
      "What services do you offer?",
    ]);
    for (const t of ["Build my team now", "please send my details", "request my team plan today"])
      expect(getScriptedReply(t, idle).showContactLink, t).toBe(false);
  });

  it("the form hand-off names the guide the visitor was in", () => {
    const at = (flow: AssistantProgress["flow"], text: string) =>
      getScriptedReply(text, { flow, step: 2, answers: { markets: "Ohio" } }).handoff;
    for (const t of ["call me", "Send my details"]) {
      expect(at("idle", t)?.interest, t).toBe("production-team");
      expect(at("cold-calling", t)?.interest, t).toBe("cold-calling");
      expect(at("production-team", t)?.interest, t).toBe("production-team");
      expect(at("support", t)?.interest, t).toBe("not-sure");
      expect(at("support", t)?.markets, t).toBe("Ohio");
    }
    const r = getScriptedReply("Build my team", { flow: "cold-calling", step: 3, answers: {} });
    expect(r.progress).toEqual(idle);
    expect(r.quickReplies).toEqual(["Ask another question"]);
  });

  it("answers are trimmed and cut at 300 characters", () => {
    const [, , markets] = walk(["Find more sellers", "Agent team", "  " + "m".repeat(400) + "  "]);
    expect(markets!.progress.answers?.markets).toBe("m".repeat(300));
  });

  it("notes list only what the visitor answered", () => {
    const done = getScriptedReply("Send my details", {
      flow: "support",
      step: 2,
      answers: { scope: "One function" },
    });
    expect(done.handoff?.notes).toBe("From Omnikom Advisor. Support: One function.");
    const none = getScriptedReply("Send my details", idle);
    expect(none.handoff).toEqual({
      interest: "production-team",
      businessType: undefined,
      markets: undefined,
      notes: undefined,
    });
  });
});

describe("businessTypeOf", () => {
  it("maps each answer to the form's value", () => {
    const cases: Array<[string, string | undefined]> = [
      ["Wholesaler", "wholesaler"],
      ["wholesaling", "wholesaler"],
      ["wholesale investor", "wholesaler"],
      ["Investor or acquisition company", "investor"],
      ["acquisitions", "investor"],
      ["Brokerage", "brokerage"],
      ["a broker", "brokerage"],
      ["Agent team", "team"],
      ["one agent", "team"],
      ["agents", "team"],
      ["realtor", "team"],
      ["steamboat", undefined],
      ["something else", undefined],
    ];
    for (const [text, want] of cases) expect(businessTypeOf(text), text).toBe(want);
  });
});

describe("form hand-off storage", () => {
  const h = { interest: "cold-calling", markets: "Ohio" };

  it("saves once, tells the page, and is read only once", () => {
    const heard = vi.fn();
    window.addEventListener(HANDOFF_KEY, heard);
    saveHandoff(h);
    window.removeEventListener(HANDOFF_KEY, heard);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(JSON.parse(sessionStorage.getItem(HANDOFF_KEY)!)).toMatchObject(h);
    expect(takeHandoff()).toMatchObject(h);
    expect(sessionStorage.getItem(HANDOFF_KEY)).toBeNull();
    expect(takeHandoff()).toBeUndefined();
  });

  it("is kept for exactly 30 minutes", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2030-01-01T10:00:00Z"));
    saveHandoff(h);
    vi.setSystemTime(Date.now() + 30 * 60 * 1000);
    expect(takeHandoff()).toMatchObject(h);
    saveHandoff(h);
    vi.setSystemTime(Date.now() + 30 * 60 * 1000 + 1);
    expect(takeHandoff()).toBeUndefined();
  });

  it("ignores a saved value without a time, or that is not JSON", () => {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(h));
    expect(takeHandoff()).toBeUndefined();
    sessionStorage.setItem(HANDOFF_KEY, "{nope");
    expect(takeHandoff()).toBeUndefined();
  });

  it("does nothing, without failing, when the browser blocks storage", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(() => saveHandoff(h)).not.toThrow();
    expect(takeHandoff()).toBeUndefined();
  });
});

describe("answers without AI: matching", () => {
  it("splits words on '&' and other marks, keeps $, drops plural s from words longer than four letters", () => {
    expect(tokens("isa&zebras")).toEqual(expect.arrayContaining(["isa", "zebra"]));
    expect(tokens("kiwis dogs")).toEqual(["kiwi", "dogs"]);
    expect(tokens("$1,299")).toContain("$1");
  });

  it("keywords count most, then question words, then answer words, and two points are needed", () => {
    const facts = [
      { question: "bravo", answer: "first fact" },
      { question: "alpha", answer: "second fact", keywords: ["bravo"] },
      { question: "kilo", answer: "charlie delta echo foxtrot" },
      { question: "kilo", answer: "later twin" },
    ];
    expect(answerFromSite("bravo", facts).text).toBe("second fact");
    expect(answerFromSite("kilo", facts).text).toBe("charlie delta echo foxtrot");
    expect(answerFromSite("charlie delta echo foxtrot", facts)).toEqual({
      text: "charlie delta echo foxtrot",
      matched: true,
    });
    expect(answerFromSite("charlie delta", facts)).toEqual({ text: NO_MATCH_TEXT, matched: false });
    expect(answerFromSite("golf hotel india juliet", facts)).toEqual({
      text: NO_MATCH_TEXT,
      matched: false,
    });
    expect(answerFromSite("stryker", [{ question: "zulu", answer: "x" }]).matched).toBe(false);
  });

  it("reads only the first 500 characters of a question", () => {
    const facts = [{ question: "pricing", answer: "the price" }];
    expect(answerFromSite("pricing", facts).matched).toBe(true);
    expect(answerFromSite("x".repeat(500) + " pricing", facts).matched).toBe(false);
  });
});
