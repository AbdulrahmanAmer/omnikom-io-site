// The card's first buttons and the guided-flow buttons are the pack's own words (src/lib/advisor/entry.ts), and the engine entry answers
// as the pack says. The card keeps the three first buttons as a constant (it must show them before the engine chunk has loaded):
// this test holds that constant equal to the pack.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { advisor, enquiryChoices, faqChoices } from "@/lib/advisor/entry";

const pack = JSON.parse(
  readFileSync(join(__dirname, "..", "lib", "advisor", "packs", "omnikom-io", "pack.json"), "utf8"),
) as { script: { faqChoices: string[] }; routing: { enquiryChoices: string[] } };
const card = readFileSync(join(__dirname, "..", "components", "assistant-card.tsx"), "utf8");

describe("advisor entry", () => {
  it("takes its buttons from the pack", () => {
    expect(faqChoices).toEqual(pack.script.faqChoices);
    expect(enquiryChoices).toEqual(pack.routing.enquiryChoices);
  });
  it("the card's constant first buttons equal the pack's faqChoices", () => {
    for (const choice of pack.script.faqChoices) expect(card).toContain(JSON.stringify(choice));
  });
  it("answers a pack question as the pack says", () => {
    const { reply } = advisor.engine.respond(
      advisor.initialState(),
      "What does cold calling cost?",
    );
    expect(reply.intents).toEqual(["price.base"]);
    expect(reply.text).toContain("starts from $1,299 a month for one dedicated caller");
  });
  it("has no answer engine left in the site's own code", () => {
    expect(card).not.toContain("advisor-engine");
    expect(card).not.toContain("helper-routing");
  });
});
