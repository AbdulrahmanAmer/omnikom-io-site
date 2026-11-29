// @vitest-environment node
// The privacy page's Advisor item must match the session report (head decision 2026-11-28): the old promise that nothing
// typed reaches us is gone, and the item points to "Our chat assistant".
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REPORT_ON } from "@/lib/advisor/report";

const SRC = readFileSync(join(__dirname, "..", "routes", "privacy.tsx"), "utf8");
const COOKIES = readFileSync(join(__dirname, "..", "routes", "cookies.tsx"), "utf8");
const COOKIE_ITEM =
  'Omnikom Advisor. The Advisor answers inside your browser and loads nothing from outside services. What you type is not saved in full; when a chat ends, your browser sends us only the short report described under "Our chat assistant" in our Privacy Policy, and none if your browser sends a Global Privacy Control signal.';
const USE_SENTENCE =
  'Advisor questions are answered in your browser; the short chat report described under "Our chat assistant" is used only to improve the assistant\'s answers.';
const has = (src: string, text: string) =>
  src.includes(JSON.stringify(text)) ||
  src.includes("'" + text + "'") ||
  src.includes(JSON.stringify(text).slice(1, -1));
const ITEM =
  'Questions to Omnikom Advisor. The Advisor answers inside your browser from the information on this site. What you type is not saved in full and is not sent to anyone else; when a chat ends, your browser sends us only the short report described under "Our chat assistant" below. If you choose to continue from the Advisor to the Get Started form, the details you gave it (such as your business type, markets or number of callers) fill in the form for you, and they reach us only if you send the form.';

// While the chat report is OFF (REPORT_ON false; the Pages Function also stores nothing unless ADVISOR_REPORT_ON is "1"), the two
// pages must not say a report is sent, and must carry CHATBOT's text for the off state (head 02:11, CHATBOT 02:06).
const OFF_TEXT =
  "The chat runs in your browser, and the conversation is not saved. Nothing about it is sent to us. Our team only gets your details if you fill in the Get Started form.";
const REPORT_CLAIMS = [
  /when a chat ends/i,
  /short report/i,
  /short chat report/i,
  /Global Privacy Control/i,
  /counts of how the chat went/i,
  /keep these reports/i,
];
describe.skipIf(REPORT_ON)("chat report OFF: privacy and cookies pages", () => {
  it("privacy.tsx and cookies.tsx carry the off-state text, exactly", () => {
    expect(SRC).toContain(OFF_TEXT);
    expect(COOKIES).toContain(OFF_TEXT);
  });
  it("neither page says a report is sent when a chat ends", () => {
    for (const re of REPORT_CLAIMS) {
      expect(SRC.match(re)?.[0] ?? null, "privacy.tsx " + re).toBeNull();
      expect(COOKIES.match(re)?.[0] ?? null, "cookies.tsx " + re).toBeNull();
    }
  });
});

// The report wording below belongs to the ON state; it is checked again when REPORT_ON goes true.
describe.skipIf(!REPORT_ON)("privacy: Questions to Omnikom Advisor", () => {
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
  it("How We Use Information no longer says Advisor questions stay in the browser", () => {
    expect(SRC).not.toContain("Advisor questions stay in your browser");
    expect(has(SRC, USE_SENTENCE)).toBe(true);
  });
});

describe.skipIf(!REPORT_ON)("cookies: Omnikom Advisor item", () => {
  it("no longer says what you type is not sent anywhere", () => {
    expect(COOKIES).not.toContain("is not sent anywhere");
  });
  it("carries the approved wording", () => {
    expect(has(COOKIES, COOKIE_ITEM)).toBe(true);
  });
});
