import { createCollector, type Collector } from "./collect.mjs";

const KEY = "omnikom-advisor-session";
const IDLE_MS = 30 * 60 * 1000;
// pack must be "omnikom-io" (the endpoint drops any other); version: at most 32 characters naming the site's engine build.
// site-<short sha of the last lovable commit that changed src/lib/advisor-engine>; change it with the engine.
const PACK = { meta: { pack: "omnikom-io", version: "site-5ae7e09", report: true } };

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

let collector: Collector | undefined;
/** One collector per tab. It sends on pagehide and when the tab is hidden: at most 3 sends, and only when the report changed. */
export function advisorReport(): Collector {
  if (collector) return collector;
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
