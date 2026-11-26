// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { onRequestPost, payload, proofOf, validate } from "../../deploy/lib/lead.js";
import { CONSENT_TEXT, CONSENT_VERSION } from "../../deploy/lib/consent.js";

const ORIGIN = "https://lovable.omnikom-relaunch.pages.dev";
const ENV = {
  TURNSTILE_SECRET: "ts-secret",
  LOVABLE_LEAD_ENDPOINT: "https://script.example/exec",
  LEAD_SHARED_SECRET: "shared-secret",
  LEAD_RATE_LIMIT: "1000",
};
const GOOD = {
  name: "TEST Person",
  email: "test@example.com",
  phone: "(555) 010-0142",
  company: "TEST Co",
  businessType: "investor",
  services: ["cold-calling", "marketing"],
  markets: "Texas",
  notes: "TEST, please ignore",
  consent: "yes",
  consent_version: CONSENT_VERSION,
  website: "",
  page: "/get-started?utm_source=page-tag",
  referrer: "https://www.google.com/",
  utm: "utm_source=first&utm_campaign=b",
  "cf-turnstile-response": "token-1",
};

let ipCounter = 0;
function req(
  body: unknown,
  init: { type?: string; accept?: string; raw?: string; length?: string } = {},
) {
  const type = init.type ?? "application/json";
  const headers: Record<string, string> = {
    "content-type": type,
    accept: init.accept ?? "application/json",
    "cf-connecting-ip": "198.51.100." + (++ipCounter % 250),
    "user-agent": "vitest",
  };
  if (init.length) headers["content-length"] = init.length;
  const data =
    init.raw ??
    (type.includes("json")
      ? JSON.stringify(body)
      : new URLSearchParams(body as Record<string, string>).toString());
  return new Request(ORIGIN + "/api/lead", { method: "POST", headers, body: data });
}

interface Call {
  url: string;
  body: URLSearchParams;
  init: RequestInit | undefined;
}
/** fetch stand-in: siteverify answers verifyOk, the sheet answers sheet (status + text). */
function fakeFetch(
  opts: {
    verifyOk?: boolean;
    sheetStatus?: number;
    sheetText?: string;
    verifyThrows?: boolean;
  } = {},
) {
  const calls: Call[] = [];
  const fn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    const body = new URLSearchParams(String(init?.body ?? ""));
    calls.push({ url: u, body, init });
    if (u.includes("siteverify")) {
      if (opts.verifyThrows) throw new TypeError("network");
      return new Response(
        JSON.stringify({
          success: opts.verifyOk ?? true,
          "error-codes": opts.verifyOk === false ? ["invalid-input-response"] : [],
        }),
      );
    }
    return new Response(opts.sheetText ?? JSON.stringify({ ok: true, id: "L-1", mailed: true }), {
      status: opts.sheetStatus ?? 200,
    });
  });
  vi.stubGlobal("fetch", fn);
  return { calls, sheetCalls: () => calls.filter((c) => c.url === ENV.LOVABLE_LEAD_ENDPOINT) };
}
async function send(body: unknown, env: Record<string, string> = ENV, init = {}) {
  const r = await onRequestPost({ request: req(body, init), env });
  const text = await r.text();
  let json: { ok?: boolean; error?: string; fields?: Record<string, string> } = {};
  try {
    json = JSON.parse(text);
  } catch {
    /* html */
  }
  return { status: r.status, text, json, type: r.headers.get("content-type") ?? "" };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
vi.spyOn(console, "log").mockImplementation(() => {});

describe("validate", () => {
  it("accepts a good lead and keeps only known services, once each", () => {
    const lead = validate({ ...GOOD, services: ["cold-calling", "cold-calling", "bogus"] });
    expect(lead.services).toEqual(["cold-calling"]);
    expect(lead.phone).toBe("(555) 010-0142");
    expect(lead.consent).toBe(true);
    expect(lead.consentVersion).toBe(CONSENT_VERSION);
  });
  it.each(["name", "email", "phone", "company", "markets"])("requires %s", (k) => {
    expect(() => validate({ ...GOOD, [k]: "  " })).toThrow("invalid");
    try {
      validate({ ...GOOD, [k]: "" });
    } catch (e) {
      expect((e as { fields: Record<string, string> }).fields[k]).toBe("required");
      expect((e as { status: number }).status).toBe(400);
    }
  });
  it("notes are optional", () => {
    expect(validate({ ...GOOD, notes: "" }).notes).toBe("");
  });
  it.each([
    ["5550100", "phone"],
    ["1234567890123456", "phone"],
    ["555-010-0142 call me", "phone"],
  ])("refuses phone %s", (phone, code) => {
    try {
      validate({ ...GOOD, phone });
      throw new Error("accepted");
    } catch (e) {
      expect((e as { fields?: Record<string, string> }).fields?.["phone"]).toBe(code);
    }
  });
  it.each(["5550100142", "+1 555 010 0142", "555.010.0142", "123456789012345"])(
    "accepts phone %s",
    (phone) => {
      expect(validate({ ...GOOD, phone }).phone).toBe(phone);
    },
  );
  it("refuses a bad email, an unknown business type and no services", () => {
    for (const [k, v] of [
      ["email", "not-an-email"],
      ["businessType", "alien"],
      ["services", []],
    ] as const) {
      try {
        validate({ ...GOOD, [k]: v });
        throw new Error("accepted " + k);
      } catch (e) {
        expect(Object.keys((e as { fields: object }).fields)).toEqual([k]);
      }
    }
  });
  it("refuses values over the limits", () => {
    for (const [k, n] of [
      ["name", 121],
      ["email", 201],
      ["phone", 41],
      ["company", 161],
      ["markets", 301],
      ["notes", 3001],
    ] as const) {
      const value = k === "phone" ? "5".repeat(n) : "x".repeat(n);
      expect(() => validate({ ...GOOD, [k]: value }), k).toThrow("invalid");
    }
    expect(validate({ ...GOOD, notes: "x".repeat(3000) }).notes).toHaveLength(3000);
  });
  it("reads the consent box: yes/true/on/1 is yes, anything else is no", () => {
    for (const v of ["yes", "TRUE", "on", "1"])
      expect(validate({ ...GOOD, consent: v }).consent).toBe(true);
    for (const v of ["no", "", "0", "yess"])
      expect(validate({ ...GOOD, consent: v }).consent).toBe(false);
    expect(validate({ ...GOOD, consent_version: "x".repeat(40) }).consentVersion).toHaveLength(20);
  });
});

describe("payload", () => {
  const request = new Request(ORIGIN + "/api/lead", { headers: { "user-agent": "UA/1" } });
  it("labels, utm (first touch wins over the page), consent wording, no empty values", () => {
    const out = payload(validate(GOOD), GOOD, request);
    expect(out).toMatchObject({
      source: "omnikom-lovable",
      name: GOOD.name,
      phone: GOOD.phone,
      business_type: "Investor or Acquisition Company",
      services: "Cold Calling, Marketing",
      page: "/get-started?utm_source=page-tag",
      referrer: "https://www.google.com/",
      browser: "UA/1",
      utm_source: "first",
      utm_campaign: "b",
      contact_consent: "yes",
      consent_version: CONSENT_VERSION,
      consent_wording: CONSENT_TEXT,
    });
    expect(out["received_at"]).toMatch(/^\d{4}-\d\d-\d\dT/);
    expect(Object.values(out)).not.toContain("");
  });
  it("box unticked: contact_consent no and no wording", () => {
    const out = payload(validate({ ...GOOD, consent: "no" }), GOOD, request);
    expect(out["contact_consent"]).toBe("no");
    expect(out).not.toHaveProperty("consent_wording");
    expect(out).not.toHaveProperty("consent_version");
  });
  it("an unknown wording version is stored as unknown, never as the current words", () => {
    const out = payload(validate({ ...GOOD, consent_version: "1999-01-01" }), GOOD, request);
    expect(out["consent_wording"]).toBe("(unknown wording version 1999-01-01)");
  });
  it("utm falls back to the page's tags; another site's page is ignored", () => {
    const own = payload(validate(GOOD), { ...GOOD, utm: "" }, request);
    expect(own["utm_source"]).toBe("page-tag");
    const other = payload(
      validate(GOOD),
      { ...GOOD, utm: "", page: "https://evil.example/x?utm_source=e" },
      request,
    );
    expect(other).not.toHaveProperty("page");
    expect(other).not.toHaveProperty("utm_source");
  });
});

describe("onRequestPost", () => {
  it("good lead: verified, forwarded with the shared secret, ok:true only after the sheet said ok", async () => {
    const f = fakeFetch();
    const r = await send(GOOD);
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ ok: true });
    const verify = f.calls.find((c) => c.url.includes("siteverify"))!;
    expect(verify.body.get("secret")).toBe("ts-secret");
    expect(verify.body.get("response")).toBe("token-1");
    const sent = f.sheetCalls()[0]!.body;
    expect(sent.get("secret")).toBe("shared-secret");
    expect(sent.get("email")).toBe(GOOD.email);
    expect(sent.get("contact_consent")).toBe("yes");
    expect(sent.has("cf-turnstile-response")).toBe(false);
    expect(sent.has("website")).toBe(false);
  });
  it("a plain form POST gets an HTML page", async () => {
    fakeFetch();
    const r = await send({ ...GOOD, services: "cold-calling,marketing" }, ENV, {
      type: "application/x-www-form-urlencoded",
      accept: "text/html",
    });
    expect(r.status).toBe(200);
    expect(r.type).toMatch(/text\/html/);
    expect(r.text).toContain("Thank you. Your request is in.");
  });
  it.each([
    ["ok:false", 200, JSON.stringify({ ok: false, error: "store-failed" })],
    ["500", 500, JSON.stringify({ ok: true })],
    ["html", 200, "<html>Sign in</html>"],
  ])("sheet answers %s -> 502 upstream, never ok", async (_label, status, text) => {
    fakeFetch({ sheetStatus: status, sheetText: text });
    const r = await send(GOOD);
    expect(r.status).toBe(502);
    expect(r.json).toEqual({ ok: false, error: "upstream" });
  });
  it("sheet unreachable -> 502", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL | Request) => {
        if (String(url).includes("siteverify"))
          return new Response(JSON.stringify({ success: true }));
        throw new TypeError("network");
      }),
    );
    expect((await send(GOOD)).status).toBe(502);
  });
  it("spam check fails or is unreachable -> 403, nothing forwarded", async () => {
    let f = fakeFetch({ verifyOk: false });
    expect((await send(GOOD)).json).toEqual({ ok: false, error: "verification" });
    expect(f.sheetCalls()).toHaveLength(0);
    f = fakeFetch({ verifyThrows: true });
    expect((await send(GOOD)).status).toBe(403);
    f = fakeFetch();
    const r = await send({ ...GOOD, "cf-turnstile-response": "" });
    expect(r.status).toBe(403);
    expect(f.calls).toHaveLength(0);
  });
  it.each(["TURNSTILE_SECRET", "LOVABLE_LEAD_ENDPOINT", "LEAD_SHARED_SECRET"])(
    "%s unset -> 503 not-configured, nothing sent",
    async (k) => {
      const f = fakeFetch();
      const env: Record<string, string> = { ...ENV };
      delete env[k];
      const r = await send(GOOD, env);
      expect(r.status).toBe(503);
      expect(r.json.error).toBe("not-configured");
      expect(f.calls).toHaveLength(0);
    },
  );
  it("honeypot filled -> 400 rejected, nothing sent", async () => {
    const f = fakeFetch();
    const r = await send({ ...GOOD, website: "http://spam.example" });
    expect(r.status).toBe(400);
    expect(r.json.error).toBe("rejected");
    expect(f.calls).toHaveLength(0);
  });
  it("invalid lead -> 400 with the field names, plain POST gets the HTML error page", async () => {
    fakeFetch();
    const r = await send({ ...GOOD, email: "x" });
    expect(r.status).toBe(400);
    expect(r.json).toEqual({ ok: false, error: "invalid", fields: { email: "email" } });
    const h = await send({ ...GOOD, email: "x", services: "cold-calling" }, ENV, {
      type: "application/x-www-form-urlencoded",
      accept: "text/html",
    });
    expect(h.status).toBe(400);
    expect(h.text).toContain("Your request was not sent.");
  });
  it("bad JSON 400, not an object 400, unknown content type 415, too large 413", async () => {
    fakeFetch();
    expect((await send(null, ENV, { raw: "{nope" })).status).toBe(400);
    expect((await send(null, ENV, { raw: "[1,2]" })).status).toBe(400);
    expect((await send(null, ENV, { type: "text/plain", raw: "hi" })).status).toBe(415);
    expect((await send(GOOD, ENV, { length: String(64 * 1024) })).status).toBe(413);
    expect(
      (await send(null, ENV, { raw: JSON.stringify({ ...GOOD, notes: "x".repeat(40000) }) }))
        .status,
    ).toBe(413);
  });
  it("multipart form data is read too", async () => {
    const f = fakeFetch();
    const fd = new FormData();
    for (const [k, v] of Object.entries(GOOD)) {
      if (Array.isArray(v)) for (const s of v) fd.append(k, s);
      else fd.append(k, v);
    }
    const request = new Request(ORIGIN + "/api/lead", {
      method: "POST",
      headers: { accept: "application/json", "cf-connecting-ip": "192.0.2.77" },
      body: fd,
    });
    const r = await onRequestPost({ request, env: ENV });
    expect(r.status).toBe(200);
    expect(f.sheetCalls()[0]!.body.get("services")).toBe("Cold Calling, Marketing");
  });
  it("per-address limit: the next request in the minute gets 429", async () => {
    fakeFetch();
    const env = { ...ENV, LEAD_RATE_LIMIT: "2" };
    const mk = () =>
      new Request(ORIGIN + "/api/lead", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          "cf-connecting-ip": "192.0.2.9",
        },
        body: JSON.stringify(GOOD),
      });
    expect((await onRequestPost({ request: mk(), env })).status).toBe(200);
    expect((await onRequestPost({ request: mk(), env })).status).toBe(200);
    const third = await onRequestPost({ request: mk(), env });
    expect(third.status).toBe(429);
    expect(await third.json()).toEqual({ ok: false, error: "rate" });
  });
  it("responses are never cached or indexed", async () => {
    fakeFetch();
    const r = await onRequestPost({ request: req(GOOD), env: ENV });
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(r.headers.get("x-robots-tag")).toBe("noindex");
  });
});

/** A JSON lead from one address (null: no address header, as when the edge does not send one). */
function reqFrom(ip: string | null, body: unknown = GOOD) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    accept: "application/json",
  };
  if (ip) headers["cf-connecting-ip"] = ip;
  return new Request(ORIGIN + "/api/lead", { method: "POST", headers, body: JSON.stringify(body) });
}

describe("edge cases found by the StrykerJS run", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("the sheet must answer 2xx: 300 with ok:true is still 502, 299 is fine", async () => {
    fakeFetch({ sheetStatus: 300, sheetText: JSON.stringify({ ok: true }) });
    expect((await send(GOOD)).status).toBe(502);
    fakeFetch({ sheetStatus: 299, sheetText: JSON.stringify({ ok: true }) });
    expect((await send(GOOD)).status).toBe(200);
  });

  it("each field error names its reason", () => {
    const reason = (over: Record<string, unknown>) => {
      try {
        validate({ ...GOOD, ...over });
        return "accepted";
      } catch (e) {
        return JSON.stringify((e as { fields: Record<string, string> }).fields);
      }
    };
    expect(reason({ name: "x".repeat(121) })).toBe('{"name":"too-long"}');
    expect(reason({ email: "x".repeat(201) })).toBe('{"email":"too-long"}');
    expect(reason({ phone: "5".repeat(41) })).toBe('{"phone":"too-long"}');
    expect(reason({ businessType: "" })).toBe('{"businessType":"required"}');
    expect(reason({ services: [] })).toBe('{"services":"required"}');
  });

  it("the consent box answer must be exactly yes, true, on or 1", () => {
    for (const v of ["11", "notyes", "yes please", "on and off"])
      expect(validate({ ...GOOD, consent: v }).consent, v).toBe(false);
  });

  it("values are trimmed, NUL bytes dropped, the first of a repeated field kept", async () => {
    const f = fakeFetch();
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(GOOD)) if (!Array.isArray(v)) p.append(k, v);
    p.set("name", "  TEST\u0000 Person  ");
    p.append("company", "Second Co");
    for (const s of [" cold-calling ", " ", "marketing"]) p.append("services", s);
    p.set("website", "   ");
    const r = await send(null, ENV, {
      type: "application/x-www-form-urlencoded",
      raw: p.toString(),
    });
    expect(r.status).toBe(200);
    const sent = f.sheetCalls()[0]!.body;
    expect(sent.get("name")).toBe("TEST Person");
    expect(sent.get("company")).toBe("TEST Co");
    expect(sent.get("services")).toBe("Cold Calling, Marketing");
  });

  it("JSON numbers and booleans become text; an object counts as missing", async () => {
    const f = fakeFetch();
    const r = await send({ ...GOOD, consent: true, markets: 75001 });
    expect(r.status).toBe(200);
    expect(f.sheetCalls()[0]!.body.get("contact_consent")).toBe("yes");
    expect(f.sheetCalls()[0]!.body.get("markets")).toBe("75001");
    const bad = await send({ ...GOOD, name: { first: "x" } });
    expect(bad.json.fields?.["name"]).toBe("required");
  });

  it("a body that is not a JSON object is a bad request; an empty body is an empty form", async () => {
    fakeFetch();
    for (const raw of ["{nope", "[1,2]", "null", '"text"', "7"]) {
      const r = await send(null, ENV, { raw });
      expect(r.status, raw).toBe(400);
      expect(r.json.error, raw).toBe("bad-request");
    }
    expect((await send(null, ENV, { raw: "" })).json.error).toBe("invalid");
  });

  it("the size limit is 32 KB: exactly 32 KB passes, one byte more is refused", async () => {
    fakeFetch();
    const base = JSON.stringify({ ...GOOD, pad: "" });
    const exact = JSON.stringify({ ...GOOD, pad: "x".repeat(32 * 1024 - base.length) });
    expect(exact.length).toBe(32 * 1024);
    expect((await send(null, ENV, { raw: exact })).status).toBe(200);
    expect((await send(null, ENV, { raw: exact.replace('"pad":"', '"pad":"x') })).status).toBe(413);
    expect((await send(GOOD, ENV, { length: String(32 * 1024) })).status).toBe(200);
    expect((await send(GOOD, ENV, { length: String(32 * 1024 + 1) })).status).toBe(413);
  });

  it("sends the visitor's address to the spam check (when known) and posts the lead, following the sheet's redirect", async () => {
    let f = fakeFetch();
    await send(GOOD);
    const verify = f.calls.find((c) => c.url.includes("siteverify"))!;
    expect(verify.body.get("remoteip")).toMatch(/^198\.51\.100\./);
    expect(verify.init?.method).toBe("POST");
    const sheet = f.sheetCalls()[0]!;
    expect(sheet.init?.method).toBe("POST");
    expect(sheet.init?.redirect).toBe("follow");
    f = fakeFetch();
    expect((await onRequestPost({ request: reqFrom(null), env: ENV })).status).toBe(200);
    expect(f.calls.find((c) => c.url.includes("siteverify"))!.body.has("remoteip")).toBe(false);
  });

  it("rate limit: 5 a minute by default (also when set to 0), per address, reset after exactly a minute", async () => {
    fakeFetch();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2030-01-01T10:00:00Z")); // far after every earlier test's hits
    const from = (ip: string | null, env: Record<string, string>) =>
      onRequestPost({ request: reqFrom(ip), env });
    const unset: Record<string, string> = { ...ENV };
    delete unset["LEAD_RATE_LIMIT"];
    for (const [label, env, ip] of [
      ["unset", unset, "192.0.2.50"],
      ["zero", { ...ENV, LEAD_RATE_LIMIT: "0" }, "192.0.2.51"],
    ] as const) {
      for (let i = 0; i < 5; i++) expect((await from(ip, env)).status, label + " " + i).toBe(200);
      expect((await from(ip, env)).status, label).toBe(429);
    }
    const one = { ...ENV, LEAD_RATE_LIMIT: "1" };
    expect((await from("192.0.2.52", one)).status).toBe(200);
    vi.setSystemTime(Date.now() + 59_999);
    expect((await from("192.0.2.52", one)).status).toBe(429);
    vi.setSystemTime(Date.now() + 1);
    expect((await from("192.0.2.52", one)).status).toBe(200);
    expect((await from(null, one)).status).toBe(200);
    expect((await from(null, one)).status).toBe(429);
  });

  it("logs one line per request with the outcome, never the visitor's words", async () => {
    fakeFetch();
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    const lastLog = () => {
      const line = String(spy.mock.calls.at(-1)?.[0] ?? "");
      expect(line.startsWith("[lead] ")).toBe(true);
      return JSON.parse(line.slice(7)) as Record<string, unknown>;
    };
    await send(GOOD);
    const ok = lastLog();
    expect(ok).toMatchObject({
      outcome: "ok",
      status: 200,
      upstream_status: 200,
      upstream_ok: true,
    });
    expect(ok["upstream_body"]).toBe('{"ok":true,"mailed":true}');
    expect(ok["ms"]).toBeGreaterThanOrEqual(0);
    expect(ok["ms"]).toBeLessThan(60_000);
    const all = spy.mock.calls.map((c) => String(c[0])).join("\n");
    for (const word of [GOOD.name, GOOD.email, GOOD.phone, GOOD.notes, GOOD.company])
      expect(all).not.toContain(word);

    await send(GOOD, { ...ENV, LEAD_SHARED_SECRET: "" });
    expect(lastLog()).toMatchObject({
      outcome: "not-configured",
      status: 503,
      missing: ["LEAD_SHARED_SECRET"],
    });
    fakeFetch({ verifyOk: false });
    await send(GOOD);
    expect(lastLog()).toMatchObject({
      outcome: "verification",
      status: 403,
      verify_codes: ["invalid-input-response"],
    });
    await send({ ...GOOD, "cf-turnstile-response": "" });
    expect(lastLog()).toMatchObject({ verify_codes: ["missing-input-response"] });
    fakeFetch({ verifyThrows: true });
    await send(GOOD);
    expect(lastLog()).toMatchObject({ verify_codes: ["siteverify-unreachable"] });
    fakeFetch();
    await send({ ...GOOD, email: "x" });
    expect(lastLog()).toMatchObject({ outcome: "invalid", status: 400, fields: ["email"] });
    fakeFetch({ sheetText: JSON.stringify({ ok: false, error: "store-failed" }) });
    await send(GOOD);
    expect(lastLog()).toMatchObject({
      outcome: "upstream",
      status: 502,
      upstream_ok: false,
      upstream_body: '{"ok":false,"error":"store-failed"}',
    });
    const html = "<html>Sign in to continue" + "x".repeat(100);
    fakeFetch({ sheetText: html });
    await send(GOOD);
    expect(lastLog()["upstream_body"]).toBe(html.slice(0, 60));
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL | Request) => {
        if (String(url).includes("siteverify"))
          return new Response(JSON.stringify({ success: true }));
        throw new TypeError("network");
      }),
    );
    await send(GOOD);
    expect(lastLog()).toMatchObject({
      upstream_status: 0,
      upstream_body: "fetch failed: TypeError",
    });

    const broken: Record<string, string> = { ...ENV };
    Object.defineProperty(broken, "TURNSTILE_SECRET", {
      get() {
        throw new RangeError("boom");
      },
    });
    const r = await send(GOOD, broken);
    expect(r.status).toBe(500);
    expect(r.json.error).toBe("server");
    expect(lastLog()).toMatchObject({ outcome: "server", status: 500, exception: "RangeError" });
  });

  it("answers JSON with its type, or an HTML page (no accept header) with a strict CSP", async () => {
    fakeFetch();
    expect((await send(GOOD)).type).toBe("application/json; charset=utf-8");
    const request = new Request(ORIGIN + "/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": "192.0.2.60" },
      body: JSON.stringify(GOOD),
    });
    const r = await onRequestPost({ request, env: ENV });
    expect(r.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(r.headers.get("content-security-policy")).toBe(
      "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
    );
    const html = await r.text();
    expect(html.startsWith('<!doctype html><html lang="en"><head><meta charset="utf-8">')).toBe(
      true,
    );
    expect(html).toContain(
      '<meta name="robots" content="noindex"><title>Thank you. Your request is in.</title>',
    );
    expect(html).toContain(
      "<h1>Thank you. Your request is in.</h1><p>We'll review your market, goals and desired calling capacity",
    );
    expect(html).toContain(
      '</p><p><a href="/get-started">Back to the form</a></p></main></body></html>',
    );
    const bad = await send({ ...GOOD, email: "x" }, ENV, { accept: "text/html" });
    expect(bad.text).toContain("Your browser needs JavaScript turned on for this form.");
    const noType = await onRequestPost({
      request: new Request(ORIGIN + "/api/lead", {
        method: "POST",
        headers: { accept: "application/json", "cf-connecting-ip": "192.0.2.61" },
        body: new TextEncoder().encode("x"),
      }),
      env: ENV,
    });
    expect(noType.status).toBe(415);
  });

  it("long page, referrer, browser and campaign tags are cut to size", () => {
    const request = new Request(ORIGIN + "/api/lead", {
      headers: { "user-agent": "U".repeat(400) },
    });
    const out = payload(
      validate(GOOD),
      {
        ...GOOD,
        page: "/get-started?q=" + "p".repeat(600),
        referrer: "https://r.example/" + "r".repeat(600),
        utm: "utm_source=" + "s".repeat(300) + "&utm_medium=m",
      },
      request,
    );
    expect(out["page"]).toHaveLength(500);
    expect(out["referrer"]).toHaveLength(500);
    expect(out["browser"]).toHaveLength(300);
    expect(out["utm_source"]).toHaveLength(200);
    expect(out["utm_medium"]).toBe("m");
  });
});

describe("lead id for the booking link (Cal.com metadata[leadId])", () => {
  afterEach(() => vi.unstubAllGlobals());
  const answer = async (id: unknown) => {
    fakeFetch({ sheetText: JSON.stringify({ ok: true, id, mailed: true }) });
    const r = await send(GOOD);
    return { status: r.status, body: JSON.parse(r.text) };
  };
  it("passes the sheet's lead id to the browser", async () => {
    expect(await answer("L-20261126-120000-0a1b2c3d4e5f")).toEqual({
      status: 200,
      body: { ok: true, id: "L-20261126-120000-0a1b2c3d4e5f" },
    });
  });
  it("also passes an older lead id (4 digits at the end)", async () => {
    expect((await answer("L-20261125-010203-1234")).body).toEqual({
      ok: true,
      id: "L-20261125-010203-1234",
    });
  });
  it("drops anything that does not look like a lead id, and still says ok", async () => {
    for (const id of [
      "<script>",
      "L-1",
      "L-20261126-120000-ZZZZ",
      "L-20261126-120000-0a1b2c3d4e5f\n",
      42,
      null,
    ]) {
      expect((await answer(id)).body).toEqual({ ok: true });
    }
  });
});

describe("booking wizard (source booking-wizard, then action update)", () => {
  const WIZ = {
    source: "booking-wizard",
    name: "TEST Wizard",
    email: "wizard@example.com",
    phone: "(555) 010-0143",
    consent: "yes",
    consent_version: CONSENT_VERSION,
    website: "",
    page: "/pricing",
    "cf-turnstile-response": "token-1",
  };
  const ID = "L-20261126-120000-0a1b2c3d4e5f";
  it("step 1 stores a lead with only name, email and phone, still behind Turnstile, and returns the id with a proof", async () => {
    const f = fakeFetch({ sheetText: JSON.stringify({ ok: true, id: ID, mailed: true }) });
    const r = await send(WIZ);
    expect(r.status).toBe(200);
    const body = JSON.parse(r.text);
    expect(body).toEqual({ ok: true, id: ID, proof: await proofOf(ENV.LEAD_SHARED_SECRET, ID) });
    expect(body.proof).toMatch(/^[0-9a-f]{64}$/);
    expect(f.calls.some((c) => c.url.includes("siteverify"))).toBe(true);
    const sent = Object.fromEntries(f.sheetCalls()[0]!.body.entries());
    expect(sent["source"]).toBe("booking-wizard");
    expect(sent["name"]).toBe("TEST Wizard");
    expect(sent["phone"]).toBe("(555) 010-0143");
    expect(sent["contact_consent"]).toBe("yes");
    for (const k of ["company", "business_type", "services", "markets", "notes"])
      expect(sent).not.toHaveProperty(k);
    expect(Object.values(sent)).not.toContain("undefined");
  });
  it("step 1 needs a phone and a real email, and a failed Turnstile check sends nothing", async () => {
    let f = fakeFetch();
    let r = await send({ ...WIZ, phone: "" });
    expect(r.status).toBe(400);
    expect(r.json.fields).toEqual({ phone: "required" });
    r = await send({ ...WIZ, email: "nope" });
    expect(r.json.fields).toEqual({ email: "email" });
    expect(f.sheetCalls()).toHaveLength(0);
    f = fakeFetch({ verifyOk: false });
    r = await send(WIZ);
    expect(r.status).toBe(403);
    expect(f.sheetCalls()).toHaveLength(0);
  });
  it("the full form still needs its company, business type and services", async () => {
    fakeFetch();
    const r = await send({ ...WIZ, source: "omnikom-lovable" });
    expect(r.status).toBe(400);
    expect(Object.keys(r.json.fields ?? {}).sort()).toEqual([
      "businessType",
      "company",
      "markets",
      "services",
    ]);
  });
  const UPD = async () => ({
    action: "update",
    id: ID,
    proof: await proofOf(ENV.LEAD_SHARED_SECRET, ID),
    businessType: "investor",
    services: ["cold-calling", "bogus", "marketing"],
    markets: "Texas",
    goal: "More listings",
    name: "Changed",
  });
  it("step 2 forwards the answers for that lead id, with the shared secret and no Turnstile", async () => {
    const f = fakeFetch({ sheetText: JSON.stringify({ ok: true, id: ID, filled: 4 }) });
    const r = await send(await UPD());
    expect(r.status).toBe(200);
    expect(JSON.parse(r.text)).toEqual({ ok: true });
    expect(f.calls.some((c) => c.url.includes("siteverify"))).toBe(false);
    const sent = Object.fromEntries(f.sheetCalls()[0]!.body.entries());
    expect(sent).toEqual({
      action: "update",
      secret: ENV.LEAD_SHARED_SECRET,
      id: ID,
      business_type: "Investor or Acquisition Company",
      services: "Cold Calling, Marketing",
      markets: "Texas",
      goal: "More listings",
    });
  });
  it("step 2 is refused without the right proof, for a bad id, or with nothing to fill", async () => {
    const f = fakeFetch();
    const good = await UPD();
    expect((await send({ ...good, proof: "" })).status).toBe(403);
    expect((await send({ ...good, proof: await proofOf("other-secret", ID) })).json.error).toBe(
      "proof",
    );
    const other = "L-20261126-120000-ffffffffffff";
    expect((await send({ ...good, id: other })).status).toBe(403);
    expect((await send({ ...good, id: "L-1" })).status).toBe(400);
    expect((await send({ action: "update", id: ID, proof: good.proof })).status).toBe(400);
    expect((await send({ ...good, businessType: "spaceship" })).json.fields).toEqual({
      businessType: "invalid",
    });
    expect(f.sheetCalls()).toHaveLength(0);
  });
  it("step 2 says not sent when the sheet does not confirm", async () => {
    fakeFetch({ sheetText: JSON.stringify({ ok: false, error: "not-found" }) });
    const r = await send(await UPD());
    expect(r.status).toBe(502);
    expect(r.json).toEqual({ ok: false, error: "upstream" });
  });
});
