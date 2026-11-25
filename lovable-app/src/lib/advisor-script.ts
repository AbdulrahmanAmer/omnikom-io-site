// Omnikom Advisor's scripted side: the guided team-planning flows behind the quick-reply buttons.
// Free-typed questions are answered in the browser by src/lib/advisor-engine (pre-written replies, no AI, no
// server). The flows below collect a few answers and hand them to the Get Started form.

export type AssistantFlow = "idle" | "cold-calling" | "production-team" | "support";

export interface AdvisorAnswers {
  businessType?: string;
  markets?: string;
  callers?: string;
  teamSize?: string;
  scope?: string;
}

export interface AssistantProgress {
  /** The service the conversation already named, set by the card at call time, so an idle "talk to someone" link follows
   * it (head CP4). Kept on progress, not as a third argument, so getScriptedReply keeps its (input, progress) shape. */
  knownInterest?: string | undefined;
  flow: AssistantFlow;
  step: number;
  answers?: AdvisorAnswers;
}

/** What the Get Started form is pre-filled with when the visitor follows the Advisor's link. */
export interface AdvisorHandoff {
  interest: string;
  businessType?: string | undefined;
  markets?: string | undefined;
  notes?: string | undefined;
}

export interface AssistantReply {
  text: string;
  quickReplies: string[];
  progress: AssistantProgress;
  showContactLink: boolean;
  handoff?: AdvisorHandoff | undefined;
}

export const faqChoices = [
  "What does cold calling cost?",
  "What is included?",
  "What services do you offer?",
];

const noFlow: AssistantProgress = { flow: "idle", step: 0 };
const menuReplies = ["Find more sellers", "Build a complete team", "Talk to someone"];

function reply(
  text: string,
  quickReplies: string[] = [],
  progress: AssistantProgress = noFlow,
  showContactLink = false,
  handoff?: AdvisorHandoff,
): AssistantReply {
  return { text, quickReplies, progress, showContactLink, handoff };
}

/** The form's business-type value for a visitor's answer, when it is clear. */
export function businessTypeOf(text: string): string | undefined {
  const t = text.toLowerCase();
  if (/wholesal/.test(t)) return "wholesaler";
  if (/investor|acquisition/.test(t)) return "investor";
  if (/brokerage|broker\b/.test(t)) return "brokerage";
  if (/\bteam\b|\bagents?\b|realtor/.test(t)) return "team";
  return undefined;
}

function notesOf(answers: AdvisorAnswers): string | undefined {
  const lines = [
    answers.callers && "Callers: " + answers.callers,
    answers.teamSize && "Team size: " + answers.teamSize,
    answers.scope && "Support: " + answers.scope,
  ].filter(Boolean);
  return lines.length ? "From Omnikom Advisor. " + lines.join(". ") + "." : undefined;
}

function handoffFor(interest: string, answers: AdvisorAnswers = {}): AdvisorHandoff {
  return {
    interest,
    businessType: answers.businessType ? businessTypeOf(answers.businessType) : undefined,
    markets: answers.markets,
    notes: notesOf(answers),
  };
}

function isHumanRequest(text: string) {
  return /talk to (?:a )?(?:person|human|someone|your team)|speak (?:to|with) (?:a )?(?:person|human|someone)|\bhuman\b|call me|contact me/i.test(
    text,
  );
}

function priceReply() {
  return reply(
    "Pricing starts at $1,299 per month for one dedicated caller. Larger teams and a managed Production Team are quoted around the roles and support you need. Would you like help choosing a starting point?",
    ["Find more sellers", "Build a complete team", "Talk to someone"],
  );
}

export function getScriptedReply(input: string, progress: AssistantProgress): AssistantReply {
  const text = input.trim().slice(0, 300);
  const normalized = text.toLowerCase();
  const answers = progress.answers ?? {};

  if (isHumanRequest(normalized)) {
    return reply(
      "Of course. Share a few details on the Get Started form and our team will contact you to talk it through.",
      ["Ask another question"],
      noFlow,
      true,
      handoffFor(progress.flow === "idle" ? (progress.knownInterest ?? "production-team") : interestOf(progress.flow), answers),
    );
  }

  if (/^ask another question$/i.test(text)) {
    return reply("Sure. What would you like to know about our pricing or services?", faqChoices);
  }

  if (/^(build my team|request my team plan|send my details)$/i.test(text)) {
    return reply(
      "Great. Use the button below to open the Get Started form. Anything you told me here is already filled in.",
      ["Ask another question"],
      noFlow,
      true,
      handoffFor(progress.flow === "idle" ? (progress.knownInterest ?? "production-team") : interestOf(progress.flow), answers),
    );
  }

  if (progress.flow === "cold-calling") {
    if (progress.step === 1) {
      return reply("Which state or markets are you targeting?", [], {
        flow: "cold-calling",
        step: 2,
        answers: { ...answers, businessType: text },
      });
    }
    if (progress.step === 2) {
      return reply(
        "Are you thinking about one caller, two to four, or five or more?",
        ["One caller", "Two to four callers", "Five or more", "Not sure"],
        { flow: "cold-calling", step: 3, answers: { ...answers, markets: text } },
      );
    }
    if (progress.step === 3) {
      const done = { ...answers, callers: text };
      return reply(
        "Our dedicated caller service starts at $1,299 per month for one caller, with calling infrastructure and management included. Send your details and our team will scope the calling plan for your market. Your answers are already filled in.",
        ["Ask another question"],
        noFlow,
        true,
        handoffFor("cold-calling", done),
      );
    }
  }

  if (progress.flow === "production-team") {
    if (progress.step === 1) {
      return reply("What U.S. markets do you work in?", [], {
        flow: "production-team",
        step: 2,
        answers: { ...answers, teamSize: text },
      });
    }
    if (progress.step === 2) {
      const done = { ...answers, markets: text };
      return reply(
        "A Production Team is scoped around your existing people and processes; there is no flat package price. Send your details and our team will put together a plan for your business. Your answers are already filled in.",
        ["Ask another question"],
        noFlow,
        true,
        handoffFor("production-team", done),
      );
    }
  }

  if (progress.flow === "support") {
    if (progress.step === 1) {
      return reply(
        "Are you an agent team, brokerage, investor or acquisition company, or wholesaler?",
        ["Agent team", "Brokerage", "Investor or acquisition company", "Wholesaler"],
        { flow: "support", step: 2, answers: { ...answers, scope: text } },
      );
    }
    if (progress.step === 2) {
      return reply("Which state or markets are you targeting?", [], {
        flow: "support",
        step: 3,
        answers: { ...answers, businessType: text },
      });
    }
    if (progress.step === 3) {
      const done = { ...answers, markets: text };
      return reply(
        "Your support mix is scoped to your operation rather than a fixed package. Send your details and our team will suggest a starting point. Your answers are already filled in.",
        ["Ask another question"],
        noFlow,
        true,
        handoffFor("not-sure", done),
      );
    }
  }

  if (/\b(price|pricing|cost|costs|how much)\b/.test(normalized)) {
    return priceReply();
  }

  if (/\b(crm|records|data|database)\b/.test(normalized)) {
    return reply(
      "Omnikom works with your existing CRM and agreed handoffs. Your business keeps ownership of its records and client relationships.",
      menuReplies,
    );
  }

  if (/\b(guarantee|guaranteed|deals|appointments)\b/.test(normalized)) {
    return reply(
      "Omnikom provides managed execution and activity reporting, not guaranteed leads, appointments, or deals. Results depend on your market, prospect quality, follow-up, and other factors.",
      menuReplies,
    );
  }

  if (/\b(sellers?|cold calls?|calling|callers?|prospects?)\b/.test(normalized)) {
    return reply(
      "We provide dedicated, managed real estate callers for property-owner prospecting. Are you an agent team, brokerage, investor, or wholesaler?",
      ["Agent team", "Brokerage", "Investor or acquisition company", "Wholesaler"],
      { flow: "cold-calling", step: 1, answers: {} },
    );
  }

  if (/\b(complete team|full team|production team|all four)\b/.test(normalized)) {
    return reply(
      "We can connect prospecting, ISA follow-up, marketing execution, and transaction administration. How many agents or acquisition professionals are on your team, roughly?",
      ["Just me", "2 to 4", "5 or more", "Not sure"],
      { flow: "production-team", step: 1, answers: {} },
    );
  }

  if (/\b(follow.?up|isa|marketing|transactions?|admin)\b/.test(normalized)) {
    return reply(
      "We support lead qualification and follow-up, marketing execution, and administrative transaction coordination. Are you looking for one function or several together?",
      ["One function", "Several functions", "Talk to someone"],
      { flow: "support", step: 1, answers: {} },
    );
  }

  return reply(
    "I can help with seller prospecting, lead follow-up, marketing, transaction support, or a complete Production Team. What would you like to focus on?",
    [
      "Find more sellers",
      "Follow up with leads",
      "Marketing & transactions",
      "Build a complete team",
    ],
  );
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
