// The chat report is OFF in production (head 20:40) until CHATBOT's C4 redaction fix lands and its redact.mjs pin is swapped.
// The switch is REPORT_ON in src/lib/advisor/report.ts (browser) and ADVISOR_REPORT_ON in the Pages Function (server).
// This test fails if the report could send in a production build: a collector that sends, or a function that stores.
import { beforeEach, describe, expect, it, vi } from "vitest";

// @ts-expect-error TS7016: the Pages Function is plain JS without a declaration file (wrangler would route a .d.ts in functions/)
import { onRequest } from "../../deploy/functions/api/advisor-report.js";

const beacon = vi.fn((_url: string, _body?: BodyInit | null) => true);

beforeEach(() => {
  vi.resetModules();
  beacon.mockClear();
  sessionStorage.clear();
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
  Object.defineProperty(navigator, "globalPrivacyControl", { value: false, configurable: true });
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
});

describe("chat report is off", () => {
  it("the switch is false", async () => {
    const { REPORT_ON } = await import("@/lib/advisor/report");
    expect(REPORT_ON).toBe(false);
  });
  it("a whole chat, a hidden tab and a pagehide send no beacon", async () => {
    const { advisorReport } = await import("@/lib/advisor/report");
    const c = advisorReport();
    c.observe({ band: "fallback", intents: [] }, "my number is 555 010 0142");
    c.mark("planShown");
    c.mark("qualified");
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("pagehide"));
    expect(c.send()).toBe(false);
    expect(c.buildReport()).toBeNull();
    expect(beacon).not.toHaveBeenCalled();
  });
  it("the Pages Function stores nothing without ADVISOR_REPORT_ON", async () => {
    const put = vi.fn();
    const kv = { get: async () => null, put };
    const body = JSON.stringify({
      v: 1,
      pack: "omnikom-io",
      packVersion: "c3-106a9cae",
      session: "0b6f2c1e-3d4a-4b5c-8d9e-0f1a2b3c4d5e",
      counts: { open: 1, turns: 1 },
      misses: [],
    });
    for (const env of [
      { ADVISOR_REPORTS: kv, REPORT_SALT: "s" },
      { ADVISOR_REPORTS: kv, REPORT_SALT: "s", ADVISOR_REPORT_ON: "0" },
      {},
    ]) {
      const res = await onRequest({
        request: new Request("http://127.0.0.1/api/advisor-report", { method: "POST", body }),
        env,
      });
      expect(res.status).toBe(204);
    }
    expect(put).not.toHaveBeenCalled();
  });
});
