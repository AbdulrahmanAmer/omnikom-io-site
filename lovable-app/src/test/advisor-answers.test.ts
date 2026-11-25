import { describe, expect, it } from "vitest";

import { answerFromSite, NO_MATCH_TEXT } from "@/lib/advisor-answers";
import { advisorFacts } from "@/lib/helper-knowledge.server";

const ask = (q: string) => answerFromSite(q, advisorFacts);

describe("Omnikom Advisor answers without AI", () => {
  it("answers price questions with the one-caller starting price", () => {
    for (const q of ["How much does it cost?", "what's your pricing", "monthly fee?"]) {
      const a = ask(q);
      expect(a.matched, q).toBe(true);
      expect(a.text, q).toContain("$1,299 per month for one dedicated caller");
    }
  });
  it("answers what is included", () => {
    expect(ask("What is included?").text).toContain("10,000 skip-traced records");
  });
  it("lists the services", () => {
    const a = ask("What services do you offer?");
    expect(a.text).toMatch(/four managed services/);
  });
  it("answers the CRM question from the FAQ", () => {
    const a = ask("Do I have to replace my CRM?");
    expect(a.matched).toBe(true);
    expect(a.text.toLowerCase()).toContain("crm");
  });
  it("says what it can help with when nothing matches", () => {
    expect(ask("what's the weather in Paris")).toEqual({ text: NO_MATCH_TEXT, matched: false });
    expect(ask("")).toEqual({ text: NO_MATCH_TEXT, matched: false });
  });
});
