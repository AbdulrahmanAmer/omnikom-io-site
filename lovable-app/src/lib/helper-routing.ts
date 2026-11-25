import type { AssistantProgress } from "./advisor-script";
import { businessTypeOf } from "./advisor-script";

export const enquiryChoices = [
  "Find more sellers",
  "Follow up with leads",
  "Marketing & transactions",
  "Build a complete team",
];

export function isSiteQuestion(text: string) {
  return /\?|^(what|how|does|do|can|is|are|which|who|where|when|why)\b|\b(price|pricing|cost|included|guarantee|records|crm)\b/i.test(
    text.trim(),
  );
}

/** Lines that are not a request to plan a team (head H6.1): cancelling, partners, press, legal, hiring on your own, billing. */
const NOT_PLANNING =
  /\b(cancel|stop|pause|quit|partner|media|press|legal|lawyer|attorney|upwork|fiverr|myself|my own|invoice|billing|customer of)\b/i;

/** Buyer lines the engine answers at once with the Get Started link (head H6.3, H8): timing, a quote, signing up, hiring, a caller count. */
const BUY_NOW =
  /\b(asap|urgent\w*|right away|today|tomorrow|this week|next week|monday|tuesday|wednesday|thursday|friday|start\w*|quote|proposal|contract|sign (?:me )?up|get (?:this |it )?going|hire|hiring)\b|\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a couple of|a few|several)\s+(?:dedicated\s+)?(?:callers?|seats?|reps?)\b/i;

const PLANNING =
  /\b(enquir\w*|inquir\w*|build my team)\b|\b(i|we)\s+(need|want|would like|am looking|are looking)\b/i;

/** Asking for a person goes to the script at any point (the old router's words; "call me at …" stays with the engine). */
const PERSON = /\b(talk to|speak to|human)\b/i;

/** Acknowledgements, "never mind" and topic requests are never a planning answer (live: they were stored as a market). */
const NOT_AN_ANSWER =
  /^(?:ok(?:ay)?|k|thanks?|thank you|thx|cool|great|nice|hm+|never ?mind|nvm|no|nope|not now|later|bye)\b|\b(?:tell me|about|explain|show me)\b/i;
const COUNT = /\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|couple|few|several|just me|solo)\b/i;

/** What each planning step asks for (the order of the steps in getScriptedReply). */
function stepAsks(progress: AssistantProgress) {
  const steps =
    progress.flow === "cold-calling"
      ? (["business", "markets", "count"] as const)
      : progress.flow === "production-team"
        ? (["count", "markets"] as const)
        : progress.flow === "support"
          ? (["chips", "business", "markets"] as const)
          : [];
  return steps[progress.step - 1];
}

/** Typed text continues a planning step only when it can be that step's answer (head H6.2). Chips are routed by routeToScript. */
export function flowAccepts(text: string, progress: AssistantProgress) {
  const t = text.trim();
  if (!/[a-z]{2}|\d/i.test(t) || NOT_AN_ANSWER.test(t)) return false;
  switch (stepAsks(progress)) {
    case "markets":
      return t.length <= 80;
    case "count":
      return COUNT.test(t);
    case "business":
      return businessTypeOf(t) !== undefined;
    default:
      return false;
  }
}

/** True when typed text goes to the scripted team planning; false sends it to the Advisor engine. */
export function shouldUseEnquiryScript(text: string, progress: AssistantProgress) {
  const t = text.trim();
  if (isSiteQuestion(t) || NOT_PLANNING.test(t)) return false;
  if (PERSON.test(t)) return true;
  if (progress.flow !== "idle") return flowAccepts(t, progress);
  if (enquiryChoices.includes(t)) return true;
  if (BUY_NOW.test(t)) return false;
  return PLANNING.test(t);
}

/** The card's router: a chip the script offered goes back to the script; everything else as shouldUseEnquiryScript decides. */
export function routeToScript(
  text: string,
  progress: AssistantProgress,
  chips: readonly string[],
  chipsFromScript: boolean,
) {
  const t = text.trim();
  if (chipsFromScript && chips.includes(t) && !isSiteQuestion(t)) return true;
  return shouldUseEnquiryScript(t, progress);
}
