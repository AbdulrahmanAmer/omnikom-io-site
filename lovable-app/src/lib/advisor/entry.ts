// The card's answers come from the pinned engine (engine/index.mjs) and the pinned omnikom-io pack: one source, code/main.
// This file only builds the advisor once; it is its own chunk, loaded when the card opens (head A19).
import { createAdvisor } from "./engine/index.mjs";
import pack from "./packs/omnikom-io/pack.json";

export type {
  AdvisorEntry,
  AdvisorState,
  EngineReply,
  FlowProgress,
  ScriptedReply,
} from "./engine/index.mjs";

export const advisor = createAdvisor(pack);
export const faqChoices: string[] = [...advisor.flow.faq];
export const enquiryChoices: string[] = [...advisor.flow.enquiry];
