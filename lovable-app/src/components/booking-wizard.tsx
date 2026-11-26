import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CAL_LINK, bookingUrl, loadCal } from "@/lib/booking";
import {
  BUSINESS_OPTIONS,
  SERVICE_OPTIONS,
  calConfig,
  onWizardOpen,
  startOf,
  type WizardPrefill,
} from "@/lib/booking-wizard";
import { TOKEN_WAIT_MS, loadTurnstile, turnstileSiteKey } from "@/lib/turnstile";
import { UTM_KEY } from "@/lib/utm";
import { CONSENT_TEXT, CONSENT_VERSION } from "../../deploy/lib/consent.js";

type Step = 1 | 2 | 3 | 4;
const STEP_TITLE: Record<Step, string> = {
  1: "About you",
  2: "Your business",
  3: "Pick a time",
  4: "You're booked",
};
const errorText: Record<string, string> = {
  invalid: "Some details are missing or not valid. Please check them and try again.",
  verification: "We couldn't confirm this request came from a person. Please try again.",
  rate: "Too many tries in a short time. Please wait a minute and try again.",
};
const fallbackError = "Your details were not saved. Please try again in a minute.";
const CONSENT_LINKS_TAIL = " See our Privacy Policy and Terms.";
const CONSENT_LEAD = CONSENT_TEXT.endsWith(CONSENT_LINKS_TAIL)
  ? CONSENT_TEXT.slice(0, -CONSENT_LINKS_TAIL.length)
  : CONSENT_TEXT;
const isBusiness = (v?: string) => BUSINESS_OPTIONS.some((o) => o.value === v);

function failure(code?: string) {
  return Object.assign(new Error(code || "server"), { code });
}

function when(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}

/** The one booking pop-up (mounted once in SiteShell, opened by every Book button). */
export function BookingWizard() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [fromForm, setFromForm] = useState(false);
  const [known, setKnown] = useState({ businessType: false, services: false, markets: false });
  const [about, setAbout] = useState({ name: "", email: "", phone: "" });
  const [consent, setConsent] = useState(false);
  const [businessType, setBusinessType] = useState("");
  const [services, setServices] = useState<string[]>([]);
  const [markets, setMarkets] = useState("");
  const [goal, setGoal] = useState("");
  const [notes, setNotes] = useState("");
  const [lead, setLead] = useState<{ id: string; proof?: string | undefined } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [calFailed, setCalFailed] = useState(false);
  const [bookedAt, setBookedAt] = useState<string>();
  const trapRef = useRef<HTMLInputElement>(null);
  // state, not refs: the pop-up content mounts a render after "open", and the effects must run once it is there
  const [slotEl, setSlotEl] = useState<HTMLDivElement | null>(null);
  const widgetRef = useRef<string | undefined>(undefined);
  const tokenRef = useRef("");
  const [calEl, setCalEl] = useState<HTMLDivElement | null>(null);

  useEffect(
    () =>
      onWizardOpen(({ prefill = {}, step: start }) => {
        const p: WizardPrefill = prefill;
        const businessKnown = isBusiness(p.businessType);
        setAbout({ name: p.name ?? "", email: p.email ?? "", phone: p.phone ?? "" });
        setConsent(false);
        setBusinessType(businessKnown ? (p.businessType ?? "") : "");
        setServices(p.services ?? []);
        setMarkets(p.markets ?? "");
        setGoal(p.goal ?? "");
        setNotes(p.notes ?? "");
        setKnown({
          businessType: businessKnown,
          services: !!p.services?.length,
          markets: !!p.markets?.trim(),
        });
        setError("");
        setBusy(false);
        setCalFailed(false);
        setBookedAt(undefined);
        const toCalendar = start === 3 && !!p.leadId;
        setLead(toCalendar ? { id: p.leadId ?? "" } : null);
        setFromForm(toCalendar);
        setStep(toCalendar ? 3 : 1);
        setOpen(true);
      }),
    [],
  );

  // Turnstile only while step 1 is on screen and not yet sent
  useEffect(() => {
    if (!open || step !== 1 || lead || !slotEl) return;
    let alive = true;
    loadTurnstile()
      .then(() => {
        if (!alive || widgetRef.current || !window.turnstile) return;
        widgetRef.current = window.turnstile.render(slotEl, {
          sitekey: turnstileSiteKey(),
          appearance: "interaction-only",
          callback: (token: string) => {
            tokenRef.current = token;
          },
          "expired-callback": () => {
            tokenRef.current = "";
          },
          "error-callback": () => {
            tokenRef.current = "";
          },
        });
      })
      .catch(() => {
        /* reported on Next */
      });
    return () => {
      alive = false;
      if (widgetRef.current) {
        try {
          window.turnstile?.remove(widgetRef.current);
        } catch {
          /* already gone */
        }
      }
      widgetRef.current = undefined;
      tokenRef.current = "";
    };
  }, [open, step, lead, slotEl]);

  // Cal.com loads only here, at step 3, inline in the pop-up, prefilled and carrying the lead id
  useEffect(() => {
    if (!open || step !== 3 || !calEl) return;
    const el = calEl;
    let alive = true;
    setCalFailed(false);
    loadCal().then(
      (cal) => {
        if (!alive) return;
        cal("inline", {
          elementOrSelector: el,
          calLink: CAL_LINK,
          config: calConfig(prefill()),
        });
        const done = (event: unknown) => {
          if (!alive) return;
          setBookedAt((at) => startOf(event) ?? at);
          setStep(4);
        };
        cal("on", { action: "bookingSuccessfulV2", callback: done });
        cal("on", { action: "bookingSuccessful", callback: done });
      },
      () => {
        if (alive) setCalFailed(true);
      },
    );
    return () => {
      alive = false;
      el.replaceChildren();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the calendar is built once per visit to step 3
  }, [open, step, calEl]);

  function prefill(): WizardPrefill {
    return {
      name: about.name,
      email: about.email,
      phone: about.phone,
      markets,
      leadId: lead?.id || undefined,
      businessType,
      services,
      goal,
    };
  }

  async function waitForToken(): Promise<string> {
    const until = Date.now() + TOKEN_WAIT_MS;
    while (Date.now() < until) {
      let token = tokenRef.current;
      if (!token && widgetRef.current) {
        try {
          token = window.turnstile?.getResponse(widgetRef.current) ?? "";
        } catch {
          token = "";
        }
      }
      if (token) return token;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    return "";
  }

  async function post(body: Record<string, unknown>) {
    const response = await fetch("/api/lead", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
    });
    const result = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      id?: string;
      proof?: string;
    };
    if (!response.ok || result.ok !== true) throw failure(result.error);
    return result;
  }

  async function sendAbout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (lead) {
      setStep(2);
      return;
    }
    setBusy(true);
    setError("");
    let utm = "";
    try {
      utm = sessionStorage.getItem(UTM_KEY) ?? "";
    } catch {
      /* storage blocked */
    }
    try {
      const token = await waitForToken();
      if (!token) throw failure("verification");
      const result = await post({
        source: "booking-wizard",
        name: about.name.trim(),
        email: about.email.trim(),
        phone: about.phone.trim(),
        consent: consent ? "yes" : "no",
        consent_version: CONSENT_VERSION,
        website: trapRef.current?.value ?? "",
        page: window.location.pathname + window.location.search,
        referrer: document.referrer,
        utm,
        "cf-turnstile-response": token,
      });
      const id = typeof result.id === "string" ? result.id : "";
      setLead({ id, proof: typeof result.proof === "string" ? result.proof : undefined });
      setStep(id ? 2 : 3);
    } catch (failed) {
      const code = (failed as { code?: string }).code;
      setError((code && errorText[code]) || fallbackError);
      tokenRef.current = "";
      try {
        if (widgetRef.current) window.turnstile?.reset(widgetRef.current);
      } catch {
        /* a new widget renders next time */
      }
    } finally {
      setBusy(false);
    }
  }

  async function sendBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!businessType) return setError("Choose what kind of business you are.");
    if (!services.length) return setError("Choose at least one support area.");
    if (!markets.trim()) return setError("Add your state(s) or market(s).");
    setError("");
    if (!lead?.proof) {
      setStep(3);
      return;
    }
    setBusy(true);
    try {
      await post({
        action: "update",
        id: lead.id,
        proof: lead.proof,
        businessType,
        services,
        markets: markets.trim(),
        goal: goal.trim(),
        notes,
      });
      setStep(3);
    } catch (failed) {
      const code = (failed as { code?: string }).code;
      setError(
        (code && errorText[code]) || "Your answers were not saved. Please try again in a minute.",
      );
    } finally {
      setBusy(false);
    }
  }

  const shown = step === 4 ? 3 : step;
  const errorLine = error ? (
    <p className="form-result form-result-error" role="alert">
      {error}
    </p>
  ) : null;
  const next = (text: string) => (
    <Button type="submit" size="lg" className="wizard-next" disabled={busy}>
      {busy ? "Saving…" : text} <ArrowRight aria-hidden="true" />
    </Button>
  );
  const back = (to: Step) => (
    <Button type="button" variant="outline" size="lg" onClick={() => (setError(""), setStep(to))}>
      <ArrowLeft aria-hidden="true" /> Back
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="booking-wizard" data-step={step}>
        <div className="wizard-head">
          <p className="wizard-step">Step {shown} of 3</p>
          <DialogTitle className="wizard-title">{STEP_TITLE[step]}</DialogTitle>
          <DialogDescription className="sr-only">Book a 15-min call with Omnikom</DialogDescription>
        </div>

        {step === 1 ? (
          <form className="wizard-form form-grid" onSubmit={sendAbout} aria-busy={busy}>
            <label className="form-field form-field-full">
              <span>
                Full name <span className="required-mark">*</span>
              </span>
              <Input
                name="name"
                autoComplete="name"
                placeholder="Your name"
                maxLength={120}
                required
                readOnly={!!lead}
                value={about.name}
                onChange={(e) => setAbout({ ...about, name: e.target.value })}
              />
            </label>
            <label className="form-field form-field-full">
              <span>
                Work email <span className="required-mark">*</span>
              </span>
              <Input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                maxLength={200}
                required
                readOnly={!!lead}
                value={about.email}
                onChange={(e) => setAbout({ ...about, email: e.target.value })}
              />
            </label>
            <label className="form-field form-field-full">
              <span>
                Phone number <span className="required-mark">*</span>
              </span>
              <Input
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="(555) 123-4567"
                maxLength={40}
                required
                readOnly={!!lead}
                value={about.phone}
                onChange={(e) => setAbout({ ...about, phone: e.target.value })}
              />
            </label>
            <label className="form-consent form-field-full">
              <Checkbox
                checked={consent}
                disabled={!!lead}
                onCheckedChange={(checked) => setConsent(checked === true)}
                aria-labelledby="wizard-consent-text"
              />
              <span id="wizard-consent-text">
                {CONSENT_LEAD} See our <Link to="/privacy">Privacy Policy</Link> and{" "}
                <Link to="/terms">Terms</Link>.
              </span>
            </label>
            <label className="form-trap" aria-hidden="true">
              Website
              <input ref={trapRef} name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <div ref={setSlotEl} className="form-turnstile" />
            {errorLine}
            <div className="wizard-actions form-field-full">{next("Next")}</div>
          </form>
        ) : null}

        {step === 2 ? (
          <form className="wizard-form form-grid" onSubmit={sendBusiness} aria-busy={busy}>
            {!known.businessType ? (
              <label className="form-field form-field-full">
                <span>
                  What kind of real estate business are you?{" "}
                  <span className="required-mark">*</span>
                </span>
                <select
                  name="businessType"
                  className="form-select"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select one
                  </option>
                  {BUSINESS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {!known.services ? (
              <fieldset className="form-field form-field-full service-fieldset">
                <legend>
                  What do you need help with? <span className="required-mark">*</span>
                </legend>
                <div className="service-checkbox-grid">
                  {SERVICE_OPTIONS.map((o) => (
                    <label key={o.value} className="service-checkbox-label">
                      <Checkbox
                        checked={services.includes(o.value)}
                        onCheckedChange={(checked) =>
                          setServices((now) =>
                            checked === true
                              ? [...new Set([...now, o.value])]
                              : now.filter((s) => s !== o.value),
                          )
                        }
                        aria-label={o.label}
                      />
                      <span>{o.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
            {!known.markets ? (
              <label className="form-field form-field-full">
                <span>
                  Primary state(s) or market(s) <span className="required-mark">*</span>
                </span>
                <Input
                  name="markets"
                  placeholder="e.g. Texas, Greater Phoenix"
                  maxLength={300}
                  value={markets}
                  onChange={(e) => setMarkets(e.target.value)}
                  required
                />
              </label>
            ) : null}
            <label className="form-field form-field-full">
              <span>Your biggest challenge or goal right now (optional)</span>
              <Textarea
                name="goal"
                rows={3}
                maxLength={1000}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </label>
            {errorLine}
            <div className="wizard-actions form-field-full">
              {back(1)}
              {next("Next: pick a time")}
            </div>
          </form>
        ) : null}

        {step === 3 ? (
          <div className="wizard-form">
            <div ref={setCalEl} className="wizard-cal" data-lead-id={lead?.id || undefined} />
            {calFailed ? (
              <p className="form-result form-result-error" role="alert">
                The calendar did not load.{" "}
                <a href={bookingUrl(prefill())} target="_blank" rel="noopener">
                  Open the booking page
                </a>
              </p>
            ) : null}
            {!fromForm ? <div className="wizard-actions">{back(2)}</div> : null}
          </div>
        ) : null}

        {step === 4 ? (
          <div className="wizard-done" role="status">
            {bookedAt ? (
              <p>
                Your call is booked for <strong>{when(bookedAt)}</strong>.
              </p>
            ) : (
              <p>Your call is booked.</p>
            )}
            <p>A confirmation email is on its way to you.</p>
            <div className="wizard-actions">
              <Button
                type="button"
                size="lg"
                className="wizard-next"
                onClick={() => setOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
