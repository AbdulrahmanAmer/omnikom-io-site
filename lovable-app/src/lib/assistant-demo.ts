
export type AssistantFlow = "idle" | "cold-calling" | "production-team" | "support";

export interface AssistantProgress {
  flow: AssistantFlow;
  step: number;
}

export interface AssistantReply {
  text: string;
  quickReplies: string[];
  progress: AssistantProgress;
  showContactLink: boolean;
}

const noFlow: AssistantProgress = { flow: "idle", step: 0 };
const contactReplies = ["Build My Team", "Ask another question"];

function reply(
  text: string,
  quickReplies: string[] = [],
  progress: AssistantProgress = noFlow,
  showContactLink = false,
): AssistantReply {
  return { text, quickReplies, progress, showContactLink };
}

function isHumanRequest(text: string) {
  return /talk to (?:a )?(?:person|human|someone)|speak to (?:a )?(?:person|human)|human/i.test(
    text,
  );
}

function priceReply(text: string) {
  return reply(
    "Pricing starts at $1,299 per month for one dedicated caller. Larger teams and a managed Production Team is quoted around the roles and support you need. Would you like help choosing a starting point?",
    ["Find more sellers", "Build a complete team", "Talk to someone"],
  );
}

export function getMockAssistantReply(input: string, progress: AssistantProgress): AssistantReply {
  const text = input.trim();
  const normalized = text.toLowerCase();

  if (isHumanRequest(normalized)) {
    return reply(
      "Absolutely. There is no live booking link configured in this demo, but you can preview the team inquiry form. Nothing you enter here will be sent or saved.",
      [],
      noFlow,
      true,
    );
  }

  if (progress.flow === "cold-calling") {
    if (progress.step === 1) {
      return reply("Which state or markets are you targeting?", [], { flow: "cold-calling", step: 2 });
    }
    if (progress.step === 2) {
      return reply(
        "Are you thinking about one caller, two to four, or five or more?",
        ["One caller", "Two to four callers", "Five or more", "Not sure"],
        { flow: "cold-calling", step: 3 },
      );
    }
    if (progress.step === 3) {
      return reply(
        "Our dedicated caller service starts at $1,299 per month for one caller, with calling infrastructure and management included. Want help scoping a team for your market?",
        contactReplies,
      );
    }
  }

  if (progress.flow === "production-team") {
    if (progress.step === 1) {
      return reply(
        "How many agents or acquisition professionals are on your team, roughly?",
        ["Just me", "2–4", "5 or more", "Not sure"],
        { flow: "production-team", step: 2 },
      );
    }
    if (progress.step === 2) {
      return reply("What U.S. markets do you work in?", [], { flow: "production-team", step: 3 });
    }
    if (progress.step === 3) {
      return reply(
        "A Production Team is scoped around your existing people and processes; there is no flat package price. You can preview the inquiry form, but this demo cannot send a request.",
        ["Build My Team", "Ask another question"],
      );
    }
  }

  if (progress.flow === "support") {
    if (progress.step === 1) {
      return reply(
        "Are you an agent team, brokerage, investor or acquisition company, or wholesaler?",
        ["Agent team", "Brokerage", "Investor or acquisition company", "Wholesaler"],
        { flow: "support", step: 2 },
      );
    }
    if (progress.step === 2) {
      return reply("Which state or markets are you targeting?", [], { flow: "support", step: 3 });
    }
    if (progress.step === 3) {
      return reply(
        "Your support mix is scoped to your operation rather than a fixed package. You can preview the inquiry form; this demo does not send or save your details.",
        contactReplies,
      );
    }
  }

  if (/\b(price|pricing|cost|how much)\b/.test(normalized)) {
    return priceReply(text);
  }

  if (/\b(crm|records|data|database)\b/.test(normalized)) {
    return reply(
      "Omnikom works with your existing CRM and agreed handoffs. Your business keeps ownership of its records and client relationships.",
      ["Find more sellers", "Build a complete team", "Talk to someone"],
    );
  }

  if (/\b(guarantee|guaranteed|deals|appointments)\b/.test(normalized)) {
    return reply(
      "Omnikom provides managed execution and activity reporting, not guaranteed leads, appointments, or deals. Results depend on your market, prospect quality, follow-up, and other factors.",
      ["Find more sellers", "Build a complete team", "Talk to someone"],
    );
  }

  if (/\b(sellers?|cold calls?|calling|callers?|prospects?)\b/.test(normalized)) {
    return reply(
      "We provide dedicated, managed real estate callers for property-owner prospecting. Are you an agent team, brokerage, investor, or wholesaler?",
      ["Agent team", "Brokerage", "Investor or acquisition company", "Wholesaler"],
      { flow: "cold-calling", step: 1 },
    );
  }

  if (/\b(complete team|full team|production team|all four)\b/.test(normalized)) {
    return reply(
      "We can connect prospecting, ISA follow-up, marketing execution, and transaction administration. How many agents or acquisition professionals are on your team, roughly?",
      ["Just me", "2–4", "5 or more", "Not sure"],
      { flow: "production-team", step: 1 },
    );
  }

  if (/\b(follow.?up|isa|marketing|transaction|admin)\b/.test(normalized)) {
    return reply(
      "We support lead qualification and follow-up, marketing execution, and administrative transaction coordination. Are you looking for one function or several together?",
      ["One function", "Several functions", "Talk to someone"],
      { flow: "support", step: 1 },
    );
  }

  return reply(
    "I can help with seller prospecting, lead follow-up, marketing, transaction support, or a complete Production Team. What would you like to focus on?",
    ["Find more sellers", "Follow up with leads", "Marketing & transactions", "Build a complete team"],
  );
}