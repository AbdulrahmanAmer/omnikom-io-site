// Head hand-over CHECKPOINT 3 (H2, H7 and the buyer rows still failing after CP2), 2026-11-25.
import { describe, expect, it } from "vitest";
import { getEngine, initialState } from "@/lib/advisor-engine";
import { parseLibrary } from "@/lib/advisor-engine/library";
import { DATA_CHAT } from "@/lib/advisor-engine/data-chat";
import { DATA_FIT } from "@/lib/advisor-engine/data-fit";
import { DATA_HOW } from "@/lib/advisor-engine/data-how";
import { DATA_PRICE } from "@/lib/advisor-engine/data-price";
import { DATA_SERVICES } from "@/lib/advisor-engine/data-services";

const ask = (text: string) => getEngine().respond(initialState(), text).reply;

describe("CP3: a buyer's go-ahead gets a direct start answer with the form link", () => {
  it.each([
    ["let's get this going", ["start.begin"]],
    ["let's do it", ["start.begin"]],
    ["we'd like to hire a caller", ["start.begin"]],
    ["ready to move forward with one caller", ["start.begin"]],
    ["I want to start Monday", ["start.begin", "start.urgent"]],
    ["we need to start this week", ["start.urgent"]],
    ["contact sales", ["human.talk", "trust.contact"]],
  ])("%s", (text, ids) => {
    const r = ask(text);
    expect(r.band).toBe("answer");
    expect(ids).toContain(r.intents[0]);
    expect(r.showContactLink).toBe(true);
  });

  it("keeps small talk as small talk", () => {
    for (const t of ["how is your day going", "how's it going", "whats going on"]) {
      expect(ask(t).intents[0], t).toBe("chat.howareyou");
    }
  });
});

describe("CP3 H7: questions the site cannot answer get the form link", () => {
  it.each([
    "can I hear a sample call",
    "what's the caller's salary",
    "is there an onboarding fee",
    "can I give you my own list to call",
    "is my data safe",
    "what dialer do you use",
  ])("%s", (text) => {
    expect(ask(text).showContactLink).toBe(true);
  });

  it("answers 'do I own my leads' with data ownership, not list rules", () => {
    expect(ask("do I own my leads").intents[0]).toBe("crm.data");
  });
});

describe("CP3 H2: no reply states the made-up facts the head's test found", () => {
  const MADE_UP = [
    /usage or workflow exceptions/i, // M6
    /standard calling technology required/i, // O2
    /current setup policy/i, // M7
    /expressed motivation/i, // M4
    /subject to a data review/i, // M10
    /tenure/i, // M12
    /objection handling/i, // M16
    /realistic launch plan/i, // M13
    /approved caller audio/i, // M8
    /pricing (?:still )?follows the number of dedicated callers/i, // M17
    /set up campaigns around territories/i, // M9
    /custom integrations? (?:beyond|require)/i, // M5
    /human-led/i, // M15
    /you'll have an omnikom contact/i, // M14
  ];
  it("holds for every reply and variant in the library", () => {
    const hits: string[] = [];
    for (const intent of parseLibrary([DATA_PRICE, DATA_SERVICES, DATA_HOW, DATA_FIT, DATA_CHAT])) {
      const all = JSON.stringify(intent.variants);
      for (const re of MADE_UP) if (re.test(all)) hits.push(intent.id + " " + re);
    }
    expect(hits).toEqual([]);
  });
});
