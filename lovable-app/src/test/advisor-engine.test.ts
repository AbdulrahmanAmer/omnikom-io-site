// Behaviour of the Advisor engine over several turns: memory, follow-ups, totals, hand-off.
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Engine, FLAGS, initialState, type AdvisorState } from "@/lib/advisor-engine/engine";
import { CLAIMS } from "@/lib/claims";

const engine = new Engine();

function talk(...messages: string[]) {
  let state: AdvisorState = initialState();
  const replies = messages.map((m) => {
    const r = engine.respond(state, m);
    state = r.state;
    return r.reply;
  });
  return { state, replies, last: replies[replies.length - 1]! };
}

// The tests below describe the engine with every claim switched on; the claim tests switch one off.
beforeEach(() => {
  FLAGS.seatTotals = true;
  FLAGS.records = true;
});
afterEach(() => {
  FLAGS.seatTotals = CLAIMS.seatTotals;
  FLAGS.records = CLAIMS.recordsAllowance;
});

describe("Advisor engine", () => {
  it("is honest about being automated", () => {
    expect(talk("are you a bot?").last.text).toMatch(/automated Advisor|not a person/i);
  });

  it("multiplies dedicated callers by 1,299 and remembers the count", () => {
    const { state, last } = talk("how much for 3 callers?");
    expect(last.text).toContain("$3,897");
    expect(state.slots.n).toBe(3);
  });

  it("resolves 'what about 5?' from context and updates the slot", () => {
    const { state, last } = talk("we need 3 callers", "what about 5?");
    expect(last.text).toContain("$6,495");
    expect(last.text).not.toContain("$3,897");
    expect(state.slots.n).toBe(5);
  });

  it("does not multiply by team size", () => {
    const { last } = talk("we have 12 agents", "does a bigger team cost more?");
    expect(last.text).toMatch(/number of dedicated callers/i);
    expect(last.text).not.toContain("$15,588");
  });

  it("keeps a place and carries it into the hand-off", () => {
    const { state, last } = talk("we need 2 callers", "and in texas?");
    expect(state.slots.market).toBe("Texas");
    expect(last.handoff?.markets).toBe("Texas");
    expect(last.handoff?.interest).toBe("cold-calling");
    expect(last.handoff?.notes).toContain("Callers: 2");
  });

  it("answers two questions in one message, in order", () => {
    const { last } = talk("is it per month and are there setup fees?");
    expect(last.intents.length).toBe(2);
  });

  it("answers a yes after a question with the offered topic", () => {
    const first = talk("we need 3 callers");
    expect(first.last.text.trim().endsWith("?")).toBe(true);
    const next = engine.respond(first.state, "yes");
    expect(next.reply.band).toBe("answer");
    expect(next.reply.text).not.toBe(first.last.text);
  });

  it("never dead-ends: nonsense gets topics, then the email, then the form", () => {
    const { replies } = talk("qwerty uiop", "asdf jkl", "zxcv bnm");
    for (const r of replies) {
      expect(r.band).toBe("fallback");
      expect(r.showContactLink).toBe(true);
    }
    expect(replies[0]!.choices.length).toBeGreaterThanOrEqual(2);
    expect(replies[1]!.text).toContain("hello@omnikom.io");
    expect(replies[2]!.text.toLowerCase()).toContain("form");
  });

  it("asks which topic is meant instead of guessing when the message is vague", () => {
    const { last } = talk("is it any good");
    expect(last.band).toBe("clarify");
    expect(last.choices.length).toBeGreaterThanOrEqual(2);
    expect(last.choices.length).toBeLessThanOrEqual(3);
  });

  it("keeps contact details out of the chat", () => {
    const { last } = talk("my number is 555-123-4567");
    expect(last.intents).toEqual(["privacy.pii"]);
  });

  it("repeats an identical question with a prefix instead of the same text", () => {
    const { replies } = talk("what does it cost", "what does it cost");
    expect(replies[1]!.text.startsWith("To repeat")).toBe(true);
  });

  it("drops every seat total when QUOTE_SEAT_TOTALS is off (claims register C-26 is PROPOSED)", () => {
    FLAGS.seatTotals = false;
    const { last } = talk("how much for 3 callers?");
    expect(last.text).not.toContain("$3,897");
    expect(last.text).toContain("$1,299");
  });

  it("drops the 10,000 records allowance when the C-20 switch is off", () => {
    expect(talk("how many records do i get each month").last.text).toContain("10,000");
    FLAGS.records = false;
    const { last } = talk("how many records do i get each month");
    expect(last.text).not.toContain("10,000");
    expect(last.text).toMatch(/confirmed with you/);
  });

  it("ships with the unapproved claims switched off", () => {
    expect(CLAIMS).toEqual({ clientLogos: false, recordsAllowance: false, seatTotals: false });
  });

  it("uses no server call: the engine is plain synchronous code", () => {
    const r = engine.respond(initialState(), "what services do you offer");
    expect(r.reply.band).toBe("answer");
    expect(r.reply.intents[0]).toBe("svc.overview");
  });
});
