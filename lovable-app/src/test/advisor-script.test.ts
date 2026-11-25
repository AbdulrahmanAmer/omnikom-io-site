import { describe, expect, it } from "vitest";

import { getScriptedReply, type AssistantProgress } from "@/lib/advisor-script";

const idle: AssistantProgress = { flow: "idle", step: 0 };

/** Walks a flow by feeding each answer to the reply before it. */
function walk(inputs: string[]) {
  let progress = idle;
  const replies = inputs.map((input) => {
    const reply = getScriptedReply(input, progress);
    progress = reply.progress;
    return reply;
  });
  return replies;
}

describe("Omnikom Advisor scripted flows", () => {
  it("starts the cold-calling guide when visitors choose to find more sellers", () => {
    const reply = getScriptedReply("Find more sellers", idle);
    expect(reply.text).toContain("dedicated, managed real estate callers");
    expect(reply.progress).toMatchObject({ flow: "cold-calling", step: 1 });
  });

  it("quotes only the one-caller starting price, never a multiplied total", () => {
    const reply = getScriptedReply("pricing for two callers", idle);
    expect(reply.text).toContain("$1,299 per month for one dedicated caller");
    expect(reply.text).not.toContain("$2,598");
  });

  it("finishes the cold-calling flow with a form handoff carrying the answers", () => {
    const replies = walk([
      "Find more sellers",
      "Brokerage",
      "Dallas, Texas",
      "Two to four callers",
    ]);
    const last = replies.at(-1)!;
    expect(last.showContactLink).toBe(true);
    expect(last.handoff).toEqual({
      interest: "cold-calling",
      businessType: "brokerage",
      markets: "Dallas, Texas",
      notes: "From Omnikom Advisor. Callers: Two to four callers.",
    });
    expect(last.progress).toEqual(idle);
  });

  it("finishes the production-team flow with its own handoff", () => {
    const last = walk(["Build a complete team", "5 or more", "Phoenix"]).at(-1)!;
    expect(last.handoff).toMatchObject({ interest: "production-team", markets: "Phoenix" });
    expect(last.handoff?.notes).toContain("Team size: 5 or more");
  });

  it("finishes the support flow and maps investors to the form's value", () => {
    const last = walk([
      "Follow up with leads",
      "Several functions",
      "Investor or acquisition company",
      "Florida",
    ]).at(-1)!;
    expect(last.handoff).toMatchObject({
      interest: "not-sure",
      businessType: "investor",
      markets: "Florida",
    });
  });

  it("offers the form to visitors who ask for a person, without promising a booking", () => {
    const reply = getScriptedReply("Talk to a person", idle);
    expect(reply.showContactLink).toBe(true);
    expect(reply.handoff?.interest).toBe("production-team");
    expect(reply.text).toMatch(/Get Started form/);
    expect(reply.text).not.toMatch(/book(ed|ing)?\b/i);
  });

  it("never uses demo or preview wording in any reply", () => {
    const paths = [
      ["Find more sellers", "Agent team", "Austin", "Not sure"],
      ["Build a complete team", "Just me", "Ohio"],
      ["Marketing & transactions", "One function", "Wholesaler", "Georgia"],
      ["Talk to someone"],
      ["Ask another question"],
      ["something unrelated"],
      ["crm"],
      ["guarantee"],
    ];
    for (const path of paths) {
      for (const reply of walk(path)) {
        expect(reply.text).not.toMatch(
          /demo|preview|not (be )?sent|nothing .* saved|placeholder|—/i,
        );
      }
    }
  });
});
