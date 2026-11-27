// Behaviour of the Advisor engine over several turns: memory, follow-ups, totals, hand-off.
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Engine, FLAGS, initialState, type AdvisorState } from "@/lib/advisor-engine/engine";
import { parseLibrary } from "@/lib/advisor-engine/library";
import { DATA_CHAT } from "@/lib/advisor-engine/data-chat";
import { DATA_FIT } from "@/lib/advisor-engine/data-fit";
import { DATA_HOW } from "@/lib/advisor-engine/data-how";
import { DATA_PRICE } from "@/lib/advisor-engine/data-price";
import { DATA_SERVICES } from "@/lib/advisor-engine/data-services";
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
    // head H2 (M17): the reply states the published starting price and that a team has no flat price
    expect(last.text).toMatch(/from \$1,299 a month for one dedicated caller/i);
    expect(last.text).toMatch(/no flat price/i);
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
    // "N callers" no longer ends on a question (head H4: the team scopes more callers), so this uses the business-type one
    const first = talk("i run a brokerage");
    expect(first.last.text.trim().endsWith("?")).toBe(true);
    const next = engine.respond(first.state, "yes");
    expect(next.reply.band).toBe("answer");
    expect(next.reply.intents[0]).toBe("price.base");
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

  it("shows no dollar amount but $1,299 for any caller count when C-26 is off (head H4: 5, 6, 12 and 50 callers)", () => {
    FLAGS.seatTotals = false;
    for (const m of ["5 callers", "6 callers", "12 callers", "50 callers", "how much for 7 callers?", "we need 2 to 4 callers"]) {
      const { last } = talk(m);
      expect(last.text, m).not.toMatch(/\$(?!1,299\b)\d/);
      expect(last.text, m).toContain("from $1,299");
    }
  });

  it("no reply the library can show says calls are recorded, drops 'from', or carries a glued line (head H3, H5, H12)", () => {
    const bad =
      /callers? record conversations|records? (?:useful )?conversations|record(?:s|ed)? (?:the |all )?calls\b|calls are recorded|\$1,299 (?:per|for each|is the monthly price per) (?:dedicated )?caller|cold calling is \$1,299|same (?:monthly|per-caller) rate|multiply by the number of callers|each added caller is the same|\.- /i;
    const shown = parseLibrary([DATA_CHAT, DATA_FIT, DATA_HOW, DATA_PRICE, DATA_SERVICES]).flatMap((i) =>
      i.variants.filter((v) => !v.when.some((c) => c.key === "n")).map((v) => i.id + ": " + v.text),
    );
    expect(shown.length).toBeGreaterThan(150);
    expect(shown.filter((t) => bad.test(t))).toEqual([]);
  });

  it("drops the 10,000 records allowance when the C-20 switch is off", () => {
    expect(talk("how many records do i get each month").last.text).toContain("10,000");
    FLAGS.records = false;
    const { last } = talk("how many records do i get each month");
    expect(last.text).not.toContain("10,000");
    expect(last.text).toMatch(/confirmed with you/);
  });

  it("ships with the unapproved claims switched off (client logos approved by the owner, 2026-11-27)", () => {
    expect(CLAIMS).toEqual({ clientLogos: true, recordsAllowance: false, seatTotals: false });
  });

  it("uses no server call: the engine is plain synchronous code", () => {
    const r = engine.respond(initialState(), "what services do you offer");
    expect(r.reply.band).toBe("answer");
    expect(r.reply.intents[0]).toBe("svc.overview");
  });
});
