// head CP4 step 2: the go-ahead link follows the service the visitor named.
// A cold-calling go-ahead goes to /get-started?interest=cold-calling; production-team only when no service is known.
import { describe, expect, it } from "vitest";

import { getEngine, initialState, type AdvisorState, type EngineReply } from "@/lib/advisor-engine";
import { DATA_CHAT } from "@/lib/advisor-engine/data-chat";
import { DATA_FIT } from "@/lib/advisor-engine/data-fit";
import { DATA_HOW } from "@/lib/advisor-engine/data-how";
import { DATA_PRICE } from "@/lib/advisor-engine/data-price";
import { DATA_SERVICES } from "@/lib/advisor-engine/data-services";
import { parseLibrary } from "@/lib/advisor-engine/library";
import { getScriptedReply } from "@/lib/advisor-script";

function talk(lines: string[], from?: AdvisorState): { state: AdvisorState; reply: EngineReply } {
  const engine = getEngine();
  let state = from ?? initialState();
  let reply: EngineReply | undefined;
  for (const line of lines) ({ state, reply } = engine.respond(state, line));
  return { state, reply: reply as EngineReply };
}

describe("Advisor link follows the named service (head CP4)", () => {
  it.each([
    [["how much is cold calling", "let's get started"]],
    [["we would like to hire a caller. how do we get started?"]],
    [["we're ready to go ahead with one caller, how do we start"]],
    [["tell me about your ISA service", "actually let's start with cold calling", "let's get started"]],
  ])("%j links to interest=cold-calling", (lines) => {
    const { reply } = talk(lines);
    expect(reply.showContactLink).toBe(true);
    expect(reply.handoff?.interest).toBe("cold-calling");
  });

  it("keeps production-team when no service is known", () => {
    const { reply } = talk(["how do I get started"]);
    expect(reply.showContactLink).toBe(true);
    expect(reply.handoff?.interest).toBe("production-team");
  });

  it("a word about callers inside a Production Team talk keeps production-team", () => {
    const { reply } = talk(["tell me about the production team", "how many callers would that include", "let's get started"]);
    expect(reply.showContactLink).toBe(true);
    expect(reply.handoff?.interest).toBe("production-team");
  });

  it("every reply that shows the link names its service, fresh and after a cold-calling question", () => {
    const lines = parseLibrary([DATA_PRICE, DATA_SERVICES, DATA_HOW, DATA_FIT, DATA_CHAT]).flatMap((i) => i.phrasings);
    const cold = talk(["how much is a caller"]).state;
    const missing: string[] = [];
    for (const line of lines) {
      for (const from of [undefined, cold]) {
        const { reply } = talk([line], from);
        if (reply.showContactLink && !reply.handoff) missing.push((from ? "cold> " : "") + line);
      }
    }
    expect(missing).toEqual([]);
  }, 60000);

  it("the scripted 'talk to someone' link follows the service the Advisor already knows", () => {
    const known = getScriptedReply("can I talk to someone", {
      flow: "idle",
      step: 0,
      knownInterest: "cold-calling",
    });
    expect(known.showContactLink).toBe(true);
    expect(known.handoff?.interest).toBe("cold-calling");
    const none = getScriptedReply("can I talk to someone", { flow: "idle", step: 0 });
    expect(none.handoff?.interest).toBe("production-team");
  });
});
