/* The Get Started form's server side (Omnikom version B), served as POST /api/lead by deploy/functions/api/lead.js.
   Adapted from the main relaunch site's functions/api/lead.js. The rule this file exists for: a visitor is told "sent"
   ONLY when the lead sheet said it stored the row (the old site once dropped every submission silently, old repo
   commit bec8ca8).

   - Accepts application/json (the form's fetch) and urlencoded/multipart (a submit before the page script loaded).
   - Validates every field server-side. Honeypot "website" filled: rejected, never forwarded.
   - Turnstile verified with env.TURNSTILE_SECRET. Unset = refused (503 not-configured), never skipped.
   - Forwards to env.LOVABLE_LEAD_ENDPOINT (the Apps Script web app owned by amer@omnikom.io) with
     env.LEAD_SHARED_SECRET. Either unset = 503 not-configured. Success ONLY on upstream 2xx AND JSON ok:true.
   - fetch (Accept: application/json) gets {ok:true} or {ok:false,error[,fields]}; a plain POST gets a small HTML page.
   - Best-effort per-IP limit (env.LEAD_RATE_LIMIT per minute, default 5), in-isolate.
   - Logs one line per request: outcome and status codes. Never a field value. */

import { CONSENT_TEXTS } from "./consent.js";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SOURCE = "omnikom-lovable";
const WIZARD_SOURCE = "booking-wizard"; // the "Book a 15-min call" pop-up, step 1: name, email, phone only
const MAX_BODY_BYTES = 32 * 1024;
const UPSTREAM_TIMEOUT_MS = 20000;
const VERIFY_TIMEOUT_MS = 10000;
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
export const BUSINESS_TYPES = {
  team: "Agent Team",
  brokerage: "Brokerage",
  investor: "Investor or Acquisition Company",
  wholesaler: "Wholesaler",
  other: "Other",
};
export const SERVICES = {
  "cold-calling": "Cold Calling",
  "isa-follow-up": "ISA & Follow-Up",
  marketing: "Marketing",
  "transaction-support": "Transaction Support",
  "production-team": "Complete Production Team",
  "not-sure": "Not Sure",
};
const LIMITS = { name: 120, email: 200, phone: 40, company: 160, markets: 300, notes: 3000 };
const PHONE = /^[+()0-9.\-\s]+$/;
const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
const hits = new Map();

class Fail extends Error {
  constructor(status, code, fields) {
    super(code);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export async function onRequestPost({ request, env }) {
  const t0 = Date.now();
  const wantsJson = /application\/json/i.test(request.headers.get("accept") || "");
  const log = { outcome: "", status: 0 };
  try {
    rateLimit(request, env);
    const values = await readBody(request);
    if (String(values.website ?? "").trim()) throw new Fail(400, "rejected");
    if (values.action === "update") {
      log.action = "update";
      return await update(values, env, log);
    }
    const wizard = values.source === WIZARD_SOURCE;
    if (wizard) log.source = WIZARD_SOURCE;
    const lead = validate(values, { wizard });
    if (!env.TURNSTILE_SECRET || !env.LOVABLE_LEAD_ENDPOINT || !env.LEAD_SHARED_SECRET) {
      log.missing = ["TURNSTILE_SECRET", "LOVABLE_LEAD_ENDPOINT", "LEAD_SHARED_SECRET"].filter(
        (k) => !env[k],
      );
      throw new Fail(503, "not-configured");
    }
    const verify = await verifyTurnstile(env, values, request);
    if (verify.codes?.length) log.verify_codes = verify.codes;
    if (!verify.ok) throw new Fail(403, "verification");

    const up = await forward(env, {
      ...payload(lead, values, request, wizard ? WIZARD_SOURCE : SOURCE),
      secret: env.LEAD_SHARED_SECRET,
    });
    Object.assign(log, {
      upstream_status: up.status,
      upstream_ok: up.ok,
      upstream_body: up.body,
      lead_id: up.id,
    });
    if (!up.ok) throw new Fail(502, "upstream");
    Object.assign(log, { outcome: "ok", status: 200 });
    // the pop-up's step 2 may fill this row's answers only with this proof (an HMAC the browser cannot make itself)
    const reply = up.id ? { ok: true, id: up.id } : { ok: true };
    if (wizard && up.id) reply.proof = await proofOf(env.LEAD_SHARED_SECRET, up.id);
    return wantsJson
      ? json(reply, 200)
      : page(
          200,
          "Thank you. Your request is in.",
          "We'll review your market, goals and desired calling capacity, then contact you to discuss the campaign scope, onboarding, and commercial terms before activation.",
        );
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, "server");
    if (!(e instanceof Fail)) log.exception = String(e && e.name ? e.name : "Error");
    Object.assign(log, { outcome: f.code, status: f.status });
    if (f.fields) log.fields = Object.keys(f.fields);
    const body = { ok: false, error: f.code };
    if (f.fields) body.fields = f.fields;
    return wantsJson
      ? json(body, f.status)
      : page(
          f.status,
          "Your request was not sent.",
          "Please go back and try again in a minute. Your browser needs JavaScript turned on for this form.",
        );
  } finally {
    log.ms = Date.now() - t0;
    console.log("[lead] " + JSON.stringify(log));
  }
}

function rateLimit(request, env) {
  const limit = Number(env.LEAD_RATE_LIMIT) > 0 ? Number(env.LEAD_RATE_LIMIT) : 5;
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) throw new Fail(429, "rate");
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
}

/** Fields as trimmed strings; "services" as a list (JSON array, repeated keys, or comma text). */
async function readBody(request) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) throw new Fail(413, "too-large");
  const type = (request.headers.get("content-type") || "").toLowerCase();
  const out = { services: [] };
  const put = (k, v) => {
    if (k === "services") {
      for (const s of Array.isArray(v) ? v : String(v).split(","))
        if (typeof s === "string" && s.trim()) out.services.push(s.trim());
    } else if (
      (typeof v === "string" || typeof v === "number" || typeof v === "boolean") &&
      !(k in out)
    )
      out[k] = String(v).trim();
  };
  try {
    if (type.includes("multipart/form-data")) {
      for (const [k, v] of await request.formData()) put(k, v);
      return out;
    }
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) throw new Fail(413, "too-large");
    if (type.includes("application/json")) {
      const j = JSON.parse(text || "{}");
      if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("not an object");
      for (const [k, v] of Object.entries(j)) put(k, v);
      return out;
    }
    if (type.includes("application/x-www-form-urlencoded")) {
      for (const [k, v] of new URLSearchParams(text)) put(k, v);
      return out;
    }
  } catch (e) {
    if (e instanceof Fail) throw e;
    throw new Fail(400, "bad-request");
  }
  throw new Fail(415, "bad-request");
}

export function validate(values, { wizard = false } = {}) {
  const v = (k) =>
    String(values[k] ?? "")
      .replace(/\u0000/g, "")
      .trim();
  const errors = {};
  const lead = {};
  for (const k of ["name", "email", "phone", "company", "markets", "notes"]) {
    lead[k] = v(k);
    if (lead[k].length > LIMITS[k]) errors[k] = "too-long";
  }
  if (wizard) for (const k of ["company", "markets", "notes"]) lead[k] = "";
  for (const k of wizard
    ? ["name", "email", "phone"]
    : ["name", "email", "phone", "company", "markets"])
    if (!lead[k]) errors[k] = "required";
  if (lead.email && !errors.email && !EMAIL.test(lead.email)) errors.email = "email";
  const digits = lead.phone.replace(/\D/g, "").length;
  if (lead.phone && !errors.phone && (!PHONE.test(lead.phone) || digits < 10 || digits > 15))
    errors.phone = "phone";
  // the one consent box (calls, texts, email); optional, so "no" is a valid answer
  lead.consent = /^(yes|true|on|1)$/i.test(v("consent"));
  lead.consentVersion = v("consent_version").slice(0, 20);
  lead.businessType = wizard ? "" : v("businessType");
  lead.services = wizard ? [] : [...new Set(values.services || [])].filter((s) => SERVICES[s]);
  if (!wizard && !BUSINESS_TYPES[lead.businessType]) errors.businessType = "required";
  if (!wizard && !lead.services.length) errors.services = "required";
  if (Object.keys(errors).length) throw new Fail(400, "invalid", errors);
  return lead;
}

async function verifyTurnstile(env, values, request) {
  const token = values["cf-turnstile-response"] || "";
  if (!token) return { ok: false, codes: ["missing-input-response"] };
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) form.set("remoteip", ip);
  try {
    const r = await fetch(SITEVERIFY, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });
    const j = await r.json();
    return { ok: !!j && j.success === true, codes: (j && j["error-codes"]) || [] };
  } catch {
    return { ok: false, codes: ["siteverify-unreachable"] };
  }
}

function sameSite(value, request) {
  if (!value) return null;
  try {
    const self = new URL(request.url);
    const u = new URL(value, self.origin);
    return u.origin === self.origin ? u : null;
  } catch {
    return null;
  }
}

export function payload(lead, values, request, source = SOURCE) {
  const page = sameSite(values.page, request) || sameSite(request.headers.get("referer"), request);
  const utmIn = new URLSearchParams(String(values.utm || ""));
  const utm = Object.fromEntries(
    UTM.map((k) => [k, (utmIn.get(k) || page?.searchParams.get(k) || "").slice(0, 200)]).filter(
      ([, x]) => x,
    ),
  );
  const out = {
    source,
    received_at: new Date().toISOString(),
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    business_type: BUSINESS_TYPES[lead.businessType],
    services: lead.services.map((s) => SERVICES[s]).join(", "),
    markets: lead.markets,
    notes: lead.notes,
    contact_consent: lead.consent ? "yes" : "no",
    consent_version: lead.consent ? lead.consentVersion : "",
    consent_wording: lead.consent
      ? CONSENT_TEXTS[lead.consentVersion] ||
        "(unknown wording version " + lead.consentVersion + ")"
      : "",
    page: page ? (page.pathname + page.search).slice(0, 500) : "",
    referrer: String(values.referrer || "").slice(0, 500),
    browser: (request.headers.get("user-agent") || "").slice(0, 300),
    ...utm,
  };
  return Object.fromEntries(Object.entries(out).filter(([, x]) => x !== "" && x != null));
}

/** The booking pop-up's step 2: fills the empty answer cells of the row it created in step 1 (Apps Script action
    "update"). No Turnstile here: the proof from step 1 (which passed Turnstile) is what lets it in. */
async function update(values, env, log) {
  if (!env.LOVABLE_LEAD_ENDPOINT || !env.LEAD_SHARED_SECRET) throw new Fail(503, "not-configured");
  const id = String(values.id || "");
  if (!LEAD_ID.test(id)) throw new Fail(400, "invalid");
  const proof = String(values.proof || "");
  if (!sameText(proof, await proofOf(env.LEAD_SHARED_SECRET, id))) throw new Fail(403, "proof");
  const answers = validateAnswers(values);
  const up = await forward(env, {
    action: "update",
    secret: env.LEAD_SHARED_SECRET,
    id,
    ...answers,
  });
  Object.assign(log, {
    upstream_status: up.status,
    upstream_ok: up.ok,
    upstream_body: up.body,
    lead_id: id,
  });
  if (!up.ok) throw new Fail(502, "upstream");
  Object.assign(log, { outcome: "ok", status: 200 });
  return json({ ok: true }, 200);
}

export function validateAnswers(values) {
  const v = (k, max) =>
    String(values[k] ?? "")
      .replace(/\u0000/g, "")
      .trim()
      .slice(0, max);
  const type = v("businessType", 40);
  if (type && !BUSINESS_TYPES[type]) throw new Fail(400, "invalid", { businessType: "invalid" });
  const services = [...new Set(values.services || [])].filter((s) => SERVICES[s]);
  const out = {
    business_type: type ? BUSINESS_TYPES[type] : "",
    services: services.map((s) => SERVICES[s]).join(", "),
    markets: v("markets", LIMITS.markets),
    goal: v("goal", 1000),
    notes: v("notes", LIMITS.notes),
  };
  const filled = Object.fromEntries(Object.entries(out).filter(([, x]) => x));
  if (!Object.keys(filled).length) throw new Fail(400, "invalid");
  return filled;
}

/** HMAC-SHA256(secret, "lead-update:" + id), hex. */
export async function proofOf(secret, id) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode("lead-update:" + id));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function sameText(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** The sheet's lead id (L-date-time-random). Anything else is not passed to the browser. */
const LEAD_ID = /^L-\d{8}-\d{6}-[0-9a-f]{4,12}$/;

async function forward(env, data) {
  let status = 0;
  let text = "";
  try {
    const r = await fetch(env.LOVABLE_LEAD_ENDPOINT, {
      method: "POST",
      body: new URLSearchParams(data),
      redirect: "follow",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    status = r.status;
    text = await r.text();
  } catch (e) {
    return { ok: false, status, body: "fetch failed: " + String(e && e.name ? e.name : "Error") };
  }
  let j = null;
  try {
    j = JSON.parse(text);
  } catch {}
  const ok = status >= 200 && status < 300 && !!j && j.ok === true;
  // the sheet answers {"ok":true,"id":"...","mailed":true} or {"ok":false,"error":"..."}: no visitor data in it
  return {
    ok,
    status,
    id: ok && typeof j.id === "string" && LEAD_ID.test(j.id) ? j.id : undefined,
    body: j
      ? JSON.stringify({ ok: j.ok, error: j.error, mailed: j.mailed }).slice(0, 160)
      : text.slice(0, 60),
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

function page(status, title, text) {
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex"><title>' +
    title +
    "</title><style>body{margin:0;font:1.0625rem/1.55 system-ui,sans-serif;color:#15171c;background:#f4f5f7}" +
    "main{max-width:36rem;margin:0 auto;padding:56px 20px}h1{font-size:1.75rem;margin:0 0 12px}a{color:inherit;font-weight:600}</style></head>" +
    "<body><main><h1>" +
    title +
    "</h1><p>" +
    text +
    '</p><p><a href="/get-started">Back to the form</a></p></main></body></html>';
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
      "content-security-policy":
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
    },
  });
}
