export const pricingFaqs = [
  {
    question: "What is included in dedicated cold calling?",
    answer:
      "The standard service includes a dedicated full-time real estate caller, agreed market and campaign setup, calling technology and scripts, training, supervision, quality reviews, documented conversations, CRM handoff, and reporting. The monthly record allowance and scope are defined by the agreement.",
  },
  {
    question: "Does each data record represent a callable homeowner?",
    answer:
      "No. A data record does not necessarily represent a unique, reachable, or legally callable homeowner. List eligibility, criteria, and lawful use are agreed before service.",
  },
  {
    question: "How is a Managed Production Team priced?",
    answer:
      "The proposal defines roles, schedules, specialist support, campaigns, markets, workflow responsibilities, and CRM and reporting requirements. There is no flat Production Team price.",
  },
];

/** The six questions of /pricing, word for word from the handoff md (P2b). Only /pricing shows them; /faq keeps pricingFaqs. */
export const pricingPageQuestions = [
  {
    question: "How many callers should we start with?",
    answer:
      "It depends on your territory, eligible data volume, acquisition criteria, staffing budget and ability to follow up. More callers aren't always better if the market or client team can't absorb the activity.",
  },
  {
    question: "What does fully managed mean?",
    answer:
      "Omnikom coordinates agreed service-team hiring, training, tools, coaching, performance checks and reporting. It does not mean unlimited output or ownership of your sales process.",
  },
  {
    question: "Do you offer a free trial or refund guarantee?",
    answer:
      "No unconditional free trial, money-back guarantee or service credit is advertised unless the company first approves documented commercial terms. Ask about the applicable service agreement.",
  },
  {
    question: "Are ad spend and outside software costs included?",
    answer:
      "Not automatically. Your proposal identifies any third-party spend, subscriptions or items supplied by the client.",
  },
  {
    question: "Can we add services later?",
    answer: "Yes, subject to an agreed expansion scope and staffing capacity.",
  },
  {
    question: "Will you replace our CRM?",
    answer: "No. Supported integration or handoff is agreed during onboarding.",
  },
];

export type FaqGroup = { id: string; title: string; items: { question: string; answer: string }[] };

export const companyFaqGroups: FaqGroup[] = [
  {
    id: "general",
    title: "About Omnikom",
    items: [
      {
        question: "What does Omnikom do?",
        answer:
          "Omnikom provides fully managed real estate production support: Cold Calling & Seller Prospecting, ISA & Lead Conversion, Real Estate Marketing, and Transaction Coordination. Start with one function or connect them in a managed Production Team around your existing business.",
      },
      {
        question: "Who do you work with?",
        answer:
          "Producing agents, established teams, brokerages, real estate investors, wholesalers, and acquisition companies that want consistent execution without managing every support function internally.",
      },
      {
        question: "Is Omnikom a staffing agency or a software platform?",
        answer:
          "Omnikom is a managed real estate production-support partner. We combine people, workflows, and technology to deliver scoped services, including team oversight, coaching, quality checks, and coordination. We do not ask you to replace your CRM.",
      },
      {
        question: "Can you support different U.S. markets?",
        answer:
          "We can design schedules for Eastern, Central, Mountain, and Pacific markets, subject to campaign setup, available data, and applicable rules. Exact hours and coverage are agreed in the engagement; this is not a promise of 24/7 service or automatic territory exclusivity.",
      },
    ],
  },
  {
    id: "services",
    title: "Services",
    items: [
      {
        question: "Can we start with one service?",
        answer:
          "Yes. Start with your most important operational need and expand into additional functions when it makes sense. Some clients start with prospecting; others need a coordinated Production Team.",
      },
      {
        question: "What does ISA & Lead Conversion cover?",
        answer:
          "ISAs support inquiry response, permitted database reactivation, nurture, qualification, appointment coordination, and CRM notes. Cold callers initiate new property-owner conversations; ISAs develop incoming or existing interest. Approved calling, text, and email depend on agreed scope, consent, opt-outs, and applicable rules. Licensed professionals handle representation and closing activities.",
      },
      {
        question: "What does Real Estate Marketing include?",
        answer:
          "Scoped listing materials, content calendars, approved social and email campaigns, branded assets, and lead-flow coordination using your brand and tools. Your team approves facts, strategy, and brokerage compliance. Paid media, ad spend, advanced video, photography, new websites, large-scale SEO, and software fees are not automatically included.",
      },
      {
        question: "What does Transaction Coordination cover?",
        answer:
          "Broker-supervised administration: file setup, document follow-up, milestone reminders, authorized stakeholder updates, and brokerage review preparation. Responsibilities and file capacity depend on state rules, transaction type, brokerage procedures, and the proposal. Legal advice, contract interpretation, negotiations, and licensed or restricted work remain with authorized professionals.",
      },
      {
        question: "Will our Production Team be dedicated or shared?",
        answer:
          "The structure depends on the role and workload. Recurring high-volume functions may use dedicated staff, while specialist work can use agreed shared capacity. Your proposal defines the assignments, schedules, and capacity for your business.",
      },
    ],
  },
  {
    id: "working-together",
    title: "Working together",
    items: [
      {
        question: "Do you replace our CRM?",
        answer:
          "No. Your existing CRM remains your system of record, and your customer records remain yours. We agree on supported integrations, permissions, and handoffs before launch and work with your approved communication, calendar, and transaction tools.",
      },
      {
        question: "How do you work with our current team?",
        answer:
          "We agree on responsibilities, workflows, access, reporting, and handoffs. Omnikom manages the agreed operations, QA, coaching, and coordination; your agents, brokers, and acquisition professionals retain strategy, approvals, customer relationships, negotiations, and licensed responsibilities.",
      },
      {
        question: "How does setup work?",
        answer:
          "Share your markets, team structure, and bottlenecks. Together, we define responsibilities, coverage, workflows, and CRM handoffs, then coordinate training and launch. We review activity, quality, and next priorities as your business changes. See How It Works for details.",
      },
      {
        question: "How will we know what the team is doing?",
        answer:
          "You receive documented conversations, CRM-connected handoffs, and activity reporting agreed before launch.",
      },
      {
        question: "Do you guarantee seller leads, appointments, or closed transactions?",
        answer:
          "No. Results depend on market conditions, contact quality, outreach permissions, seller interest, your team's follow-up, and other factors. We focus on organized execution, useful conversations, clear qualification, and transparent reporting, not fixed lead quotas or guaranteed deals.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing",
    items: pricingFaqs,
  },
];
