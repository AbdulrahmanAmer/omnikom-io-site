// Types for advisor.js (the Pages Function logic), used by src/test/advisor-server.test.ts.
export interface AdvisorKnowledge {
  instructions: string;
  facts: Array<{ question: string; answer: string; keywords?: string[] }>;
}
export interface AdvisorEnv {
  ANTHROPIC_API_KEY?: string;
  ADVISOR_MODEL?: string;
  ADVISOR_RATE_LIMIT?: string;
}
export function handleAdvisor(
  request: Request,
  env: AdvisorEnv,
  knowledge: AdvisorKnowledge,
  options?: { fetch?: (url: string | URL | Request, init?: RequestInit) => Promise<Response> },
): Promise<Response>;
export function toClaudeMessages(
  messages: Array<{ id: string; role: string; parts: Array<{ type: string; text?: string }> }>,
): Array<{ role: "user" | "assistant"; content: string }>;
