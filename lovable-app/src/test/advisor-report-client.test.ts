// report.ts (HANDOVER-omnikom-io-report.md section 3): one collector per tab; Global Privacy Control on -> no beacon.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const beacon = vi.fn((_url: string, _body?: BodyInit | null) => true);

function setGpc(on: boolean) {
  Object.defineProperty(navigator, "globalPrivacyControl", { value: on, configurable: true });
}
function hide() {
  Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  vi.resetModules();
  beacon.mockClear();
  sessionStorage.clear();
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
});
afterEach(() => setGpc(false));

describe("advisorReport", () => {
  it("gives one collector per tab", async () => {
    const { advisorReport } = await import("@/lib/advisor-report/report");
    expect(advisorReport()).toBe(advisorReport());
  });

  it("sends one beacon to /api/advisor-report when the tab is hidden", async () => {
    setGpc(false);
    const { advisorReport } = await import("@/lib/advisor-report/report");
    advisorReport().observe({ band: "answer", intents: ["price.basic"] }, "How much does it cost?");
    hide();
    expect(beacon).toHaveBeenCalledTimes(1);
    expect(beacon.mock.calls[0]?.[0]).toBe("/api/advisor-report");
    const body = JSON.parse(String(beacon.mock.calls[0]?.[1]));
    expect(body.pack).toBe("omnikom-io");
    expect(body.packVersion).toMatch(/^site-[0-9a-f]{7}$/);
    expect(body.packVersion.length).toBeLessThanOrEqual(32);
  });

  it("sends nothing when Global Privacy Control is on", async () => {
    setGpc(true);
    const { advisorReport } = await import("@/lib/advisor-report/report");
    advisorReport().observe({ band: "fallback" }, "my number is 555 010 0142");
    advisorReport().mark("planShown");
    hide();
    window.dispatchEvent(new Event("pagehide"));
    expect(beacon).not.toHaveBeenCalled();
  });

  it("keeps the session id in sessionStorage", async () => {
    const { advisorReport } = await import("@/lib/advisor-report/report");
    const id = advisorReport().session;
    expect(JSON.parse(sessionStorage.getItem("omnikom-advisor-session") ?? "{}").id).toBe(id);
  });
});
