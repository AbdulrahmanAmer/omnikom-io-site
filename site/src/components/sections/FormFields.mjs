/**
 * Lead form model: ONE source for the form (Form.astro, at build time), its script (Form.ts, in the browser) and the
 * Pages Function (functions/api/lead.js, at the edge). Everything is read from the form section of
 * src/content/pages/contact.json:
 *   items[].title   the label; a trailing " *" marks the field required (A1's encoding)
 *   items[].body    radio options, separated by " / "
 *   cta             the submit label, and where a successful request lands (/thank-you/)
 *   _messages       the error and "sending" strings (copy gap I-09; interim wording, allowlisted in
 *                   tools/verbatim-allow.json until the owner supplies the CEO copy)
 * A label this file does not know fails the build: a field that is shown but never posted or forwarded would be a
 * silent drop, the failure this form exists to prevent (old repo commit bec8ca8).
 * Plain JavaScript with no imports, so the Function bundles it as is.
 */

/** Cloudflare's documented always-pass Turnstile test sitekey: the default for every build without PUBLIC_TURNSTILE_SITEKEY. */
export const TURNSTILE_TEST_SITEKEY = "1x00000000000000000000AA";

/** label (without " *") -> how the field is posted. name = the form field name the Function reads. */
export const SPECS = {
  "Full name": { name: "name", type: "text", autocomplete: "name", max: 200 },
  "Work email": { name: "email", type: "email", autocomplete: "email", max: 320, check: "email" },
  "Phone number": { name: "phone", type: "tel", autocomplete: "tel", max: 50, check: "phone" },
  "Company / brand name": { name: "company", type: "text", autocomplete: "organization", max: 200 },
  "I am a\u2026": { name: "role", type: "radio" },
  "Target state(s) or market(s)": { name: "market", type: "text", autocomplete: "off", max: 300 },
  "How many dedicated callers?": { name: "callers", type: "radio" },
  "What's your main goal?": { name: "goal", type: "radio" },
  "Current CRM": { name: "crm", type: "text", autocomplete: "off", max: 200 },
  "Additional details": { name: "details", type: "textarea", autocomplete: "off", max: 500 },
};

/**
 * The consent record (owner 2026-11-24 05:10). Four unchecked, optional boxes; the order here is the order of
 * contact.json form section _consent.boxes[]. Bump CONSENT_VERSION whenever any consent text changes, and add the new
 * text to doc/consent/ (the e2e test fails if the current text is not in the file for this version).
 */
export const CONSENT_VERSION = "2026-11-24-v1";
export const CONSENT_BOXES = [
  { name: "consent_email", short: "email" },
  { name: "consent_call", short: "call" },
  { name: "consent_sms", short: "sms" },
  { name: "consent_ai", short: "ai" },
];

/** Fields the sheet cannot do without; a content edit that drops one fails the build. */
const CORE = ["name", "email", "phone"];
export const MESSAGE_KEYS = ["sending", "required", "email", "phone", "check", "notSent", "retry", "verification", "details", "back"];

/**
 * @typedef {{ name: string, type: "text" | "email" | "tel" | "radio" | "textarea", autocomplete?: string, max: number,
 *   check?: "email" | "phone", label: string, required: boolean, options?: string[] }} Field
 * @typedef {{ fields: Field[], messages: Record<string, string>, successHref: string, submitLabel: string,
 *   consent: { version: string, legend: string, note: string, privacyLabel: string, termsLabel: string,
 *   boxes: { name: string, short: string, label: string, text: string }[] } }} FormModel
 */

/**
 * Built from the form section; throws (fails the build, or the Function's first request) on anything inconsistent.
 * @param {any} section
 * @returns {FormModel}
 */
export function formModel(section) {
  if (!section || section.kind !== "form") throw new Error("[form] formModel needs the form section of contact.json");
  const fields = (section.items ?? []).map((it, i) => {
    const raw = String(it.title ?? "").trim();
    const required = /\s\*$/.test(raw);
    const label = raw.replace(/\s*\*$/, "");
    const spec = SPECS[label];
    if (!spec) throw new Error(`[form] contact.json form item ${i} "${raw}" has no entry in FormFields.mjs SPECS: add one, or it would be shown but never forwarded`);
    const options = it.body ? it.body.split(" / ").map((o) => o.trim()).filter(Boolean) : undefined;
    if (spec.type === "radio" && !(options && options.length)) throw new Error(`[form] "${label}" is a choice field but has no " / " options in its body`);
    if (spec.type !== "radio" && options) throw new Error(`[form] "${label}" has options but FormFields.mjs makes it a ${spec.type} field`);
    return { ...spec, max: spec.max ?? 100, label, required, options };
  });
  const names = fields.map((f) => f.name);
  const dup = names.find((n, i) => names.indexOf(n) !== i);
  if (dup) throw new Error(`[form] two form items post the same field "${dup}"`);
  for (const n of CORE) if (!names.includes(n)) throw new Error(`[form] the form has no "${n}" field; the sheet needs it`);
  const messages = section._messages ?? {};
  const absent = MESSAGE_KEYS.filter((k) => typeof messages[k] !== "string" || !messages[k].trim());
  if (absent.length) throw new Error(`[form] contact.json form section _messages is missing: ${absent.join(", ")}`);
  const c = section._consent;
  const boxes = (c?.boxes ?? []);
  if (!c || boxes.length !== CONSENT_BOXES.length || boxes.some((b) => !String(b.label ?? "").trim() || !String(b.text ?? "").trim()) ||
    !c.legend || !c.note || !c.privacyLabel || !c.termsLabel)
    throw new Error(`[form] contact.json form section _consent needs legend, note, privacyLabel, termsLabel and ${CONSENT_BOXES.length} boxes with label and text`);
  const consent = {
    version: CONSENT_VERSION,
    legend: c.legend,
    note: c.note,
    privacyLabel: c.privacyLabel,
    termsLabel: c.termsLabel,
    boxes: CONSENT_BOXES.map((b, i) => ({ ...b, label: boxes[i].label, text: boxes[i].text })),
  };
  const success = section.cta?.href || "/thank-you/";
  return { fields, messages, consent, successHref: success, submitLabel: section.cta?.label ?? "" };
}

/** @param {string} v */
export function isEmail(v) {
  return /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/.test(v);
}
/** US numbers and anything with a country code: 7+ digits, digits and the usual separators only, optional extension. */
/** @param {string} v */
export function isPhone(v) {
  const digits = v.replace(/\D/g, "").length;
  return /^[\d\s()+.\-]+((x|ext\.?)\s*\d+)?$/i.test(v) && digits >= 7 && digits <= 21; // 15 + an extension
}

/** values: {name: string}. Returns {fieldName: messageKey} for every field in error (empty object = valid). */
/**
 * @param {FormModel} model
 * @param {Record<string, unknown>} values
 * @returns {Record<string, string>}
 */
export function validate(model, values) {
  const errors = {};
  for (const f of model.fields) {
    const v = String(values[f.name] ?? "").trim();
    if (!v) {
      if (f.required) errors[f.name] = "required";
      continue;
    }
    if (v.length > f.max) errors[f.name] = "check";
    else if (f.options && !f.options.includes(v)) errors[f.name] = "check";
    else if (f.check === "email" && !isEmail(v)) errors[f.name] = "email";
    else if (f.check === "phone" && !isPhone(v)) errors[f.name] = "phone";
  }
  // consent boxes: absent or "on" only (a browser sends "on" for a ticked box with no value attribute)
  for (const b of model.consent.boxes) {
    const v = values[b.name];
    if (v !== undefined && String(v).trim() !== "" && String(v).trim() !== "on") errors[b.name] = "check";
  }
  return errors;
}

/** ?callers=N from the seat selector: clamped to 1..10. Returns {seats, option} or null when N is not a number. */
/**
 * @param {string} raw
 * @param {string[]} options
 * @returns {{ seats: number, option: string | null } | null}
 */
export function seatsPrefill(raw, options) {
  const n = Number.parseInt(String(raw ?? ""), 10);
  if (!Number.isFinite(n)) return null;
  const seats = Math.min(10, Math.max(1, n));
  const exact = options.find((o) => o === String(seats));
  const plus = options
    .map((o) => ({ o, m: /^(\d+)\+$/.exec(o) }))
    .filter((x) => x.m && Number(x.m[1]) <= seats)
    .sort((a, b) => Number(b.m[1]) - Number(a.m[1]))[0];
  return { seats, option: exact ?? plus?.o ?? null };
}
