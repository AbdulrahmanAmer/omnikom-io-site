/* Booking a 15-minute call with Omnikom (Cal.com, owner 2026-11-26; head brief OMNIKOM-IO-BOOKING).
   Every booking button is a plain link to the Cal.com page, so it works with JavaScript off. A normal click loads
   Cal.com's popup embed only then (no Cal.com request before a click) and opens the booking in a popup; if the embed
   script fails or is slow, the same link opens in a new tab. The booking is always made by the visitor, never for them. */

export const CAL_LINK = "dave-hany-palhwl/15min";
export const BOOKING_URL = "https://cal.com/" + CAL_LINK;
export const CAL_ORIGIN = "https://app.cal.com";
export const EMBED_SRC = "https://app.cal.com/embed/embed.js";
const EMBED_TIMEOUT_MS = 3000;

/** What we already know about the visitor; every field is optional. */
export type BookingPrefill = {
  name?: string;
  email?: string;
  phone?: string;
  /** the id the lead sheet gave this visitor's form row; Cal.com stores it as metadata[leadId] */
  leadId?: string;
  markets?: string;
};

/** The Cal.com field slugs of event 8069806 (read 2026-11-26 from the public event-types API). */
const FIELD = {
  phone: "attendeePhoneNumber",
  markets: "Which-markets-or-states-do-you-operate-in",
} as const;

/** A US phone as +1XXXXXXXXXX, an international one as +digits; anything else is left out (Cal.com rejects it). */
export function e164(phone: string | undefined): string | undefined {
  const raw = String(phone ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") && digits.length >= 8 && digits.length <= 15) return "+" + digits;
  if (digits.length === 10) return "+1" + digits;
  if (digits.length === 11 && digits.startsWith("1")) return "+" + digits;
  return undefined;
}

/** The prefill as Cal.com query parameters, in a fixed order; empty values are left out. */
export function prefillParams(prefill: BookingPrefill = {}): [string, string][] {
  const out: [string, string][] = [];
  const put = (key: string, value: string | undefined) => {
    const v = String(value ?? "").trim();
    if (v) out.push([key, v.slice(0, 300)]);
  };
  put("name", prefill.name);
  put("email", prefill.email);
  put(FIELD.phone, e164(prefill.phone));
  put(FIELD.markets, prefill.markets);
  put("metadata[leadId]", prefill.leadId);
  return out;
}

/** The booking page link with the prefill, every value encoded (&, +, spaces, accents). */
export function bookingUrl(prefill?: BookingPrefill): string {
  const query = new URLSearchParams(prefillParams(prefill)).toString();
  return query ? BOOKING_URL + "?" + query : BOOKING_URL;
}

type CalApi = ((...args: unknown[]) => void) & {
  q?: unknown[][];
  ns?: Record<string, unknown>;
  loaded?: boolean;
};
let ready: Promise<CalApi> | undefined;

/** Loads Cal.com's embed script once, the way Cal.com's own snippet does (a queue embed.js replays when it loads). */
export function loadCal(): Promise<CalApi> {
  if (ready) return ready;
  ready = new Promise<CalApi>((resolve, reject) => {
    const w = window as unknown as { Cal?: CalApi };
    const cal: CalApi =
      w.Cal ??
      Object.assign((...args: unknown[]) => void cal.q!.push(args), {
        q: [] as unknown[][],
        ns: {},
        loaded: true,
      });
    w.Cal = cal;
    let settled = false;
    const script = document.createElement("script");
    const fail = () => {
      if (settled) return;
      settled = true;
      ready = undefined;
      reject(new Error("cal-embed"));
    };
    const timer = window.setTimeout(fail, EMBED_TIMEOUT_MS);
    script.src = EMBED_SRC;
    script.async = true;
    script.onload = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(w.Cal ?? cal);
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      script.remove();
      fail();
    };
    document.head.appendChild(script);
    cal("init", { origin: CAL_ORIGIN });
  });
  return ready;
}

/** For tests: forget the loaded embed. */
export function resetBookingForTests() {
  ready = undefined;
  delete (window as unknown as { Cal?: unknown }).Cal;
}

function openInNewTab(url: string) {
  const tab = window.open(url, "_blank");
  if (tab) tab.opener = null;
  else window.location.assign(url);
}

/** A plain left click opens the popup; a new-tab click (Ctrl, Cmd, Shift, middle button) keeps the link's default. */
export function onBookClick(
  event: {
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    defaultPrevented: boolean;
    preventDefault(): void;
  },
  prefill?: BookingPrefill,
) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = bookingUrl(prefill);
  const config = Object.fromEntries(prefillParams(prefill));
  loadCal().then(
    (cal) => cal("modal", { calLink: CAL_LINK, calOrigin: CAL_ORIGIN, config }),
    () => openInNewTab(url),
  );
}
