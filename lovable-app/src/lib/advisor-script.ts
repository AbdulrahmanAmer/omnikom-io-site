// What the Get Started form is pre-filled with when the visitor follows the Advisor's link (saved by the card, read once by the
// form). The answers themselves come from the pinned engine and pack in src/lib/advisor/.

export type AssistantFlow = "idle" | "cold-calling" | "production-team" | "support";

export interface AdvisorHandoff {
  interest: string;
  businessType?: string | undefined;
  markets?: string | undefined;
  notes?: string | undefined;
}

export function interestOf(flow: AssistantFlow) {
  return flow === "cold-calling"
    ? "cold-calling"
    : flow === "production-team"
      ? "production-team"
      : "not-sure";
}

export const HANDOFF_KEY = "omnikom-advisor-handoff";

/** Saved when the Advisor shows its form link; the Get Started form reads it once. */
export function saveHandoff(handoff: AdvisorHandoff) {
  try {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ ...handoff, at: Date.now() }));
    // the form may already be on this page (Get Started shows the Advisor beside it)
    window.dispatchEvent(new Event(HANDOFF_KEY));
  } catch {
    /* storage blocked: the form simply starts empty */
  }
}

export function takeHandoff(maxAgeMs = 30 * 60 * 1000): AdvisorHandoff | undefined {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return undefined;
    sessionStorage.removeItem(HANDOFF_KEY);
    const data = JSON.parse(raw) as AdvisorHandoff & { at?: number };
    if (!data.at || Date.now() - data.at > maxAgeMs) return undefined;
    return data;
  } catch {
    return undefined;
  }
}
