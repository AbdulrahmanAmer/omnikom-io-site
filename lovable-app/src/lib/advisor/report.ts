import { createCollector, type Collector } from "./report/collect.mjs";

const KEY = "omnikom-advisor-session";
const IDLE_MS = 30 * 60 * 1000;
/** THE report switch. false = the chat report is OFF: nothing is collected, no listener is set, no beacon is sent (head 20:40,
 * until CHATBOT's C4 redaction fix lands and its redact.mjs pin is swapped). The Pages Function has its own off state: it stores
 * nothing unless the environment variable ADVISOR_REPORT_ON is "1". advisor-report-off.test.ts fails if either could send. */
export const REPORT_ON = false as boolean;
// pack must be "omnikom-io" (the endpoint drops any other); version: at most 32 characters naming the pinned engine build.
// c3-<short sha of the code/main commit in pins.json>; change it with the pin swap.
const PACK = { meta: { pack: "omnikom-io", version: "c3-25f8334d", report: REPORT_ON } };

/** A random id per tab, kept in sessionStorage; a new one after 30 minutes away. */
function sessionId(): string {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as {
      id?: string;
      at?: number;
    } | null;
    const id = saved?.id && Date.now() - (saved.at ?? 0) < IDLE_MS ? saved.id : crypto.randomUUID();
    sessionStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() }));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** What the card gets while the report is off: it accepts every call and does nothing. */
const OFF: Collector = {
  session: "off",
  observe() {},
  mark() {},
  buildReport: () => null,
  send: () => false,
};

let collector: Collector | undefined;
/** One collector per tab. It sends on pagehide and when the tab is hidden: at most 3 sends, and only when the report changed. */
export function advisorReport(): Collector {
  if (collector) return collector;
  if (!REPORT_ON) return (collector = OFF);
  const c = createCollector({ pack: PACK, session: sessionId() });
  const flush = () => {
    c.send();
  };
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
  collector = c;
  return c;
}
