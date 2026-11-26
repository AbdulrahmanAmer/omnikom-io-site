import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { BookButton } from "@/components/book-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HANDOFF_KEY, takeHandoff } from "@/lib/advisor-script";
import type { BookingPrefill } from "@/lib/booking";
import { UTM_KEY } from "@/lib/utm";
import { CONSENT_TEXT, CONSENT_VERSION } from "../../deploy/lib/consent.js";

const serviceOptions = [
  { value: "cold-calling", label: "Cold Calling" },
  { value: "isa-follow-up", label: "ISA & Follow-Up" },
  { value: "marketing", label: "Marketing" },
  { value: "transaction-support", label: "Transaction Support" },
  { value: "production-team", label: "Complete Production Team" },
  { value: "not-sure", label: "Not Sure" },
] as const;

type ServiceValue = (typeof serviceOptions)[number]["value"];
const businessTypes = ["team", "brokerage", "investor", "wholesaler", "other"];
type Status = "idle" | "sending" | "sent" | "error";

function selectionForInterest(interest?: string): ServiceValue[] {
  const direct = serviceOptions.find((item) => item.value === interest);
  if (direct) return [direct.value];
  if (interest === "isa") return ["isa-follow-up"];
  if (interest === "transaction") return ["transaction-support"];
  if (interest === "production-team") return ["production-team"];
  return [];
}

// Cloudflare Turnstile (spam check). Loaded only once someone starts filling in the form.
const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__omkLeadTs";
const SITE_KEY = "0x4AAAAAAGPCkVgN0Jhhe11K";
const TEST_SITE_KEY = "1x00000000000000000000AA"; // Cloudflare's always-pass key, local testing only
const TOKEN_WAIT_MS = 12_000;

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id?: string): void;
  remove(id?: string): void;
  getResponse(id?: string): string | undefined;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
    __omkLeadTs?: () => void;
  }
}

let turnstileLoader: Promise<void> | undefined;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  turnstileLoader ??= new Promise<void>((resolve, reject) => {
    window.__omkLeadTs = () => resolve();
    const script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    script.onerror = () => {
      turnstileLoader = undefined;
      script.remove();
      reject(new Error("turnstile"));
    };
    document.head.appendChild(script);
  });
  return turnstileLoader;
}

const errorText: Record<string, string> = {
  invalid: "Some details are missing or not valid. Please check the form and try again.",
  verification: "We couldn't confirm this request came from a person. Please try again.",
  rate: "Too many tries in a short time. Please wait a minute and try again.",
};
const fallbackError = "Your request was not sent. Please try again in a minute.";
// The stored wording ends with these words; on the page they are links.
const CONSENT_LINKS_TAIL = " See our Privacy Policy and Terms.";
const CONSENT_LEAD = CONSENT_TEXT.endsWith(CONSENT_LINKS_TAIL)
  ? CONSENT_TEXT.slice(0, -CONSENT_LINKS_TAIL.length)
  : CONSENT_TEXT;

export function GetStartedForm({ interest }: { interest?: string }) {
  const [selectedServices, setSelectedServices] = useState<ServiceValue[]>(() =>
    selectionForInterest(interest),
  );
  const [businessType, setBusinessType] = useState("");
  const [markets, setMarkets] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [serviceError, setServiceError] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [booking, setBooking] = useState<BookingPrefill>({});
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string | undefined>(undefined);
  const tokenRef = useRef("");
  const sentRef = useRef<HTMLDivElement>(null);

  // The thank-you panel is much shorter than the form, so on a laptop it can land above the screen after sending.
  // Bring it into view (no smooth scroll: no motion we add) and move focus to it for screen readers and keyboards.
  useEffect(() => {
    if (status !== "sent") return;
    const panel = sentRef.current;
    if (!panel) return;
    // "instant": the page sets scroll-behavior: smooth (styles.css), which a bare scrollIntoView would follow
    panel.scrollIntoView({ block: "center", behavior: "instant" });
    panel.focus({ preventScroll: true });
  }, [status]);

  // Answers given to Omnikom Advisor fill in the form (only fields still empty).
  useEffect(() => {
    const apply = () => {
      const handoff = takeHandoff();
      if (!handoff) return;
      const type = handoff.businessType;
      if (type && businessTypes.includes(type)) setBusinessType((current) => current || type);
      if (handoff.markets) setMarkets((current) => current || handoff.markets!.slice(0, 300));
      if (handoff.notes) setNotes((current) => current || handoff.notes!.slice(0, 3000));
      const services = selectionForInterest(handoff.interest);
      if (services.length) setSelectedServices((current) => (current.length ? current : services));
      setStatus((current) => (current === "sent" ? "idle" : current));
    };
    apply();
    window.addEventListener(HANDOFF_KEY, apply);
    return () => window.removeEventListener(HANDOFF_KEY, apply);
  }, []);

  useEffect(() => {
    const services = selectionForInterest(interest);
    if (services.length) setSelectedServices((current) => (current.length ? current : services));
  }, [interest]);

  // The success panel replaces the form, so the spam-check widget goes with it; a new one starts with the next form.
  function dropTurnstile() {
    const id = widgetRef.current;
    widgetRef.current = undefined;
    tokenRef.current = "";
    if (!id) return;
    try {
      window.turnstile?.remove(id);
    } catch {
      /* already gone */
    }
  }

  function startTurnstile() {
    if (widgetRef.current || !slotRef.current) return;
    loadTurnstile()
      .then(() => {
        if (widgetRef.current || !slotRef.current || !window.turnstile) return;
        const local = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
        widgetRef.current = window.turnstile.render(slotRef.current, {
          sitekey: local ? TEST_SITE_KEY : SITE_KEY,
          appearance: "interaction-only",
          "response-field-name": "cf-turnstile-response",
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
        /* reported on submit */
      });
  }

  function tokenOf(id: string) {
    try {
      return window.turnstile?.getResponse(id) ?? "";
    } catch {
      return "";
    }
  }

  async function waitForToken(): Promise<string> {
    startTurnstile();
    const until = Date.now() + TOKEN_WAIT_MS;
    while (Date.now() < until) {
      const token = tokenRef.current || (widgetRef.current && tokenOf(widgetRef.current)) || "";
      if (token) return token;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    return "";
  }

  function toggleService(value: ServiceValue, checked: boolean) {
    setSelectedServices((current) => {
      const next = checked ? [...current, value] : current.filter((item) => item !== value);
      return Array.from(new Set(next));
    });
    setServiceError(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    if (selectedServices.length === 0) {
      setServiceError(true);
      return;
    }
    setServiceError(false);
    setError("");
    setStatus("sending");
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    let utm = "";
    try {
      utm = sessionStorage.getItem(UTM_KEY) ?? "";
    } catch {
      /* storage blocked */
    }
    try {
      const token = await waitForToken();
      if (!token) throw Object.assign(new Error("verification"), { code: "verification" });
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          name: field("name"),
          email: field("email"),
          phone: field("phone"),
          company: field("company"),
          businessType,
          services: selectedServices,
          markets: markets.trim(),
          notes: notes.trim(),
          consent: consent ? "yes" : "no",
          consent_version: CONSENT_VERSION,
          website: field("website"),
          page: window.location.pathname + window.location.search,
          referrer: document.referrer,
          utm,
          "cf-turnstile-response": token,
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        id?: string;
      };
      if (!response.ok || result.ok !== true) {
        throw Object.assign(new Error(result.error || "server"), { code: result.error });
      }
      // what the visitor typed, so "Pick a time now" opens Cal.com already filled in (and tied to this lead row)
      setBooking({
        name: field("name"),
        email: field("email"),
        phone: field("phone"),
        markets: markets.trim(),
        leadId: typeof result.id === "string" ? result.id : undefined,
      });
      formRef.current?.reset();
      setBusinessType("");
      setMarkets("");
      setNotes("");
      setSelectedServices([]);
      setConsent(false);
      dropTurnstile();
      setStatus("sent");
    } catch (failure) {
      const code = (failure as { code?: string }).code;
      setError((code && errorText[code]) || fallbackError);
      setStatus("error");
    } finally {
      tokenRef.current = "";
      if (widgetRef.current) {
        try {
          window.turnstile?.reset(widgetRef.current);
        } catch {
          dropTurnstile();
        }
      }
    }
  }

  if (status === "sent") {
    return (
      <div ref={sentRef} tabIndex={-1} className="inquiry-form form-sent" role="status">
        <h3>Thank you. Your request is in.</h3>
        <p>
          We'll review your market, goals and desired calling capacity, then contact you to discuss
          the campaign scope, onboarding, and commercial terms before activation.
        </p>
        <div className="form-sent-actions">
          <BookButton variant="default" label="Pick a time now" prefill={booking} />
          <Button type="button" variant="outline" onClick={() => setStatus("idle")}>
            Send another request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      className="inquiry-form"
      method="post"
      action="/api/lead"
      onSubmit={onSubmit}
      onFocus={startTurnstile}
      onPointerDown={startTurnstile}
      aria-busy={status === "sending"}
    >
      <div className="form-grid">
        <label className="form-field">
          <span>
            Full name <span className="required-mark">*</span>
          </span>
          <Input name="name" autoComplete="name" placeholder="Your name" maxLength={120} required />
        </label>
        <label className="form-field">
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
          />
        </label>
        <label className="form-field">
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
          />
        </label>
        <label className="form-field">
          <span>
            Company or team name <span className="required-mark">*</span>
          </span>
          <Input
            name="company"
            autoComplete="organization"
            placeholder="Company or team"
            maxLength={160}
            required
          />
        </label>
        <label className="form-field form-field-full">
          <span>
            What kind of real estate business are you? <span className="required-mark">*</span>
          </span>
          <select
            name="businessType"
            className="form-select"
            value={businessType}
            onChange={(event) => setBusinessType(event.target.value)}
            required
          >
            <option value="" disabled>
              Select one
            </option>
            <option value="team">Agent Team</option>
            <option value="brokerage">Brokerage</option>
            <option value="investor">Investor or Acquisition Company</option>
            <option value="wholesaler">Wholesaler</option>
            <option value="other">Other</option>
          </select>
        </label>
        <fieldset className="form-field form-field-full service-fieldset">
          <legend>
            What do you need help with? <span className="required-mark">*</span>
          </legend>
          <div className="service-checkbox-grid">
            {serviceOptions.map((option) => (
              <label key={option.value} className="service-checkbox-label">
                <Checkbox
                  checked={selectedServices.includes(option.value)}
                  onCheckedChange={(checked) => toggleService(option.value, checked === true)}
                  aria-label={option.label}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          {selectedServices.map((value) => (
            <input key={value} type="hidden" name="services" value={value} />
          ))}
          {serviceError ? (
            <p className="form-error" role="alert">
              Choose at least one support area.
            </p>
          ) : null}
        </fieldset>
        <label className="form-field form-field-full">
          <span>
            Primary state(s) or market(s) <span className="required-mark">*</span>
          </span>
          <Input
            name="markets"
            placeholder="e.g. Texas, Greater Phoenix"
            maxLength={300}
            value={markets}
            onChange={(event) => setMarkets(event.target.value)}
            required
          />
        </label>
        <label className="form-field form-field-full">
          <span>Anything else we should know?</span>
          <Textarea
            name="notes"
            rows={4}
            maxLength={3000}
            placeholder="Share a little about your team or goals."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
        <label className="form-consent form-field-full">
          <Checkbox
            checked={consent}
            onCheckedChange={(checked) => setConsent(checked === true)}
            aria-labelledby="form-consent-text"
          />
          <span id="form-consent-text">
            {CONSENT_LEAD} See our <Link to="/privacy">Privacy Policy</Link> and{" "}
            <Link to="/terms">Terms</Link>.
          </span>
        </label>
        <label className="form-trap" aria-hidden="true">
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div ref={slotRef} className="form-turnstile" />
      {error ? (
        <p className="form-result form-result-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="form-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Request My Team Plan"}{" "}
        <ArrowRight aria-hidden="true" />
      </Button>
      <p className="form-privacy">
        By submitting, you agree to be contacted about your request through the information you
        provided. See our <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </form>
  );
}
