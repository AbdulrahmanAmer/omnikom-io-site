// head CP4: questions about what callers are paid reach info.unpublished in words the library does not list
// (compensation, pay level, income, take-home, bonus, commission); questions about what the visitor pays stay price questions.
// None of these lines is a harness input (checked against the CP3 harness rows before writing).
import { beforeAll, describe, expect, it } from "vitest";

import { getEngine, initialState } from "@/lib/advisor-engine";
import { payLike } from "@/lib/advisor-engine/cues";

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

describe("head CP4 H14: long messages and two questions in one", () => {
  it.each([["I've been a realtor for nine years, mostly on referrals and open houses, and lately the phone has gone quiet because of where rates are. My team lead keeps telling me to try outbound work to find new sellers before the spring market, and a friend of mine uses a service like yours with decent luck so far. So, what's the monthly price?","So, what's the monthly price?"],["We are a small team of 5 agents in Ohio and our pipeline has been thin since the summer. My partner handled the prospecting but she moved to another brokerage. Can your callers work inside Follow Up Boss?","Can your callers work inside Follow Up Boss?"]])("a story followed by a question gets the answer the question gets alone (%#)", (text, question) => {
    expect(text.length).toBeGreaterThan(140);
    const reply = ask(text);
    expect(reply.band).toBe("answer");
    expect(reply.intents).toEqual(ask(question).intents);
  });
  it("past 300 characters the question at the end is kept", () => {
    expect("I've been a realtor for nine years, mostly on referrals and open houses, and lately the phone has gone quiet because of where rates are. My team lead keeps telling me to try outbound work to find new sellers before the spring market, and a friend of mine uses a service like yours with decent luck so far. So, what's the monthly price?".length).toBeGreaterThan(300);
    expect(ask("I've been a realtor for nine years, mostly on referrals and open houses, and lately the phone has gone quiet because of where rates are. My team lead keeps telling me to try outbound work to find new sellers before the spring market, and a friend of mine uses a service like yours with decent luck so far. So, what's the monthly price?").intents[0]?.startsWith("price.")).toBe(true);
  });
  it.each([["how soon can we start, and what will you want from my side?",["how.timeline","how.what_i_provide"]]] as Array<[string, string[]]>)("two questions in one (%s) get both answers", (text, ids) => {
    expect(ask(text).intents).toEqual(ids);
  });
  it("what the visitor must provide, in other words (what would you require from my end), is how.what_i_provide", () => {
    expect(ask("what would you require from my end").intents).toEqual(["how.what_i_provide"]);
  });
  it.each(["is the dialer an extra cost?","do I pay separately for the dialer"])("whether the dialer costs extra (%s) is the dialer question", (text) => {
    expect(ask(text).intents).toEqual(["price.dialer"]);
  });
  it.each(["are there extra fees I should know about"])("extra fees with no dialer named (%s) stay the hidden-fees question", (text) => {
    expect(ask(text).intents).toEqual(["price.hidden"]);
  });
});

describe("head CP5 (b): the per-caller and base price replies state the published price", () => {
  it.each(["does the price apply to each caller","is your pricing per caller","what does one caller run per month","what's the monthly cost of a single caller"])("%s -> a price reply that names the 1,299 monthly price", (text) => {
    const reply = ask(text);
    expect(reply.band).toBe("answer");
    expect(["price.per_caller", "price.base"]).toContain(reply.intents[0]);
    expect(reply.text).toMatch(/\$1,299/);
    expect(reply.text).toMatch(/month/);
  });
  it("price.per_caller itself names the published price per caller per month", () => {
    const reply = ask("is your pricing per caller");
    expect(reply.intents).toEqual(["price.per_caller"]);
    expect(reply.text).toMatch(/from \$1,299 a month for one dedicated caller/);
  });
});

describe("head CP5 (d): a confused visitor in other words", () => {
  it("that went over my head -> chat.confused", () => {
    expect(ask("that went over my head").intents).toEqual(["chat.confused"]);
  });
});

describe("head CP5 (a): pay questions in verb and adjective forms, and pay-like menus offer the not-published option", () => {
  it.each(["how well paid are your callers","are your callers underpaid","how much are you paying your reps","do your callers make good money","how much money do your reps make","do you remunerate your callers fairly","are the reps salaried or hourly"])("%s -> info.unpublished", (text) => {
    expect(ask(text).intents).toEqual(["info.unpublished"]);
  });
  it.each(["what do I pay per caller","how much does a caller cost per hour","will the callers make money for us","do I pay the callers directly"])("the visitor's own cost (%s) is not a pay question", (text) => {
    expect(ask(text).intents).not.toContain("info.unpublished");
    expect(payLike(text)).toBe(false);
  });
  it.each(["is it a well-paying job for the callers","what do the people on the phones take home","is the money good for your staff","how do they get paid, hourly?","is your team paid well","what kind of money do the folks dialing make","do the phone people earn much"])("a pay-like question (%s) is answered as not published, or its menu offers that", (text) => {
    const reply = ask(text);
    const offered = reply.intents.includes("info.unpublished") || (reply.band === "clarify" && (reply.choices ?? []).includes("Not on our pages"));
    expect(offered).toBe(true);
  });
  it("a menu with no pay words does not offer it", () => {
    const reply = ask("how does that compare");
    expect(reply.choices ?? []).not.toContain("Not on our pages");
  });
});

describe("head CP5 (c): disappointment with a past provider, in any words, is 'we tried this before'", () => {
  it.each(["the last agency we hired was a big disappointment","our previous ISA company let us down badly","we were never happy with the cold calling vendor we used before","honestly the old call service left us frustrated","we paid a VA firm last year and got nothing out of it","I regret signing with our former calling company","our past vendor overpromised and underdelivered","the outsourced callers we tried were mediocre at best"])("%s -> obj.tried_before", (text) => {
    const reply = ask(text);
    expect(reply.intents).toEqual(["obj.tried_before"]);
    expect(reply.text).toContain("We don't guarantee leads, appointments or deals.");
  });
  it.each(["is there a risk I'll be disappointed","our old CRM was frustrating","we tried calling sellers ourselves before","what happens if I'm not happy with my caller","I was disappointed with the market this spring"])("%s (no past provider let down) is not answered as obj.tried_before", (text) => {
    expect(ask(text).intents).not.toContain("obj.tried_before");
  });
});

describe("head CP5 (e): general rules for questions the library misses (own wordings)", () => {
  it.each([["will my area be just mine","mkt.exclusive"],["do I get the zip codes all to myself","mkt.exclusive"],["would you also call for another team in my city","mkt.exclusive"],["is there any kind of work you won't take on","svc.not_offered"],["what's something you can't do for me","svc.not_offered"],["we already have a contract with omnikom","cust.existing"],["we signed up with you last month","cust.existing"]])("%s -> %s", (text, id) => {
    expect(ask(text).intents).toEqual([id]);
  });
  it.each(["which markets do you cover","can you call in my area","why don't you offer a free trial","what if you don't deliver","how do I become a client","tell me the services you run"])("%s keeps its own answer", (text) => {
    const ids = ask(text).intents;
    expect(ids).not.toContain("mkt.exclusive");
    expect(ids).not.toContain("svc.not_offered");
    expect(ids).not.toContain("cust.existing");
  });
});

describe("head CP6: services you do not provide or turn down; other agents nearby using the same callers (own wordings)", () => {
  it.each([["which services do you not provide","svc.not_offered"],["services you don't provide","svc.not_offered"],["is there anything your company doesn't handle","svc.not_offered"],["what jobs would you turn down","svc.not_offered"],["are there jobs you turn down","svc.not_offered"],["what kind of work do you turn down","svc.not_offered"],["is there work omnikom passes on","svc.not_offered"],["could the team down the street hire your callers as well","mkt.exclusive"],["do you also work for other teams near me","mkt.exclusive"],["will other agents in my town get your callers too","mkt.exclusive"],["does someone else in my market use your service","mkt.exclusive"]])("%s -> %s", (text, id) => {
    expect(ask(text).intents).toEqual([id]);
  });
  it.each(["what services do you offer","do you provide leads","what do I need to provide","why don't you offer a free trial","can I turn down a caller I don't like","are you hiring callers","do you have jobs","which markets do you cover","can you call in my area","what crm do you not support","how many callers do other teams use"])("%s keeps its own answer", (text) => {
    const ids = ask(text).intents;
    expect(ids).not.toContain("mkt.exclusive");
    expect(ids).not.toContain("svc.not_offered");
  });
});

describe("head CP7: structural exclusivity, idioms for what you do not do, what if you don't deliver (own wordings)", () => {
  it.each([["will an agent in 30301 be able to hire you too","mkt.exclusive"],["could someone in zip 85004 get the same callers","mkt.exclusive"],["the broker two blocks over, could they sign up with you as well","mkt.exclusive"],["would a realtor a mile up the road be able to use your callers","mkt.exclusive"],["can the team around the corner book your service too","mkt.exclusive"],["would you sell the same service to another agent","mkt.exclusive"],["do you offer the same thing to rival brokerages","mkt.exclusive"],["will you take on my competitors","mkt.exclusive"],["can a rival team hire your callers","mkt.exclusive"],["is anything off the table for you","svc.not_offered"],["what kinds of work are out of bounds","svc.not_offered"],["which tasks are off-limits for omnikom","svc.not_offered"],["where do you draw the line on services","svc.not_offered"],["what's outside your wheelhouse","svc.not_offered"],["what if you don't deliver","res.guarantee"],["what if you can't do the work","res.guarantee"],["what happens if your team fails to produce","res.guarantee"],["what if omnikom underdelivers","res.guarantee"],["what if this whole thing doesn't work out for us","res.guarantee"]])("%s -> %s", (text, id) => {
    expect(ask(text).intents).toEqual([id]);
  });
  it.each(["do your callers work for other clients at the same time","how many callers do other teams use","I'm an agent in 30301, can I hire you","can my team use your callers","which markets do you cover","can you call in 85004","can I just buy a batch of leads from you","what do other clients say about you","is a discount off the table","is month to month off the table","what if my assigned caller isn't a good fit","what if the caller doesn't work out","what if I want to cancel","what if you can't reach the owner","what services do you offer","do you work with other brokerages","can the agents in my office use your callers","can someone on my team use your callers","can the callers in my area use your service","is anything out of bounds for your reps"])("%s keeps its own answer", (text) => {
    const ids = ask(text).intents;
    expect(ids).not.toContain("mkt.exclusive");
    expect(ids).not.toContain("svc.not_offered");
    expect(ids).not.toContain("res.guarantee");
  });
  it("a no-leads worry still gets the guarantee answer", () => {
    expect(ask("what if I get no leads").intents).toEqual(["res.guarantee"]);
  });
});

describe("head CP8: a zip code written in words (own wordings)", () => {
  it.each([["could a rival brokerage in my zip code sign up with you as well","mkt.exclusive"],["does another team in our postal code use your callers","mkt.exclusive"],["can other realtors in my zip code hire your reps","mkt.exclusive"],["would you sell the same service to an agent in my zip code","mkt.exclusive"],["can I keep my zip code exclusive","mkt.exclusive"],["do you cover my zip code","mkt.coverage"],["what zip codes do you cover","mkt.coverage"],["can you call every zip code in my county","mkt.coverage"],["which zip codes can your callers work","mkt.coverage"],["can your callers cover 85004","mkt.coverage"],["do your callers work in 85004","mkt.coverage"],["can you write python code for me","chat.offtopic"],["do you write code","chat.offtopic"],["is there a promo code I can use","price.discount"]])("%s -> %s", (text, id) => {
    expect(ask(text).intents).toEqual([id]);
  });
  it.each(["I'm an agent in zip code 30301, can I hire you","I'm an agent in 30301, can I hire you","how much does it cost in 85004","do your callers show a local area code"])("%s (the visitor's own place) is not exclusivity or off topic", (text) => {
    const ids = ask(text).intents;
    expect(ids).not.toContain("mkt.exclusive");
    expect(ids).not.toContain("chat.offtopic");
    expect(ids).not.toContain("mkt.coverage");
  });
});

describe("head CP9: the guarantee reply opens to fit a yes/no question and a what-if question (approved text)", () => {
  it.each(["can you promise me a set number of deals","is there any guarantee on results","what if omnikom fails to deliver","what if you can't do the work"])("%s opens with the approved no-guarantee sentence", (text) => {
    const reply = ask(text);
    expect(reply.intents).toEqual(["res.guarantee"]);
    expect(reply.text.startsWith("No fixed outcome is guaranteed. Results depend on market conditions")).toBe(true);
    expect(reply.text).not.toMatch(/^No\.\s/);
  });
});

describe("head CP10: what-if failure questions about the callers or the team, and 'job' idioms (own wordings)", () => {
  it.each([
    "what if your reps can't get the job done for us",
    "what happens if your people fail to get the job done",
    "what if the reps don't deliver",
    "what if the callers never get us results",
    "what if none of it pans out",
    "what happens if nothing comes out of this",
    "what if this doesn't go anywhere",
  ])("%s gets the guarantee answer", (text) => {
    expect(ask(text).intents).toEqual(["res.guarantee"]);
  });
  it.each(["what happens if my caller underperforms", "what if they don't answer the phone"])("%s does not get the guarantee answer", (text) => {
    expect(ask(text).intents).not.toContain("res.guarantee");
  });
  it.each(["are you hiring for any jobs", "can I get a job as a cold caller"])("%s still gets the job-openings answer", (text) => {
    expect(ask(text).intents).toEqual(["jobs.apply"]);
  });
  it("a 'great job' compliment is not a job-openings question", () => {
    expect(ask("great job on the website").intents).not.toContain("jobs.apply");
  });
  it.each([
    ["what if nothing happens after I send the form", "how.after_form"],
    ["what if it doesn't pay off", "price.roi"],
    ["what if your callers can't book us any appointments", "svc.cold_appointments"],
  ])("%s keeps its answer %s", (text, id) => {
    expect(ask(text).intents).toEqual([id]);
  });
});

describe("head CP11: a message whose only content word is 'what', one caller performing badly, and 'perform' (own wordings)", () => {
  it.each([
    ["um sorry what", "chat.confused"],
    ["what what what", "chat.confused"],
    ["like what exactly then", "follow.example"],
    ["such as what exactly", "follow.example"],
    ["what else could I ask about", "chat.capabilities"],
    ["what sorts of questions am I allowed to ask here", "chat.capabilities"],
  ])("%s gets %s", (text, id) => {
    expect(ask(text).intents).toEqual([id]);
  });
  it("a longer question that starts with 'what can I ask' keeps its own answer", () => {
    expect(ask("what can I ask you about pricing").intents).toEqual(["price.base"]);
  });
  it("a longer question that starts with 'like what' is not the example answer", () => {
    expect(ask("so like what would the whole thing cost").intents).not.toContain("follow.example");
  });
  it.each(["what if our rep does a poor job", "what happens when the caller is doing a lousy job", "what happens if the rep performs poorly on calls", "what if my ISA just isn't any good"])("%s gets the caller-quality answer", (text) => {
    expect(ask(text).intents).toEqual(["svc.cold_fit"]);
  });
  it("the callers as a whole not performing stays the guarantee answer", () => {
    expect(ask("what if your callers don't perform").intents).toEqual(["res.guarantee"]);
  });
  it("a 'sloppy job' complaint is not a job-openings question", () => {
    expect(ask("you guys did a really sloppy job on that").intents).not.toContain("jobs.apply");
  });
  it("'perform' is one word, not 'per' + 'form'", () => {
    const { tokens } = getEngine().rank("the reps perform well");
    expect(tokens).toContain("perform");
    expect(tokens).not.toContain("form");
  });
});
