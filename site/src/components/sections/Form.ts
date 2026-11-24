/**
 * Lead form enhancement (Form.astro). Without this script the form still posts as plain HTML (the Function answers
 * 303 -> /thank-you/ or an error page with the visitor's details). With it:
 * - our own messages, each tied to its field (aria-describedby + aria-invalid), first invalid field focused;
 * - fetch to /api/lead with Accept: application/json; the button is disabled and the mark "working" while sending;
 * - success ONLY when the Function answers 2xx with {ok:true} (it says so only after the sheet confirmed the row):
 *   the mark plays "done", then /thank-you/. Anything else (network error, 4xx, 5xx, a non-JSON answer) keeps the
 *   visitor here with their input as typed and a visible, announced error, ready to retry;
 * - ?callers=N from the seat selector preselects the caller count (clamped 1..10) and is posted as "seats";
 * - Turnstile loads on the first interaction with the form, so visitors who never touch it load no third-party code.
 *   Submit waits up to 12 s for its token; without one the Function refuses and the visitor sees the error.
 * Reduced motion: the mark never animates (its CSS is all under no-preference, and nothing here starts an animation).
 */
import { isEmail, isPhone, seatsPrefill } from "./FormFields.mjs";

declare global {
  interface Window {
    turnstile?: { render(el: HTMLElement, opts: Record<string, unknown>): string; reset(id?: string): void };
    __omkLeadTs?: () => void;
  }
}

const TS_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__omkLeadTs";
const TOKEN_WAIT_MS = 12_000;
const DONE_MAX_MS = 900;
const NOTCH_HOME_TOP = 95.77; // design-farm OmnikomMark.tsx
const NOTCH_HOME_BOTTOM = 22.63;
const NOTCH_CLOSE_MS = 300;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

document.querySelectorAll<HTMLFormElement>("form[data-lead-form]").forEach(enhance);

function enhance(form: HTMLFormElement) {
  const M: Record<string, string> = JSON.parse(form.dataset.messages || "{}");
  const success = form.dataset.success || "/thank-you/";
  const sitekey = form.dataset.sitekey || "";
  const btn = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
  const alertEl = form.querySelector<HTMLElement>("[data-lead-alert]")!;
  const statusEl = form.querySelector<HTMLElement>("[data-lead-status]")!;
  const mark = form.querySelector<SVGSVGElement>(".lead__mark");
  const slot = form.querySelector<HTMLElement>("[data-turnstile]");
  const boxes = Array.from(form.querySelectorAll<HTMLElement>("[data-field]"));
  const hidden = (name: string, value: string) => {
    const el = form.querySelector<HTMLInputElement>(`input[type=hidden][name="${name}"]`);
    if (el) el.value = value;
  };
  form.noValidate = true; // our messages replace the browser's bubbles; without JS the browser's still apply

  hidden("page", location.pathname + location.search);
  hidden("referrer", document.referrer.slice(0, 500));
  const callers = new URLSearchParams(location.search).get("callers");
  if (callers !== null) {
    const radios = Array.from(form.querySelectorAll<HTMLInputElement>('input[type=radio][name="callers"]'));
    const p = seatsPrefill(callers, radios.map((r) => r.value));
    if (p) {
      hidden("seats", String(p.seats));
      const r = radios.find((x) => x.value === p.option);
      if (r) r.checked = true;
    }
  }

  // ---- Turnstile, on first interaction ----
  let widget: string | undefined;
  let tsAsked = false;
  const loadTurnstile = () => {
    if (tsAsked || !slot || !sitekey) return;
    tsAsked = true;
    window.__omkLeadTs = () => {
      if (!window.turnstile || widget !== undefined) return;
      widget = window.turnstile.render(slot, {
        sitekey,
        "response-field-name": "cf-turnstile-response",
        size: "flexible",
        theme: "light",
        "refresh-expired": "auto",
      });
    };
    const s = document.createElement("script");
    s.src = TS_SRC;
    s.async = true;
    document.head.append(s);
  };
  form.addEventListener("focusin", loadTurnstile);
  form.addEventListener("pointerdown", loadTurnstile);
  const token = () => form.querySelector<HTMLInputElement>('input[name="cf-turnstile-response"]')?.value ?? "";
  async function waitForToken() {
    if (!slot || !sitekey) return;
    loadTurnstile();
    const until = Date.now() + TOKEN_WAIT_MS;
    while (!token() && Date.now() < until) await sleep(150);
  }

  // ---- field errors ----
  const controls = (box: HTMLElement) => Array.from(box.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"));
  function setError(box: HTMLElement, key: string | undefined) {
    const err = box.querySelector<HTMLElement>(".lead__err");
    box.classList.toggle("is-invalid", !!key);
    for (const c of controls(box)) {
      if (key) c.setAttribute("aria-invalid", "true");
      else c.removeAttribute("aria-invalid");
    }
    if (err) {
      err.textContent = key ? (M[key] ?? M.check) : "";
      err.hidden = !key;
    }
  }
  function valueOf(box: HTMLElement) {
    const cs = controls(box);
    if (cs[0]?.type === "radio") return (cs as HTMLInputElement[]).find((c) => c.checked)?.value ?? "";
    return (cs[0]?.value ?? "").trim();
  }
  function check(box: HTMLElement): string | undefined {
    const c = controls(box)[0];
    if (!c) return undefined;
    const v = valueOf(box);
    if (!v) return controls(box).some((x) => x.required) ? "required" : undefined;
    if (c.type === "email" && !isEmail(v)) return "email";
    if (c.type === "tel" && !isPhone(v)) return "phone";
    if (c.maxLength > 0 && v.length > c.maxLength) return "check";
    return undefined;
  }
  /** Shows errors (fieldName -> message key); focuses the first field in error. Returns how many. */
  function showErrors(errors: Record<string, string>) {
    let first: HTMLElement | undefined;
    for (const box of boxes) {
      const key = errors[box.dataset.field ?? ""];
      setError(box, key);
      if (key && !first) first = box;
    }
    if (first) controls(first)[0]?.focus();
    return first ? Object.keys(errors).length : 0;
  }
  form.addEventListener("change", (e) => {
    const box = (e.target as Element).closest<HTMLElement>("[data-field]");
    if (box?.classList.contains("is-invalid")) setError(box, check(box));
  });
  form.addEventListener("input", (e) => {
    const box = (e.target as Element).closest<HTMLElement>("[data-field]");
    if (box?.classList.contains("is-invalid") && !check(box)) setError(box, undefined);
  });

  // ---- the mark ----
  function markWorking() {
    if (mark && !reduce) mark.classList.add("is-working");
  }
  function markIdle() {
    mark?.classList.remove("is-working", "is-closing", "ds-mark--done", "is-playing");
  }
  function markDone(): Promise<void> {
    if (!mark || reduce) return Promise.resolve();
    const ring = mark.querySelector(".ds-mark__body .ds-mark__ring");
    const from = ring ? parseFloat(getComputedStyle(ring).strokeDashoffset) : NaN;
    mark.classList.remove("is-working");
    if (Number.isFinite(from)) {
      const to = Math.abs(from - NOTCH_HOME_TOP) <= Math.abs(from - NOTCH_HOME_BOTTOM) ? NOTCH_HOME_TOP : NOTCH_HOME_BOTTOM;
      mark.classList.add("is-closing");
      mark.querySelectorAll(".ds-mark__ring").forEach((r) =>
        r.animate({ strokeDashoffset: [from, to] }, { duration: NOTCH_CLOSE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }),
      );
    }
    mark.classList.add("ds-mark--done", "is-playing");
    return sleep(DONE_MAX_MS);
  }

  // ---- submit ----
  let sending = false;
  function idle() {
    sending = false;
    btn.disabled = false;
    form.classList.remove("is-sending");
    form.removeAttribute("aria-busy");
    statusEl.textContent = "";
    markIdle();
  }
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) idle(); // back from /thank-you/ out of the bfcache: never stuck in "sending"
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    alertEl.textContent = "";
    const errors: Record<string, string> = {};
    for (const box of boxes) {
      const key = check(box);
      if (key) errors[box.dataset.field ?? ""] = key;
    }
    if (showErrors(errors)) return;

    sending = true;
    btn.disabled = true;
    form.classList.add("is-sending");
    form.setAttribute("aria-busy", "true");
    statusEl.textContent = M.sending;
    markWorking();

    let ok = false;
    let data: { ok?: boolean; error?: string; fields?: Record<string, string> } | null = null;
    try {
      await waitForToken();
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
        credentials: "same-origin",
        cache: "no-store",
      });
      data = await res.json().catch(() => null);
      ok = res.ok && data?.ok === true;
    } catch {
      ok = false;
    }
    if (ok) {
      await markDone();
      location.assign(success);
      return; // leaving: stays disabled (pageshow resets it if the visitor comes back)
    }
    idle();
    if (data?.error === "invalid" && data.fields) showErrors(data.fields);
    alertEl.textContent = [M.notSent, data?.error === "verification" ? M.verification : "", M.retry].filter(Boolean).join(" ");
    if (!(data?.error === "invalid" && data.fields)) alertEl.focus();
    if (window.turnstile && widget !== undefined) window.turnstile.reset(widget); // a token is single-use
  });
}

export {};
