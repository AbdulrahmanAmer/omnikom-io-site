import type { ServicePageData } from "@/lib/service-pages";

// Brief I: /insights and its four guides, word for word from the handoff copy. Each guide ends with its related links
// and its one call to action; each of the four service pages links its guide by the guide's H1.

/** The publish date of the four guides (Article datePublished and dateModified). */
export const INSIGHTS_DATE = "2026-12-03";

export const insightPages: ServicePageData[] = [
  {
    path: "/insights",
    h1: "Better Real Estate Operations Start With Better Decisions.",
    lead: "Practical guidance for the people responsible for seller conversations, team performance and the work behind each deal.",
    intro:
      "We believe good support starts with understanding the job. Explore clear explanations of common real estate production roles, how workflows fit together and how to evaluate whether your company needs more capacity.",
    sections: [],
    guides: [
      {
        label: "How to Build a Dedicated Real Estate Cold Calling Team",
        to: "/insights/real-estate-cold-calling-team",
      },
      {
        label: "ISA vs. Cold Caller: Which Does Your Team Need?",
        to: "/insights/isa-vs-cold-caller",
      },
      {
        label: "What Does a Real Estate Transaction Coordinator Do?",
        to: "/insights/real-estate-transaction-coordinator",
      },
      {
        label: "What Should a Real Estate Marketing Specialist Handle?",
        to: "/insights/real-estate-team-marketing-support",
      },
    ],
  },
  {
    path: "/insights/real-estate-cold-calling-team",
    h1: "How to Build a Real Estate Cold Calling Team That Your Agents Can Actually Use",
    lead: "A real estate cold calling team is more than the number of people assigned to dial. The value of the operation depends on whether the outreach matches your market, whether conversations are documented accurately and whether someone on your team is ready to act on appropriate next steps.",
    intro: [],
    sections: [
      {
        h2: "Start With the Business Outcome",
        paras: [
          "A listing-focused brokerage may want initial conversations with homeowners considering a sale. A rental investor may be screening for properties that fit a specific investment strategy. A wholesaler may be exploring off-market seller situations within a defined acquisition process. These goals require different qualification criteria, campaign rules and handoffs.",
          "Define a useful opportunity before you build a calling schedule. What information should a caller record? Who receives an interested owner? What qualifies for immediate action versus long-term follow-up? How quickly can your team realistically respond?",
        ],
      },
      {
        h2: "Separate Targeting From Outreach",
        paras: [
          "Property-owner data may include public records, licensed datasets or client-supplied lists. None automatically create permission to call. A list may also contain incomplete information, duplicates, disconnected numbers and owners who are not interested. Build processes for eligibility checks, suppression, opt-outs and lawful calling practices before evaluating productivity.",
        ],
      },
      {
        h2: "Give Callers a Clear Conversation Standard",
        paras: [
          "Good calls are not judged solely by speed or volume. Agents need concise introductions, accurate explanations, respectful listening and approved questions that capture real owner interest without pressuring someone. Record what the owner actually says rather than making assumptions from property characteristics.",
        ],
      },
      {
        h2: "Make Handoffs Actionable",
        paras: [
          "A vague “hot lead” status is not enough. A useful note explains the property, source, interest expressed, stated timing, whether follow-up is welcome and the next action. Your CRM should identify the person responsible for that action.",
        ],
      },
      {
        h2: "Review the Whole Workflow",
        paras: [
          "Track appropriate activity, meaningful owner conversations, documented seller interest, qualification accuracy and client-side follow-through separately. Ten conversations are not ten interested sellers. A promising opportunity is also not a signed transaction. Use the distinction to improve both callers' training and the team's response process.",
        ],
      },
      {
        h2: "Hire or Outsource?",
        paras: [
          "An internal team offers direct day-to-day control but requires management, recruiting, data operations, calling tools and quality oversight. A managed provider can take on defined responsibilities, but should still be evaluated for transparency, legal safeguards, data practices and CRM integration.",
          "**Where Omnikom fits:** We manage real estate seller outreach, qualification documentation, caller supervision and agreed handoffs so your closers can focus on the next conversation.",
        ],
        cta: { label: "Explore a Dedicated Calling Team", to: "/solutions/cold-calling" },
      },
    ],
    related: [
      { label: "Cold Calling & Seller Prospecting", to: "/solutions/cold-calling" },
      { label: "ISA & Lead Conversion", to: "/solutions/isa-lead-conversion" },
    ],
  },
  {
    path: "/insights/isa-vs-cold-caller",
    h1: "Real Estate ISA vs. Cold Caller: Which One Does Your Team Actually Need?",
    lead: "A cold caller and an inside sales agent can both spend time on the phone. The difference is usually the stage of the relationship they support and the operating responsibilities around their conversations.",
    intro: [],
    sections: [
      {
        h2: "What Cold Callers Do",
        paras: [
          "A cold calling role focuses on starting new, appropriately permitted conversations. For real estate companies this may involve approved homeowner prospecting campaigns, gathering factual context, identifying expressed interest and passing a well-documented next step into the client workflow. The core discipline is outreach.",
        ],
      },
      {
        h2: "What ISAs Do",
        paras: [
          "An inside sales role generally focuses on progressing inquiries and previously documented interest. An ISA may respond to inbound leads, work approved follow-up queues, check timing and motivation, coordinate appointment details and keep records accurate in the existing CRM. The core discipline is consistent lead progression.",
        ],
      },
      {
        h2: "Why Teams Confuse the Roles",
        paras: [
          "When a single person is expected to prospect, nurture every contact, manage scheduling, clean the CRM and update all agents, neither prospecting nor follow-up may receive consistent attention. That doesn't mean every team needs two full-time hires. It means the roles need defined priorities, workload and handoff rules.",
        ],
      },
      {
        h2: "When to Start With Cold Calling",
        paras: [
          "If your agents have the ability to follow up and close but lack new seller conversations, a dedicated outbound operation may be a logical starting point. Define your market and opportunity criteria first.",
        ],
      },
      {
        h2: "When to Start With an ISA",
        paras: [
          "If you already pay for leads, have a substantial database, or notice that inquiries sit without an assigned next action, improving follow-up may be more valuable than generating additional volume immediately. Review your records, communication permissions and agent availability before increasing outreach.",
        ],
      },
      {
        h2: "When to Combine Both",
        paras: [
          "A connected workflow allows callers to document an owner who may sell later, assigns appropriate permitted nurturing to the ISA and places a ready prospect in the licensed agent's calendar. Every step should remain visible in the CRM so responsibility doesn't disappear between roles.",
          "**Where Omnikom fits:** Start with whichever bottleneck is limiting your production, then add the complementary service when the workload warrants it.",
        ],
        cta: { label: "Find the Right Starting Role", to: "/get-started" },
      },
    ],
    related: [
      { label: "ISA & Lead Conversion", to: "/solutions/isa-lead-conversion" },
      { label: "Cold Calling", to: "/solutions/cold-calling" },
    ],
  },
  {
    path: "/insights/real-estate-transaction-coordinator",
    h1: "What Does a Real Estate Transaction Coordinator Do?",
    lead: "For an active real estate transaction, the signed agreement is only the beginning of a detailed administrative process. Documents need to be organized, tasks tracked, updates coordinated and the closing file kept complete under brokerage rules. A transaction coordinator can help with that work, provided the role respects the rules of the state and supervising broker.",
    intro: [],
    sections: [
      {
        h2: "Typical Administrative Responsibilities",
        paras: [
          "Depending on the applicable rules and service agreement, a coordinator may open files in an approved transaction system, follow a checklist, track dates supplied by the agent or broker, request missing administrative items, monitor signature status and circulate authorized status updates. After closing, the coordinator may help ensure records are organized for the brokerage's files.",
        ],
      },
      {
        h2: "What the Role Does Not Automatically Include",
        paras: [
          "Real estate law varies by jurisdiction. An unlicensed coordinator should not be presented as independently interpreting contracts, giving legal advice, negotiating terms, making brokerage compliance judgments or performing activities reserved to licensed professionals. Those responsibilities remain with the authorized parties.",
        ],
      },
      {
        h2: "When Does a Team Benefit?",
        paras: [
          "As transaction volume increases, agents can lose time switching between clients and checklists. A documented administrative process can reduce the number of routine reminders an agent must personally manage. It can also make file status clearer when several agents and service providers work on the same transaction.",
        ],
      },
      {
        h2: "How to Evaluate Coordination Support",
        paras: [
          "Before choosing a provider, ask which tasks it will perform, which state and brokerage requirements apply, who reviews the work, how files are accessed and protected, what the monthly or per-file capacity is and how exceptions are escalated. A low headline price without a clear task scope can create more work rather than less.",
        ],
      },
      {
        h2: "Where Omnikom Fits",
        paras: [
          "Omnikom provides broker-supervised administrative transaction support as a scoped service or part of a broader real estate Production Team. Your broker and licensed agents retain the transaction decisions; our role is to help organize the approved work around them.",
        ],
        cta: { label: "Discuss Transaction Support", interest: "transaction" },
      },
    ],
    related: [
      { label: "Transaction Coordination", to: "/solutions/transaction-coordination" },
      { label: "Production Teams", to: "/production-teams" },
    ],
  },
  {
    path: "/insights/real-estate-team-marketing-support",
    h1: "What Should a Real Estate Marketing Specialist Handle for a Producing Team?",
    lead: "Real estate marketing is not one campaign. It is a recurring cycle of presenting listings, communicating expertise, updating audiences, promoting events and handing inquiries to the right people. For a busy team, the challenge is often less about knowing what to publish and more about consistently completing the work with the right approvals.",
    intro: [],
    sections: [
      {
        h2: "Start With the Repeatable Tasks",
        paras: [
          "Many teams can benefit from a marketing calendar, reusable branded templates, listing launch checklists, social scheduling, approved email communication and routine performance reporting. These are activities that can be documented and assigned without requiring the team lead to personally recreate the process each week.",
        ],
      },
      {
        h2: "Keep Agents and Brokers in Control of Claims",
        paras: [
          "Property details, agency disclosures, advertising claims, imagery rights and fair housing rules need the appropriate review. A marketing specialist can prepare materials, but shouldn't be treated as the final authority on legal or factual matters. Make the approval path explicit.",
        ],
      },
      {
        h2: "Connect Marketing to Lead Follow-Up",
        paras: [
          "Marketing is less useful when inquiries arrive without ownership. Every approved landing page, social campaign or open-house communication should have a clear route into the team's existing CRM or lead management process. Decide who responds and how next steps are tracked before promoting the campaign.",
        ],
      },
      {
        h2: "Know When You Need a Specialist Rather Than an Agency",
        paras: [
          "If your primary need is monthly execution of already established messaging, a dedicated or shared specialist may fit. If you need an entire brand strategy, a new website, extensive video production or complex paid-media management, those are materially different scopes and should be evaluated separately.",
        ],
      },
      {
        h2: "Where Omnikom Fits",
        paras: [
          "Omnikom supports approved listing materials, content calendars, social and email execution, campaign coordination and inquiry handoffs within a clear service scope. We work alongside your brokerage's approvals and existing marketing technology.",
        ],
        cta: { label: "Explore Marketing Support", interest: "marketing" },
      },
    ],
    related: [
      { label: "Real Estate Marketing", to: "/solutions/real-estate-marketing" },
      { label: "ISA & Lead Conversion", to: "/solutions/isa-lead-conversion" },
    ],
  },
];

/** The SEO title and meta description of each page; the crumb of a guide is its H1. */
export const insightSeo: Record<string, { title: string; description: string; crumb: string }> = {
  "/insights": {
    title: "Real Estate Prospecting & Production Guides | Omnikom",
    description:
      "Practical guides to real estate cold calling, ISA follow-up, transaction coordination and marketing support for growing real estate teams.",
    crumb: "Insights",
  },
  "/insights/real-estate-cold-calling-team": {
    title: "How to Build a Real Estate Cold Calling Team | Omnikom",
    description:
      "Learn the roles, data, training, legal safeguards, CRM handoffs and measures needed to operate a real estate seller cold calling team.",
    crumb: "How to Build a Real Estate Cold Calling Team That Your Agents Can Actually Use",
  },
  "/insights/isa-vs-cold-caller": {
    title: "Real Estate ISA vs Cold Caller: Roles & Differences | Omnikom",
    description:
      "Understand how real estate cold callers and ISAs differ, where responsibilities overlap and how to decide which role your team needs first.",
    crumb: "Real Estate ISA vs. Cold Caller: Which One Does Your Team Actually Need?",
  },
  "/insights/real-estate-transaction-coordinator": {
    title: "What Does a Real Estate Transaction Coordinator Do? | Omnikom",
    description:
      "Learn the administrative work a transaction coordinator can support, where licensed responsibilities remain and when teams may benefit from TC help.",
    crumb: "What Does a Real Estate Transaction Coordinator Do?",
  },
  "/insights/real-estate-team-marketing-support": {
    title: "Real Estate Marketing Support: What to Delegate | Omnikom",
    description:
      "Discover which listing, social, email and campaign tasks a real estate marketing specialist can support and which decisions remain with the agent or broker.",
    crumb: "What Should a Real Estate Marketing Specialist Handle for a Producing Team?",
  },
};

/** The guide each service page links, labelled with the guide's H1. */
export const serviceGuide: Record<string, { label: string; to: string }> = {
  "/solutions/cold-calling": {
    label: "How to Build a Real Estate Cold Calling Team That Your Agents Can Actually Use",
    to: "/insights/real-estate-cold-calling-team",
  },
  "/solutions/isa-lead-conversion": {
    label: "Real Estate ISA vs. Cold Caller: Which One Does Your Team Actually Need?",
    to: "/insights/isa-vs-cold-caller",
  },
  "/solutions/transaction-coordination": {
    label: "What Does a Real Estate Transaction Coordinator Do?",
    to: "/insights/real-estate-transaction-coordinator",
  },
  "/solutions/real-estate-marketing": {
    label: "What Should a Real Estate Marketing Specialist Handle for a Producing Team?",
    to: "/insights/real-estate-team-marketing-support",
  },
};
