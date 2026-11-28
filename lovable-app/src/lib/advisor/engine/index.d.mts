// Types for the pinned engine entry (index.mjs is a byte-for-byte copy; this file is ours and is not pinned).
export interface AdvisorState {
  interest?: string;
  [key: string]: unknown;
}
export interface EngineReply {
  text: string;
  choices: string[];
  showContactLink: boolean;
  handoff?: AdvisorHandoff;
  band: string;
  intents: string[];
}
export interface AdvisorHandoff {
  interest: string;
  businessType?: string | undefined;
  markets?: string | undefined;
  notes?: string | undefined;
}
export type FlowName = "idle" | "cold-calling" | "production-team" | "support";
export interface FlowProgress {
  flow: FlowName;
  step: number;
  knownInterest?: string | undefined;
  answers?: Record<string, string | undefined>;
}
export interface ScriptedReply {
  text: string;
  quickReplies: string[];
  progress: FlowProgress;
  showContactLink: boolean;
  handoff?: AdvisorHandoff | undefined;
}
export interface AdvisorEntry {
  engine: {
    respond(state: AdvisorState, text: string): { state: AdvisorState; reply: EngineReply };
    observe(state: AdvisorState, text: string): AdvisorState;
  };
  initialState(): AdvisorState;
  flow: {
    faq: string[];
    enquiry: string[];
    scripted(text: string, progress: FlowProgress): ScriptedReply;
    route(text: string, progress: FlowProgress, chips: string[], fromScript: boolean): boolean;
  };
}
export function createAdvisor(pack: unknown): AdvisorEntry;
