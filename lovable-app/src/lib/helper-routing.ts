import type { AssistantProgress } from "./advisor-script";

export const enquiryChoices = [
  "Find more sellers",
  "Follow up with leads",
  "Marketing & transactions",
  "Build a complete team",
];

export function isSiteQuestion(text: string) {
  return /\?|^(what|how|does|do|can|is|are|which)\b|\b(price|pricing|cost|included|guarantee|records|crm)\b/i.test(
    text.trim(),
  );
}

export function shouldUseEnquiryScript(text: string, progress: AssistantProgress) {
  if (isSiteQuestion(text)) return false;
  return (
    progress.flow !== "idle" ||
    enquiryChoices.includes(text) ||
    /\b(hire|enquir\w*|inquir\w*|proposal|build my team|talk to|speak to|human)\b|\b(i|we)\s+(need|want|would like|am looking|are looking)\b/i.test(
      text,
    )
  );
}
