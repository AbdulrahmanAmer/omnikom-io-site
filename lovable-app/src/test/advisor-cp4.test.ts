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

describe("head CP4 H9: follow-ups read the conversation", () => {
  const talk = (lines: string[]) => {
    const engine = getEngine();
    let out = engine.respond(initialState(), lines[0] ?? "");
    for (const line of lines.slice(1)) out = engine.respond(out.state, line);
    return out.reply;
  };
  it.each([[["what is the production team","and how much?"],"price.team"],[["can you handle ISA follow-up","how much then"],"price.other_services"],[["what marketing do you do","ok, the fee?"],"price.other_services"]] as Array<[string[], string]>)("a bare price question after a service topic (%j) answers that service's price: %s", (lines, id) => {
    expect(talk(lines).intents).toEqual([id]);
  });
  it.each([[["tell me about cold calling","so how much would it be?"]],[["what is the production team","how much for 3 callers"]]] as Array<[string[]]>)("cold calling, or a price question that names more (%j), is not a team or other-service price", (lines) => {
    const ids = talk(lines).intents;
    expect(ids).not.toContain("price.team");
    expect(ids).not.toContain("price.other_services");
  });
  it("a bare price question with no topic is the starting price", () => {
    expect(ask("what's the cost?").intents).toEqual(["price.base"]);
  });
  it.each([[["how much is one caller","what about for 3 callers","4"]],[["how much is one caller","what about for 3 callers","6 callers then"]]] as Array<[string[]]>)("a number after a caller-count price question (%j) fills the caller count", (lines) => {
    const reply = talk(lines);
    expect(reply.intents).toEqual(["slot.callers"]);
    expect(reply.text).toMatch(/^Got it, /);
  });
  it.each([[["do you record the calls","what about states where both sides must agree to recording?"]]] as Array<[string[]]>)("a new question that lands on the same answer (%j) is not marked as a repeat", (lines) => {
    const reply = talk(lines);
    expect(reply.text).not.toMatch(/^To repeat:/);
    expect(reply.text).toContain("Callers document seller conversations");
  });
  it.each([[["do you record the calls","do you record the calls"]]] as Array<[string[]]>)("the same question twice (%j) still says it is a repeat", (lines) => {
    expect(talk(lines).text).toMatch(/^To repeat:/);
  });
});

describe("head CP4 H13: a message in Spanish gets the English-only line and the link", () => {
  const EN = "Omnikom works with US real estate markets, in English.";
  it.each(["¿Ofrecen llamadas en español?","hola, se habla español aquí?"])("asking about Spanish (%s) is who.international, with the link", (text) => {
    const reply = ask(text);
    expect(reply.intents).toEqual(["who.international"]);
    expect(reply.text).toContain(EN);
    expect(reply.showContactLink).toBe(true);
  });
  it.each(["Hola, ¿cuánto cobran por mes?","Necesito ayuda con mi equipo","quiero más vendedores en Houston"])("any other Spanish message (%s) gets the English-only line and the link", (text) => {
    const reply = ask(text);
    expect(reply.text).toContain(EN);
    expect(reply.showContactLink).toBe(true);
  });
  it.each(["do you call in spanish"])("the English question (%s) keeps its answer", (text) => {
    expect(ask(text).intents).toEqual(["who.international"]);
  });
  it("an English message nobody can read keeps the usual fallback", () => {
    expect(ask("zqxv blorf wint").text).not.toContain(EN);
  });
});
