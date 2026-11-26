/* Cal.com booking webhook (Omnikom version B), served as POST /api/cal-webhook by deploy/functions/api/cal-webhook.js.

   Cal.com signs every delivery: header X-Cal-Signature-256 = hex HMAC-SHA256 of the raw body with the webhook's secret
   (cal.com packages/features/webhooks/lib/sendPayload.ts, createWebhookSignature). Body: {triggerEvent, createdAt,
   payload}. The "Ping test" button sends triggerEvent PING with a made-up booking.

   - Signature checked over the raw bytes with crypto.subtle.verify (constant time) and env.CALCOM_WEBHOOK_SECRET.
   - Good signature: the booking fields go to the lead sheet (env.LOVABLE_LEAD_ENDPOINT, the Apps Script web app owned
     by amer@omnikom.io) as action=booking, verified=yes, with env.LEAD_SHARED_SECRET. The sheet matches the row
     (lead id, then booking id, then email), is idempotent on event + booking id + start time, and logs the event to
     its booking-events tab.
   - Bad or missing signature: 401 and no row is touched. The sheet is told only verified=no, the reason and the event
     name and booking id if they look like one, so the booking-events tab shows the attempt (capped per day there).
   - Any of the three settings unset: 503 not-configured, nothing sent.
   - Logs one line per request: outcome, event, status codes. Never a field value or a secret. */

const MAX_BODY_BYTES = 256 * 1024;
const UPSTREAM_TIMEOUT_MS = 20000;
const SIG_HEADER = "x-cal-signature-256";
const LEAD_ID = /^L-\d{8}-\d{6}-[0-9a-f]{4,12}$/;
const EVENT = /^[A-Z_]{1,40}$/;
const UID = /^[A-Za-z0-9_-]{1,80}$/;
const MARKETS_FIELD = "Which-markets-or-states-do-you-operate-in";
const GOAL_FIELD = "What-is-your-biggest-challenge-or-goal-right-now";
const BUSINESS_FIELD = "What-best-describes-your-real-estate-business";
const SERVICES_FIELD = "Which-services-are-you-interested-in";
/** Cal.com's own fields carry a translation key as their label; these are the words the sheet shows instead. */
const LABELS = {
  name: "Name",
  email: "Email",
  attendeePhoneNumber: "Phone",
  notes: "Additional notes",
  location: "Location",
  guests: "Guests",
  rescheduleReason: "Reschedule reason",
};

export async function onRequestPost({ request, env }) {
  const t0 = Date.now();
  const log = (o) => console.log("[cal-webhook] " + JSON.stringify({ ...o, ms: Date.now() - t0 }));
  if (!env.CALCOM_WEBHOOK_SECRET || !env.LOVABLE_LEAD_ENDPOINT || !env.LEAD_SHARED_SECRET) {
    log({ outcome: "not-configured", status: 503 });
    return json({ ok: false, error: "not-configured" }, 503);
  }

  const raw = new Uint8Array(await request.arrayBuffer());
  if (raw.byteLength > MAX_BODY_BYTES) {
    const up = await forward(env, { verified: "no", reason: "too-large" });
    log({ outcome: "too-large", status: 413, upstream_status: up.status });
    return json({ ok: false, error: "too-large" }, 413);
  }

  const header = (request.headers.get(SIG_HEADER) || "").trim();
  const reason = !header
    ? "missing-signature"
    : (await verify(env.CALCOM_WEBHOOK_SECRET, raw, header))
      ? ""
      : "bad-signature";
  const body = parse(raw);

  if (reason) {
    // untrusted: only an event name and a booking id that look like one reach the log tab
    const event =
      typeof body?.triggerEvent === "string" && EVENT.test(body.triggerEvent)
        ? body.triggerEvent
        : "";
    const uid =
      typeof body?.payload?.uid === "string" && UID.test(body.payload.uid) ? body.payload.uid : "";
    const up = await forward(env, { verified: "no", reason, event, uid });
    log({ outcome: reason, status: 401, event, upstream_status: up.status });
    return json({ ok: false, error: "signature" }, 401);
  }

  if (!body || typeof body !== "object") {
    const up = await forward(env, { verified: "yes", event: "UNREADABLE" });
    log({ outcome: "unreadable", status: 400, upstream_status: up.status });
    return json({ ok: false, error: "unreadable" }, 400);
  }

  const fields = bookingFields(body);
  const up = await forward(env, { verified: "yes", ...fields });
  if (!up.ok) {
    log({
      outcome: "upstream",
      status: 502,
      event: fields.event,
      upstream_status: up.status,
      upstream_body: up.body,
    });
    return json({ ok: false, error: "upstream" }, 502);
  }
  log({
    outcome: "ok",
    status: 200,
    event: fields.event,
    upstream_status: up.status,
    result: up.result,
  });
  return json({ ok: true }, 200);
}

/** The Cal.com delivery reduced to what the sheet needs. Exported for the tests. */
export function bookingFields(body) {
  const p = body.payload && typeof body.payload === "object" ? body.payload : {};
  const a =
    Array.isArray(p.attendees) && p.attendees[0] && typeof p.attendees[0] === "object"
      ? p.attendees[0]
      : {};
  const r = p.responses && typeof p.responses === "object" ? p.responses : {};
  const val = (k) => (r[k] && typeof r[k] === "object" ? plain(r[k].value) : "");
  // every visible answer, word for word (the owner: gather the person's info whether or not they sent the form)
  const answers = Object.keys(r)
    .filter((k) => r[k] && typeof r[k] === "object" && !r[k].isHidden && val(k))
    .map((k) => (LABELS[k] || (typeof r[k].label === "string" && r[k].label) || k) + ": " + val(k))
    .join("\n");
  const leadId =
    p.metadata && typeof p.metadata.leadId === "string" ? p.metadata.leadId.trim() : "";
  return {
    event: text(body.triggerEvent, 40).toUpperCase(),
    event_at: text(body.createdAt, 40),
    uid: text(p.uid, 80),
    from_uid: text(p.rescheduleUid, 80),
    start_time: text(p.startTime, 40),
    event_type_id: p.eventTypeId == null ? "" : text(p.eventTypeId, 20),
    email: text(a.email || val("email"), 200).toLowerCase(),
    name: text(a.name || val("name"), 120),
    phone: text(a.phoneNumber || val("attendeePhoneNumber"), 40),
    markets: text(val(MARKETS_FIELD), 300),
    goal: text(val(GOAL_FIELD), 1000),
    business_type: text(val(BUSINESS_FIELD), 120),
    services: text(val(SERVICES_FIELD), 300),
    notes: text(val("notes"), 3000),
    answers: answers.slice(0, 3000),
    lead_id: LEAD_ID.test(leadId) ? leadId : "",
  };
}

async function verify(secret, raw, header) {
  if (!/^[0-9a-f]{64}$/i.test(header)) return false;
  const sig = new Uint8Array(32);
  for (let i = 0; i < 32; i++) sig[i] = parseInt(header.slice(i * 2, i * 2 + 2), 16);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify("HMAC", key, sig, raw);
}

function parse(raw) {
  try {
    return JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return null;
  }
}

/** An answer as plain words: a list joined with commas, a split name joined, a location as its value. */
function plain(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.map(plain).filter(Boolean).join(", ");
  if (typeof v === "object") {
    if (typeof v.firstName === "string" || typeof v.lastName === "string")
      return [v.firstName, v.lastName].filter(Boolean).join(" ");
    if (typeof v.value === "string") return v.optionValue ? v.value + " " + v.optionValue : v.value;
    return JSON.stringify(v);
  }
  return "";
}

function text(v, max) {
  return v == null
    ? ""
    : String(v)
        .replace(/\u0000/g, "")
        .trim()
        .slice(0, max);
}

async function forward(env, data) {
  let status = 0;
  let t = "";
  try {
    const r = await fetch(env.LOVABLE_LEAD_ENDPOINT, {
      method: "POST",
      body: new URLSearchParams({ action: "booking", ...data, secret: env.LEAD_SHARED_SECRET }),
      redirect: "follow",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    status = r.status;
    t = await r.text();
  } catch (e) {
    return { ok: false, status, body: "fetch failed: " + String(e && e.name ? e.name : "Error") };
  }
  let j = null;
  try {
    j = JSON.parse(t);
  } catch {}
  const ok = status >= 200 && status < 300 && !!j && j.ok === true;
  return {
    ok,
    status,
    result: j && typeof j.result === "string" ? j.result.slice(0, 60) : undefined,
    body: j ? JSON.stringify({ ok: j.ok, error: j.error }).slice(0, 120) : t.slice(0, 60),
  };
}

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
