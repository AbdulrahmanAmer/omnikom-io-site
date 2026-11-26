/* The booking pop-up (Round 2 A, owner 2026-11-26 16:06): every "Book a 15-min call" button opens it. Step 1 saves the
   lead (name, email, phone), step 2 fills that row's answers, step 3 is the Cal.com calendar carrying the lead id. */
import { prefillParams, type BookingPrefill } from "@/lib/booking";

export type WizardPrefill = BookingPrefill & {
  businessType?: string | undefined;
  services?: string[] | undefined;
  goal?: string | undefined;
  /** what the Advisor chat captured that has no question of its own (e.g. "Callers: One caller") */
  notes?: string | undefined;
};
export interface WizardOpen {
  prefill?: WizardPrefill | undefined;
  /** 3 = straight to the calendar (the Get Started thank-you, which already saved the row) */
  step?: 1 | 3 | undefined;
}

let listener: ((open: WizardOpen) => void) | undefined;
/** The pop-up registers here (one per page, in SiteShell). Returns the unsubscribe. */
export function onWizardOpen(fn: (open: WizardOpen) => void) {
  listener = fn;
  return () => {
    if (listener === fn) listener = undefined;
  };
}
/** false when no pop-up is on the page (the button then keeps its plain link). */
export function openBookingWizard(open: WizardOpen = {}) {
  if (!listener) return false;
  listener(open);
  return true;
}

/** The same choices and words as the Get Started form. */
export const BUSINESS_OPTIONS = [
  { value: "team", label: "Agent Team" },
  { value: "brokerage", label: "Brokerage" },
  { value: "investor", label: "Investor or Acquisition Company" },
  { value: "wholesaler", label: "Wholesaler" },
  { value: "other", label: "Other" },
] as const;
export const SERVICE_OPTIONS = [
  { value: "cold-calling", label: "Cold Calling" },
  { value: "isa-follow-up", label: "ISA & Follow-Up" },
  { value: "marketing", label: "Marketing" },
  { value: "transaction-support", label: "Transaction Support" },
  { value: "production-team", label: "Complete Production Team" },
  { value: "not-sure", label: "Not Sure" },
] as const;

/** The Advisor's "interest" as the form's service choices (same rule as the Get Started form). */
export function servicesForInterest(interest?: string): string[] {
  if (SERVICE_OPTIONS.some((o) => o.value === interest)) return [interest as string];
  if (interest === "isa") return ["isa-follow-up"];
  if (interest === "transaction") return ["transaction-support"];
  return [];
}

/** Cal.com event 8069806's own field slugs and option labels (public event-types API, read 2026-11-26). */
export const CAL_FIELD = {
  business: "What-best-describes-your-real-estate-business",
  services: "Which-services-are-you-interested-in",
  goal: "What-is-your-biggest-challenge-or-goal-right-now",
} as const;
const CAL_BUSINESS: Record<string, string> = {
  team: "Team",
  brokerage: "Brokerage",
  investor: "Investor",
  wholesaler: "Wholesaler",
  other: "Other",
};
const CAL_SERVICES: Record<string, string> = {
  "cold-calling": "Cold Calling",
  "isa-follow-up": "ISA & Lead Follow-Up",
  marketing: "Marketing",
  "transaction-support": "Transaction Coordination",
  "production-team": "Complete Production Team",
};

/** The calendar's prefill: name, email, phone, markets, the lead id, and the answers. Several services go as a list:
    the embed repeats the param and Cal.com prefills each value of a multi-select (cal.com/help/bookings/prefill-fields). */
export function calConfig(p: WizardPrefill = {}): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = Object.fromEntries(prefillParams(p));
  const business = p.businessType ? CAL_BUSINESS[p.businessType] : undefined;
  if (business) out[CAL_FIELD.business] = business;
  const services = (p.services ?? []).map((s) => CAL_SERVICES[s]).filter((s): s is string => !!s);
  if (services.length) out[CAL_FIELD.services] = services.length === 1 ? services[0]! : services;
  const goal = p.goal?.trim();
  if (goal) out[CAL_FIELD.goal] = goal.slice(0, 500);
  return out;
}

/** The booked start time from Cal.com's success event (bookingSuccessfulV2: data.startTime; older: data.date). */
export function startOf(event: unknown): string | undefined {
  const data = (event as { detail?: { data?: Record<string, unknown> } } | undefined)?.detail?.data;
  const booking = data?.["booking"] as { startTime?: unknown } | undefined;
  const value = data?.["startTime"] ?? data?.["date"] ?? booking?.startTime;
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : undefined;
}
