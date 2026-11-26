// @vitest-environment node
import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import { bookingFields, onRequestPost } from "../../deploy/lib/cal-webhook.js";

const SECRET = "test-webhook-secret";
const ENV = {
  CALCOM_WEBHOOK_SECRET: SECRET,
  LOVABLE_LEAD_ENDPOINT: "https://script.example/exec",
  LEAD_SHARED_SECRET: "shared-secret",
};
const LEAD = "L-20261126-120000-0a1b2c3d4e5f";

function delivery(over: Record<string, unknown> = {}, payloadOver: Record<string, unknown> = {}) {
  return {
    triggerEvent: "BOOKING_CREATED",
    createdAt: "2026-11-26T12:00:00.000Z",
    ...over,
    payload: {
      uid: "bk_new_1",
      startTime: "2026-11-27T17:00:00Z",
      eventTypeId: 8069806,
      attendees: [
        {
          name: "TEST Person",
          email: "test@example.com",
          phoneNumber: "+15550100142",
          timeZone: "America/Los_Angeles",
        },
      ],
      responses: {
        name: { label: "your_name", value: "TEST Person" },
        email: { label: "email_address", value: "test@example.com" },
        attendeePhoneNumber: { label: "phone_number", value: "+15550100142" },
        "Which-markets-or-states-do-you-operate-in": {
          label: "Which markets or states do you operate in?",
          value: "Phoenix, AZ",
        },
        notes: { label: "additional_notes", value: "TEST, please ignore" },
        "What-is-your-biggest-challenge-or-goal-right-now": {
          label: "What is your biggest challenge or goal right now?",
          value: "TEST goal: more listings",
        },
        "What-best-describes-your-real-estate-business": {
          label: "What best describes your real estate business?",
          value: ["Investor", "Wholesaler"],
        },
        "Which-services-are-you-interested-in": {
          label: "Which services are you interested in?",
          value: ["Cold Calling", "ISA & Lead Follow-Up"],
        },
        guests: { label: "additional_guests", value: [] },
        secretField: { label: "hidden", value: "x", isHidden: true },
      },
      metadata: { leadId: LEAD, videoCallUrl: "https://meet.example/abc" },
      ...payloadOver,
    },
  };
}
const sign = (raw: string, secret = SECRET) =>
  createHmac("sha256", secret).update(raw).digest("hex");
function req(raw: string, sig?: string | null) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (sig !== null) headers["x-cal-signature-256"] = sig ?? sign(raw);
  return new Request("https://omnikom.io/api/cal-webhook", { method: "POST", headers, body: raw });
}

interface Call {
  url: string;
  body: URLSearchParams;
}
function fakeFetch(opts: { status?: number; text?: string; throws?: boolean } = {}) {
  const calls: Call[] = [];
  const fn = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), body: new URLSearchParams(String(init?.body ?? "")) });
    if (opts.throws) throw new TypeError("network");
    return new Response(
      opts.text ?? JSON.stringify({ ok: true, result: "updated (lead id)", row: 6 }),
      {
        status: opts.status ?? 200,
      },
    );
  });
  vi.stubGlobal("fetch", fn);
  return calls;
}
async function run(
  raw: string,
  sig?: string | null,
  env: Record<string, string | undefined> = ENV,
) {
  const res = await onRequestPost({ request: req(raw, sig), env });
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("cal-webhook: the signature (X-Cal-Signature-256 = hex HMAC-SHA256 of the raw body)", () => {
  it("good signature: forwarded once as action=booking, verified=yes, with the shared secret; 200 ok", async () => {
    const calls = fakeFetch();
    const raw = JSON.stringify(delivery());
    const r = await run(raw);
    expect(r).toEqual({ status: 200, body: { ok: true } });
    expect(calls).toHaveLength(1);
    const b = calls[0].body;
    expect(calls[0].url).toBe(ENV.LOVABLE_LEAD_ENDPOINT);
    expect(b.get("action")).toBe("booking");
    expect(b.get("verified")).toBe("yes");
    expect(b.get("secret")).toBe("shared-secret");
    expect(b.get("event")).toBe("BOOKING_CREATED");
    expect(b.get("uid")).toBe("bk_new_1");
    expect(b.get("start_time")).toBe("2026-11-27T17:00:00Z");
    expect(b.get("event_at")).toBe("2026-11-26T12:00:00.000Z");
    expect(b.get("event_type_id")).toBe("8069806");
    expect(b.get("lead_id")).toBe(LEAD);
  });

  it("bad signature: 401, the sheet hears only verified=no + reason, no person data", async () => {
    const calls = fakeFetch();
    const raw = JSON.stringify(delivery());
    const r = await run(raw, sign(raw, "someone-elses-secret"));
    expect(r).toEqual({ status: 401, body: { ok: false, error: "signature" } });
    expect(calls).toHaveLength(1);
    const b = calls[0].body;
    expect(b.get("verified")).toBe("no");
    expect(b.get("reason")).toBe("bad-signature");
    expect(b.get("event")).toBe("BOOKING_CREATED");
    expect(b.get("uid")).toBe("bk_new_1");
    for (const k of ["email", "name", "phone", "lead_id", "start_time", "answers", "markets"])
      expect(b.has(k)).toBe(false);
  });

  it("missing signature: 401, reason missing-signature", async () => {
    const calls = fakeFetch();
    const r = await run(JSON.stringify(delivery()), null);
    expect(r.status).toBe(401);
    expect(calls[0].body.get("verified")).toBe("no");
    expect(calls[0].body.get("reason")).toBe("missing-signature");
  });

  it("body changed after signing (one character): 401", async () => {
    const calls = fakeFetch();
    const raw = JSON.stringify(delivery());
    const r = await run(raw.replace("bk_new_1", "bk_new_2"), sign(raw));
    expect(r.status).toBe(401);
    expect(calls[0].body.get("reason")).toBe("bad-signature");
  });

  it("a signature that is not 64 hex characters (Cal.com's 'no-secret-provided', a short one): 401", async () => {
    const raw = JSON.stringify(delivery());
    for (const sig of ["no-secret-provided", sign(raw).slice(0, 62), "sha256=" + sign(raw)]) {
      fakeFetch();
      expect((await run(raw, sig)).status).toBe(401);
    }
  });

  it("an unsigned body cannot put a formula or long text in the log tab", async () => {
    const calls = fakeFetch();
    const raw = JSON.stringify(delivery({ triggerEvent: "=HYPERLINK(1)" }, { uid: "=cmd|x" }));
    const r = await run(raw, null);
    expect(r.status).toBe(401);
    expect(calls[0].body.get("event")).toBe("");
    expect(calls[0].body.get("uid")).toBe("");
  });

  it("any setting unset: 503 not-configured, nothing sent", async () => {
    for (const k of Object.keys(ENV)) {
      const calls = fakeFetch();
      const env = { ...ENV, [k]: undefined };
      const raw = JSON.stringify(delivery());
      const r = await run(raw, sign(raw), env);
      expect(r).toEqual({ status: 503, body: { ok: false, error: "not-configured" } });
      expect(calls).toHaveLength(0);
    }
  });

  it("over 256 KB: 413, logged as unverified", async () => {
    const calls = fakeFetch();
    const raw = JSON.stringify(delivery({ pad: "x".repeat(270 * 1024) }));
    const r = await run(raw);
    expect(r.status).toBe(413);
    expect(calls[0].body.get("verified")).toBe("no");
    expect(calls[0].body.get("reason")).toBe("too-large");
  });
});

describe("cal-webhook: what reaches the sheet", () => {
  it("the Ping test (triggerEvent PING, no booking id) is forwarded and answered 200", async () => {
    const calls = fakeFetch({ text: JSON.stringify({ ok: true, result: "ping" }) });
    const raw = JSON.stringify({
      triggerEvent: "PING",
      createdAt: "2026-11-26T12:00:00.000Z",
      payload: {
        type: "Test",
        title: "Test trigger event",
        startTime: "2026-11-26T12:00:00.000Z",
        attendees: [{ email: "jdoe@example.com", name: "John Doe" }],
      },
    });
    const r = await run(raw);
    expect(r.status).toBe(200);
    expect(calls[0].body.get("event")).toBe("PING");
    expect(calls[0].body.get("verified")).toBe("yes");
  });

  it("rescheduled: the new booking id and the one it replaced (rescheduleUid) both go", () => {
    const f = bookingFields(
      delivery(
        { triggerEvent: "BOOKING_RESCHEDULED" },
        { uid: "bk_new_2", rescheduleUid: "bk_new_1", startTime: "2026-11-28T18:00:00Z" },
      ),
    );
    expect(f).toMatchObject({
      event: "BOOKING_RESCHEDULED",
      uid: "bk_new_2",
      from_uid: "bk_new_1",
      start_time: "2026-11-28T18:00:00Z",
    });
  });

  it("cancelled: event and booking id go; no lead id needed", () => {
    const f = bookingFields(delivery({ triggerEvent: "BOOKING_CANCELLED" }, { metadata: {} }));
    expect(f).toMatchObject({ event: "BOOKING_CANCELLED", uid: "bk_new_1", lead_id: "" });
  });

  it("the email is trimmed and lower case (the sheet matches on it)", () => {
    const f = bookingFields(
      delivery({}, { attendees: [{ name: "TEST", email: "  Test.Person@Example.COM " }] }),
    );
    expect(f.email).toBe("test.person@example.com");
  });

  it("no attendee email: the email answer is used", () => {
    const f = bookingFields(delivery({}, { attendees: [] }));
    expect(f).toMatchObject({
      email: "test@example.com",
      name: "TEST Person",
      phone: "+15550100142",
    });
  });

  it("only a real-looking lead id goes; anything else is dropped (so the sheet falls back to email)", () => {
    expect(bookingFields(delivery()).lead_id).toBe(LEAD);
    for (const bad of ["=HYPERLINK(1)", "L-1", LEAD + "x", 42, null]) {
      expect(bookingFields(delivery({}, { metadata: { leadId: bad } })).lead_id).toBe("");
    }
  });

  it("every booking answer goes in its own field, and answers lists all visible answers in plain words", () => {
    const f = bookingFields(delivery());
    expect(f).toMatchObject({
      markets: "Phoenix, AZ",
      goal: "TEST goal: more listings",
      business_type: "Investor, Wholesaler",
      services: "Cold Calling, ISA & Lead Follow-Up",
      notes: "TEST, please ignore",
    });
    expect(f.answers).toBe(
      [
        "Name: TEST Person",
        "Email: test@example.com",
        "Phone: +15550100142",
        "Which markets or states do you operate in?: Phoenix, AZ",
        "Additional notes: TEST, please ignore",
        "What is your biggest challenge or goal right now?: TEST goal: more listings",
        "What best describes your real estate business?: Investor, Wholesaler",
        "Which services are you interested in?: Cold Calling, ISA & Lead Follow-Up",
      ].join("\n"),
    );
  });

  it("a split name and a location object read as plain words", () => {
    const f = bookingFields(
      delivery(
        {},
        {
          responses: {
            name: { label: "your_name", value: { firstName: "TEST", lastName: "Person" } },
            location: { label: "location", value: { value: "phone", optionValue: "+15550100142" } },
          },
        },
      ),
    );
    expect(f.answers).toBe("Name: TEST Person\nLocation: phone +15550100142");
  });

  it("special characters arrive intact", () => {
    const f = bookingFields(
      delivery(
        {},
        { attendees: [{ name: "Zoë O'Brien & Søn + Co", email: "zoe+test@example.com" }] },
      ),
    );
    expect(f.name).toBe("Zoë O'Brien & Søn + Co");
    expect(f.email).toBe("zoe+test@example.com");
  });

  it("a repeated delivery sends the same event, booking id and start time (the sheet's duplicate key)", async () => {
    const calls = fakeFetch();
    const raw = JSON.stringify(delivery());
    await run(raw);
    await run(raw);
    const key = (c: Call) =>
      [c.body.get("event"), c.body.get("uid"), c.body.get("start_time")].join("|");
    expect(calls).toHaveLength(2);
    expect(key(calls[0])).toBe(key(calls[1]));
    expect(key(calls[0])).toBe("BOOKING_CREATED|bk_new_1|2026-11-27T17:00:00Z");
  });
});

describe("cal-webhook: the sheet's answer", () => {
  it("sheet error, HTML, 500 or no answer: 502, never ok", async () => {
    for (const o of [
      { text: JSON.stringify({ ok: false, error: "store-failed" }) },
      { text: "<html>" },
      { status: 500 },
      { throws: true },
    ]) {
      fakeFetch(o);
      const raw = JSON.stringify(delivery());
      expect(await run(raw)).toEqual({ status: 502, body: { ok: false, error: "upstream" } });
    }
  });

  it("the log line holds no email, name, phone, lead id or secret", async () => {
    fakeFetch();
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    const raw = JSON.stringify(delivery());
    await run(raw);
    await run(raw, "0".repeat(64));
    const out = spy.mock.calls.map((c) => c.join(" ")).join("\n");
    expect(out).toContain('"outcome":"ok"');
    expect(out).toContain('"outcome":"bad-signature"');
    for (const s of [
      "test@example.com",
      "TEST Person",
      "+15550100142",
      LEAD,
      SECRET,
      "shared-secret",
    ])
      expect(out).not.toContain(s);
  });
});
