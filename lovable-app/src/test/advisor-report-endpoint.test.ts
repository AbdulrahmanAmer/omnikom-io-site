// @vitest-environment node
// /api/advisor-report through the deployed Pages Function file, with a fake KV, with the report switched on in the environment
// (ADVISOR_REPORT_ON=1). The report is off without it: advisor-report-off.test.ts.
import { describe, expect, it } from "vitest";

// @ts-expect-error TS7016: the Pages Function is plain JS without a declaration file (wrangler would route a .d.ts in functions/)
import { onRequest } from "../../deploy/functions/api/advisor-report.js";

function fakeKv() {
  const store = new Map<string, string>();
  return {
    store,
    get: async (k: string) => store.get(k) ?? null,
    put: async (k: string, v: string) => void store.set(k, v),
  };
}
const SESSION = "0b6f2c1e-3d4a-4b5c-8d9e-0f1a2b3c4d5e";
const REPORT = {
  v: 1,
  pack: "omnikom-io",
  packVersion: "site-5ae7e09",
  session: SESSION,
  counts: {
    open: 1,
    turns: 1,
    answered: 0,
    clarify: 0,
    noMatch: 1,
    threeNoMatch: 0,
    qualified: 0,
    planShown: 0,
    handoffOpened: 0,
    didntAnswer: 0,
  },
  misses: [
    { kind: "no-match", text: "call me at 555 010 0142", band: "fallback", top: [], turn: 1 },
  ],
};
const post = (headers: Record<string, string> = {}) =>
  new Request("http://127.0.0.1/api/advisor-report", {
    method: "POST",
    headers: { "content-type": "text/plain", ...headers },
    body: JSON.stringify(REPORT),
  });

describe("/api/advisor-report", () => {
  it("POST of a report: 204 and stored under r:<UTC day>:<session>", async () => {
    const kv = fakeKv();
    const res = await onRequest({
      request: post(),
      env: { ADVISOR_REPORTS: kv, REPORT_SALT: "test-salt", ADVISOR_REPORT_ON: "1" },
    });
    expect(res.status).toBe(204);
    const key = "r:" + new Date().toISOString().slice(0, 10) + ":" + SESSION;
    expect(JSON.parse(kv.store.get(key) ?? "null")?.misses?.[0]?.text).toBe("call me at [phone]");
  });
  it("Sec-GPC: 1: 204 and nothing stored", async () => {
    const kv = fakeKv();
    const res = await onRequest({
      request: post({ "sec-gpc": "1" }),
      env: { ADVISOR_REPORTS: kv, REPORT_SALT: "test-salt", ADVISOR_REPORT_ON: "1" },
    });
    expect(res.status).toBe(204);
    expect(kv.store.size).toBe(0);
  });
  it("GET: 405", async () => {
    const res = await onRequest({
      request: new Request("http://127.0.0.1/api/advisor-report"),
      env: { ADVISOR_REPORTS: fakeKv(), REPORT_SALT: "test-salt", ADVISOR_REPORT_ON: "1" },
    });
    expect(res.status).toBe(405);
  });
  it("without the binding: 503", async () => {
    const res = await onRequest({ request: post(), env: { ADVISOR_REPORT_ON: "1" } });
    expect(res.status).toBe(503);
  });
});
