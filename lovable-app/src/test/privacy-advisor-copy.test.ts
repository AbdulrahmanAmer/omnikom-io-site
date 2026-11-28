// @vitest-environment node
// The privacy page's Advisor item must match the session report (head decision 2026-11-28): the old promise that nothing
// typed reaches us is gone, and the item points to "Our chat assistant".
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = readFileSync(join(__dirname, "..", "routes", "privacy.tsx"), "utf8");
const ITEM =
  'Questions to Omnikom Advisor. The Advisor answers inside your browser from the information on this site. What you type is not saved in full and is not sent to anyone else; when a chat ends, your browser sends us only the short report described under "Our chat assistant" below. If you choose to continue from the Advisor to the Get Started form, the details you gave it (such as your business type, markets or number of callers) fill in the form for you, and they reach us only if you send the form.';

describe("privacy: Questions to Omnikom Advisor", () => {
  it("drops the old 'is not sent to us or to anyone else' promise", () => {
    expect(SRC).not.toContain("is not sent to us or to anyone else");
  });
  it("carries the head's text verbatim", () => {
    // prettier may write it in single or double quotes; the words must be the head's, character for character
    expect(SRC.includes("'" + ITEM + "'") || SRC.includes(JSON.stringify(ITEM))).toBe(true);
  });
  it("keeps the Our chat assistant section it points to", () => {
    expect(SRC).toContain('heading: "Our chat assistant"');
  });
});
