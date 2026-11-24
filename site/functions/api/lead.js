/* ============================================================================
   Cloudflare Pages Function: POST /api/lead  (omnikom.io relaunch lead form, owner B1)
   Successor of the old site's functions/api/book.js (migration/old-site, read-only). Same sheet, same payload keys,
   plus the relaunch fields. The rule this file exists for: a visitor is told "done" ONLY when the sheet said it stored
   the row. The old site once dropped every submission silently (old repo commit bec8ca8).

   - Accepts application/x-www-form-urlencoded, multipart/form-data and application/json.
   - Validates server-side with the same model the form is built from (src/components/sections/FormFields.mjs reading
     src/content/pages/contact.json), so the form and this check can never disagree.
   - Honeypot "website" filled: rejected (400), never forwarded. A real visitor whose browser filled it sees the error
     page with their details, not a fake success.
   - Turnstile: verified with env.TURNSTILE_SECRET (siteverify). Secret unset = verification skipped and logged, as
     book.js did (transitional; the main session sets the real secret at deploy). Turnstile needs JavaScript, so with a
     secret set a visitor with JavaScript off is rejected (403) and sees the error page with their details.
   - Forwards to env.LEAD_SHEET_ENDPOINT, else the old Apps Script endpoint below. Success ONLY if the upstream answers
     2xx AND its JSON says ok:true (book.js mirrored its JSON; this adds the status check).
   - Answers: fetch (Accept: application/json) gets {ok:true} or {ok:false,error[,fields]}; a plain form POST gets 303
     -> /thank-you/ on success, or an HTML error page (4xx/5xx) that shows every detail the visitor typed.
   - Consent (owner 2026-11-24): four optional boxes, accepted only as "on" or absent. The record (ticked boxes, version,
     text hash, server time, IP, user agent, page) is sent as consent_* keys AND packed at the front of "needs"/"issue",
     because the live Apps Script stores only the columns listed at payload() and drops every other key.
   - Logs one line per request: outcome, status codes, upstream status and body (the sheet answers {"ok":...}). Never
     a name, email, phone or any other field value.
   - Best-effort per-IP limit (env.LEAD_RATE_LIMIT per minute, default 5), in-isolate like book.js: it resets when
     the isolate recycles and is not shared across locations.
   ========================================================================== */
import contact from "../../src/content/pages/contact.json";
import { formModel, validate } from "../../src/components/sections/FormFields.mjs";

const OLD_SHEET_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbwY2kTGuP9qI4BznMXGmmmHLgVQIl3_oLvfJ-Pm0a1Ix85qxGQKdwzvT4OzXk1IBhQ6/exec";
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SOURCE = "omnikom-relaunch";
const SUCCESS_PATH = "/thank-you/";
const FORM_PATH = "/contact/";
const MAX_BODY_BYTES = 32 * 1024;
const UPSTREAM_TIMEOUT_MS = 20000;
const VERIFY_TIMEOUT_MS = 10000;
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

const MODEL = formModel(contact.sections.find((s) => s.kind === "form"));
const M = MODEL.messages;
const hits = new Map(); // ip -> [timestamps], best-effort (see header)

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
  let values = {};
  try {
    rateLimit(request, env);
    values = await readBody(request);
    if (String(values.website ?? "").trim()) throw new Fail(400, "rejected");
    const errors = validate(MODEL, values);
    if (Object.keys(errors).length) throw new Fail(400, "invalid", errors);

    const verify = await verifyTurnstile(env, values, request);
    log.verify = verify.mode;
    if (verify.codes) log.verify_codes = verify.codes;
    if (!verify.ok) throw new Fail(403, "verification");

    const up = await forward(env, payload(values, request, verify.mode, await consentRecord(values, request)));
    log.consent = ticked(values).join(",") || "none";
    Object.assign(log, { upstream_status: up.status, upstream_ok: up.ok, upstream_body: up.body });
    if (!up.ok) throw new Fail(502, "upstream");

    Object.assign(log, { outcome: "ok", status: wantsJson ? 200 : 303 });
    return wantsJson ? json({ ok: true }, 200) : Response.redirect(new URL(MODEL.successHref || SUCCESS_PATH, request.url).href, 303);
  } catch (e) {
    const f = e instanceof Fail ? e : new Fail(500, "server");
    if (!(e instanceof Fail)) log.exception = String(e && e.name ? e.name : "Error");
    Object.assign(log, { outcome: f.code, status: f.status });
    if (f.fields) log.fields = Object.keys(f.fields); // field NAMES only, never values
    const body = { ok: false, error: f.code };
    if (f.fields) body.fields = f.fields;
    return wantsJson ? json(body, f.status) : errorPage(f, values);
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
}

/** Every field as one trimmed string (the first value of a repeated key; files ignored). */
async function readBody(request) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) throw new Fail(413, "too-large");
  const type = (request.headers.get("content-type") || "").toLowerCase();
  const out = {};
  const put = (k, v) => {
    if (typeof v === "string" && !(k in out)) out[k] = v.trim();
    else if ((typeof v === "number" || typeof v === "boolean") && !(k in out)) out[k] = String(v);
  };
  try {
    if (type.includes("multipart/form-data")) {
      const fd = await request.formData();
      for (const [k, v] of fd) put(k, v);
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

async function verifyTurnstile(env, values, request) {
  if (!env.TURNSTILE_SECRET) {
    console.warn("[lead] TURNSTILE_SECRET unset: Turnstile verification skipped (transitional, as book.js)");
    return { ok: true, mode: "skipped" };
  }
  const token = values["cf-turnstile-response"] || values.cf_turnstile_token || "";
  if (!token) return { ok: false, mode: "turnstile", codes: ["missing-input-response"] };
  const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) form.set("remoteip", ip);
  try {
    const r = await fetch(SITEVERIFY, { method: "POST", body: form, signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS) });
    const j = await r.json();
    return { ok: j && j.success === true, mode: "turnstile", codes: (j && j["error-codes"]) || [] };
  } catch {
    return { ok: false, mode: "turnstile", codes: ["siteverify-unreachable"] };
  }
}

/** Where the visitor filled the form: the page field the script sets (path + query), else the Referer (same site only). */
function pageOf(values, request) {
  const self = new URL(request.url);
  for (const cand of [values.page, request.headers.get("referer")]) {
    if (!cand) continue;
    try {
      const u = new URL(cand, self.origin);
      if (u.origin === self.origin) return u;
    } catch {}
  }
  return new URL(FORM_PATH, self.origin);
}

/**
 * The sheet payload. The live Apps Script (old repo tools/integrations/booking-sheet.gs, v3) writes ONLY these
 * columns: name, company, email, phone, needs (or issue, 500 chars), contact_time, page (200), browser (300), vid.
 * So every relaunch field is ALSO packed into "needs"/"issue" (details last, so a cut only shortens the details), and
 * "page" carries path + query (the UTM tags ride in it). The relaunch keys are sent as well, for an Apps Script that
 * adds columns for them.
 */
function ticked(values) {
  return MODEL.consent.boxes.filter((b) => String(values[b.name] ?? "").trim() === "on").map((b) => b.short);
}

/**
 * Proof of consent: which boxes were ticked, the consent version, a SHA-256 of the exact texts shown (so a record can
 * be matched to doc/consent/ even if the version id were forgotten), the server time, the visitor IP, user agent and page.
 */
async function consentRecord(values, request) {
  const C = MODEL.consent;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(C.boxes.map((b) => b.name + "=" + b.text).join("\n")));
  const hash = [...new Uint8Array(digest)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 16);
  const page = pageOf(values, request);
  const rec = {
    consent_version: C.version,
    consent_text_hash: hash,
    consent_at: new Date().toISOString(),
    consent_ip: (request.headers.get("cf-connecting-ip") || "unknown").slice(0, 64),
    consent_ua: (request.headers.get("user-agent") || "").slice(0, 300),
    consent_page: new URL(page.pathname + page.search, new URL(request.url).origin).href.slice(0, 500),
  };
  for (const b of C.boxes) rec[b.name] = String(values[b.name] ?? "").trim() === "on" ? "yes" : "no";
  const on = ticked(values);
  // goes FIRST in the summary: the live sheet script cuts it at 500 characters, so a long "details" can never push it out
  rec.summary = "Consent " + C.version + " [" + (on.join(",") || "none") + "] at " + rec.consent_at + " ip " + rec.consent_ip + " txt " + hash;
  return rec;
}

function payload(values, request, verifyMode, consent) {
  const v = (k) => String(values[k] ?? "").trim();
  const page = pageOf(values, request);
  const utm = Object.fromEntries(UTM.map((k) => [k, (page.searchParams.get(k) || "").slice(0, 200)]).filter(([, x]) => x));
  const seatsN = Number.parseInt(v("seats"), 10);
  const seats = Number.isFinite(seatsN) && seatsN >= 1 && seatsN <= 10 ? String(seatsN) : "";
  const label = (name) => MODEL.fields.find((f) => f.name === name)?.label ?? name;
  const summary = [
    "Source: " + SOURCE,
    consent.summary,
    v("role") && label("role") + " " + v("role"),
    v("callers") && label("callers") + " " + v("callers") + (seats ? " (seat selector: " + seats + ")" : ""),
    v("market") && label("market") + ": " + v("market"),
    v("goal") && label("goal") + " " + v("goal"),
    v("crm") && label("crm") + ": " + v("crm"),
    Object.keys(utm).length && "UTM: " + new URLSearchParams(utm).toString(),
    v("details") && label("details") + ": " + v("details"),
  ]
    .filter(Boolean)
    .join(" | ");
  const out = {
    // the keys the live sheet stores (book.js shape)
    name: v("name"),
    company: v("company"),
    email: v("email"),
    phone: v("phone"),
    needs: summary,
    issue: summary,
    page: (page.pathname + page.search).slice(0, 500),
    browser: (request.headers.get("user-agent") || "").slice(0, 300),
    // relaunch keys
    role: v("role"),
    market: v("market"),
    callers: v("callers"),
    seats,
    goal: v("goal"),
    crm: v("crm"),
    details: v("details"),
    source: SOURCE,
    referrer: v("referrer").slice(0, 500),
    timestamp: new Date().toISOString(),
    verified: verifyMode,
    ...utm,
    ...Object.fromEntries(Object.entries(consent).filter(([k]) => k !== "summary")),
  };
  return Object.fromEntries(Object.entries(out).filter(([, x]) => x !== ""));
}

async function forward(env, data) {
  const endpoint = env.LEAD_SHEET_ENDPOINT || OLD_SHEET_ENDPOINT;
  let status = 0;
  let text = "";
  try {
    const r = await fetch(endpoint, {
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
  return { ok, status, body: text.slice(0, 160) };
}

function json(o, status) {
  return new Response(JSON.stringify(o), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** No-JavaScript failure: the visitor's own words stay on screen, with what to fix, and a way back. */
function errorPage(f, values) {
  const reason = f.code === "verification" ? M.verification + " " + M.retry : M.retry;
  const rows = MODEL.fields
    .map((fd) => {
      const val = String(values[fd.name] ?? "").trim();
      const err = f.fields && f.fields[fd.name];
      if (!val && !err) return "";
      return (
        "<dt>" + esc(fd.label) + "</dt><dd>" + (val ? esc(val) : "&nbsp;") + "</dd>" +
        (err ? '<dd class="err">' + esc(M[err] ?? M.check) + "</dd>" : "")
      );
    })
    .join("");
  const on = ticked(values);
  const consentRow = on.length
    ? "<dt>" + esc(MODEL.consent.legend) + "</dt><dd>" + esc(MODEL.consent.boxes.filter((b) => on.includes(b.short)).map((b) => b.label).join(", ")) + "</dd>"
    : "";
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex"><title>' + esc(M.notSent) + "</title><style>" +
    "body{margin:0;font:1.0625rem/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;color:#15171c;background:#e5e6eb}" +
    "main{max-width:40rem;margin:0 auto;padding:48px 20px}h1{font-size:2rem;line-height:1.15;margin:0 0 12px}" +
    "h2{font-size:1.25rem;margin:32px 0 12px}dl{margin:0;padding:20px;background:#fff;border-radius:16px}" +
    "dt{font-weight:600;margin-top:12px}dt:first-child{margin-top:0}dd{margin:2px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}" +
    "dd.err{color:#b3261e;font-weight:600}a{display:inline-block;margin-top:28px;color:inherit;font-weight:600}" +
    "</style></head><body><main><h1>" + esc(M.notSent) + "</h1><p>" + esc(reason) + "</p>" +
    (rows ? "<h2>" + esc(M.details) + "</h2><dl>" + rows + consentRow + "</dl>" : "") +
    '<a href="' + FORM_PATH + '">' + esc(M.back) + "</a></main></body></html>";
  return new Response(html, {
    status: f.status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    },
  });
}
