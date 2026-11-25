// head CP4: questions about what callers are paid reach info.unpublished in words the library does not list
// (compensation, pay level, income, take-home, bonus, commission); questions about what the visitor pays stay price questions.
// None of these lines is a harness input (checked against the CP3 harness rows before writing).
import { beforeAll, describe, expect, it } from "vitest";

import { getEngine, initialState } from "@/lib/advisor-engine";

const ask = (text: string) => getEngine().respond(initialState(), text).reply;

// building the engine takes seconds under a full parallel run: do it once, outside the 5 s per-test limit
beforeAll(() => {
  getEngine();
}, 60000);

describe("general rules added for head CP4 H1", () => {
  it.each(["heyyy folks","hello there omnikom crew","hiiii everyone"])("a greeting-only message (%s) is a greeting", (text) => {
    expect(ask(text).intents).toEqual(["chat.greeting"]);
  });
  it.each(["are the reps based in india","is your calling team offshore","do you use overseas callers"])("where the callers are based (%s) is the caller-location question", (text) => {
    expect(ask(text).intents).toEqual(["svc.cold_location"]);
  });
  it.each(["we're based in mexico","our team is in india","do you work outside the united states"])("the visitor's own location (%s) stays who.international", (text) => {
    expect(ask(text).intents).toEqual(["who.international"]);
  });
  it.each([["tell me about stage three","how.step3"],["what is phase 2","how.step2"]])("%s reads stage/phase as a step", (text, step) => {
    expect(ask(text).intents).toEqual([step]);
  });
});

describe("head CP4 H11: competitors by name, and 'we tried this before'", () => {
  it.each(["how is omnikom different from ylopo","smith.ai or you?","would you beat vulcan 7"])("%s -> cmp.competitor, with what the service includes", (text) => {
    const reply = ask(text);
    expect(reply.intents).toEqual(["cmp.competitor"]);
    expect(reply.text).toContain("$1,299 a month");
  });
  it.each(["why use you when I could hire someone myself with batchdialer"])("%s stays the in-house question", (text) => {
    expect(ask(text).intents).toEqual(["cmp.inhouse"]);
  });
  it.each(["can it connect to mojo"])("%s is a tools question, not a comparison", (text) => {
    expect(ask(text).intents).not.toContain("cmp.competitor");
  });
  it.each(["we got burned by an outsourced ISA last year","we used a VA in the past and it failed","our old calling service was a total waste"])("%s -> obj.tried_before", (text) => {
    const reply = ask(text);
    expect(reply.intents).toEqual(["obj.tried_before"]);
    expect(reply.text).toContain("We don't guarantee leads, appointments or deals.");
  });
  it.each(["we tried calling sellers ourselves before"])("%s (no bad outcome) is not obj.tried_before", (text) => {
    expect(ask(text).intents).not.toContain("obj.tried_before");
  });
});

describe("pay questions in other words (head CP4)", () => {
  it.each([
    "what kind of compensation do your callers receive",
    "what's the pay level for your callers",
    "how much income does a caller bring home",
    "what's a caller's take-home pay",
    "do your reps work on commission",
    "are your callers paid fairly",
    "how well are the cold callers paid",
    "what does a rep earn in a year",
    "what are the pay rates for your callers",
    "do callers get bonuses",
    "what do you pay the people making the calls",
    "pay scale for callers",
    "what is the income of your callers",
    "how much does omnikom pay its callers",
    "are your reps paid hourly or on commission",
    "what's the starting pay for a caller",
    "how are your callers compensated",
    "what salary bracket are your callers in"
  ])("%s -> info.unpublished", (text) => {
    const reply = ask(text);
    expect(reply.band).toBe("answer");
    expect(reply.intents).toEqual(["info.unpublished"]);
    expect(reply.showContactLink).toBe(true);
  });

  it.each([
    "how much do I pay per caller",
    "what will I pay",
    "how much does a caller cost",
    "what's your hourly rate",
    "do you charge a commission",
    "how do I pay",
    "what am I paying for",
    "is it pay per lead",
    "can I pay monthly",
    "how many calls does a caller make a day",
    "will this increase my income",
    "how much for 3 callers",
    "do you get paid per appointment",
    "what's the price per caller per hour"
  ])("%s stays a price or service question", (text) => {
    expect(ask(text).intents).not.toContain("info.unpublished");
  });
});
