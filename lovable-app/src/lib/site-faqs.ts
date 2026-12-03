import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";

/** The six questions of /pricing, word for word from the handoff md (P2b). Only /pricing shows them. */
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

/** The six groups of /faq, word for word from the handoff md (P2b part 2); the price comes from pricing.ts. */
export const companyFaqGroups: FaqGroup[] = [
  {
    id: "about-omnikom",
    title: "About Omnikom",
    items: [
      {
        question: "What does Omnikom do?",
        answer:
          "Omnikom provides managed production support for U.S. real estate businesses through dedicated cold calling, ISA follow-up, marketing execution and broker-supervised administrative transaction coordination. Clients can select one solution or combine roles in a Production Team.",
      },
      {
        question: "Who is Omnikom built for?",
        answer:
          "Producing real estate agents and teams, brokerages, investors, wholesalers and acquisition companies with a defined market and people available to act on opportunities.",
      },
      {
        question: "Is Omnikom a VA agency or a CRM platform?",
        answer:
          "Omnikom is a managed service partner. We combine specialist people, operating processes, oversight and appropriate technology. Your CRM remains yours and acts as the system of record.",
      },
      {
        question: "Are your services available across the United States?",
        answer:
          "We can plan support across Eastern, Central, Mountain and Pacific time zones, subject to workforce availability, lawful contact practices, state rules, approved data and agreement terms. This does not imply 24/7 coverage or blanket territory exclusivity.",
      },
    ],
  },
  {
    id: "cold-calling",
    title: "Cold Calling",
    items: [
      {
        question: "What is included in dedicated cold calling?",
        answer:
          "A dedicated caller working an agreed schedule, market and campaign setup, appropriate calling tools, scripts, training, quality supervision, prospecting data workflows, documented seller conversations, CRM handoff and reporting within the contract.",
      },
      {
        question: "How much does one caller cost?",
        answer: `The current published starting price is from $${CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US")}/month for one dedicated caller. Your agreement states the exact scope, hours, allowances and any additional requirements.`,
      },
      {
        question: "How many owner records are included?",
        answer:
          "The record allowance and eligibility conditions are set out in the service agreement. Records may be duplicated, incomplete, unreachable or unsuitable for lawful contact. Do not assume every record is an available seller.",
      },
      {
        question: "Does Omnikom guarantee leads, appointments or deals?",
        answer:
          "No fixed volume of qualified sellers, appointments, listings or closings is guaranteed. We manage and report on agreed operational work and qualification standards.",
      },
      {
        question: "Can your callers work expired listings, FSBOs or absentee owners?",
        answer:
          "Potential campaign types depend on lawful data sources, applicable permissions, brokerage rules, target definitions and the agreed program. We review eligibility before launch.",
      },
      {
        question: "Can we use our existing prospecting lists?",
        answer:
          "Potentially, subject to source rights, lawful use, suppression rules, quality and the campaign agreement.",
      },
      {
        question: "Can Omnikom work exclusively in our county?",
        answer:
          "Exclusive territory arrangements are not included by default and require a separate written agreement and capacity assessment.",
      },
    ],
  },
  {
    id: "isa-lead-conversion",
    title: "ISA & Lead Conversion",
    items: [
      {
        question: "What's the difference between an ISA and a cold caller?",
        answer:
          "Cold callers initiate new property-owner conversations; ISAs help work assigned existing leads or interested contacts through permitted follow-up, qualification and next-step coordination.",
      },
      {
        question: "Can ISAs work old leads from our CRM?",
        answer:
          "Only if the data, consent, communication channels and applicable rules permit the planned outreach. A historical CRM entry is not automatically unlimited consent.",
      },
      {
        question: "Will an ISA book appointments?",
        answer:
          "Basic appointment coordination can be part of the agreed scope through the client's approved calendar. The agent or acquisition manager conducts the licensed or substantive sales conversation.",
      },
      {
        question: "Can follow-up happen by SMS and email?",
        answer:
          "Only where included in the engagement and compliant with applicable consent, opt-out and messaging rules.",
      },
    ],
  },
  {
    id: "marketing",
    title: "Marketing",
    items: [
      {
        question: "Does marketing include website development?",
        answer:
          "Not by default. Routine marketing support centers on approved listing materials, social/email content, campaigns, assets and inquiry routing. Website projects, advanced SEO and major creative production require explicit scope.",
      },
      {
        question: "Does Omnikom pay for ad spend?",
        answer:
          "Not unless expressly agreed. Third-party media, software and creative expenses should be identified in the proposal.",
      },
      {
        question: "Who approves listing claims and ads?",
        answer:
          "The client's authorized agents, brokers or marketing approvers. Omnikom coordinates agreed drafting and execution but does not take over broker supervision.",
      },
    ],
  },
  {
    id: "transaction-coordination",
    title: "Transaction Coordination",
    items: [
      {
        question: "Can your coordinators draft contracts or negotiate?",
        answer:
          "Not as independent unlicensed transaction coordinators. Restricted legal, brokerage and negotiation activities remain with appropriately licensed or authorized parties.",
      },
      {
        question: "Can you support different states and brokerages?",
        answer:
          "Yes where permitted and appropriately scoped, recognizing that workflows, documents and unlicensed-assistant rules differ by state and brokerage.",
      },
      {
        question: "Are files unlimited?",
        answer:
          "No. File capacity, transaction types, working hours and responsibilities are specified in the proposal.",
      },
    ],
  },
  {
    id: "working-together",
    title: "Working Together",
    items: [
      {
        question: "Will you replace our CRM?",
        answer:
          "No. Your approved CRM remains the system of record. We agree on integrations, authorized access and handoff methods before launch.",
      },
      {
        question: "What information do you need to get started?",
        answer:
          "Your business type, markets, team capacity, current CRM, goals, campaign or task scope, desired start date and people responsible for approvals and follow-up.",
      },
      {
        question: "Is every worker dedicated?",
        answer:
          "Not always. High-volume recurring work may be dedicated; specialist work may use defined shared capacity. Your agreement identifies the difference.",
      },
      {
        question: "How will we know the work is getting done?",
        answer:
          "The engagement defines reporting. Depending on the service, that can include call activity and opportunity handoff, ISA tasks, marketing deliverables and transaction milestone completion.",
      },
      {
        question: "Can we start small and expand?",
        answer:
          "Yes, subject to role availability and agreed capacity. Many businesses begin with a critical function and add support once their workflows are established.",
      },
      {
        question: "Do you offer a money-back guarantee?",
        answer: "Ask about the applicable agreement and service standards.",
      },
      {
        question: "Who owns the leads and customer relationships?",
        answer:
          "Ownership and data rights are governed by the agreement. Client-originated contacts and client relationships remain under the client's authority; Omnikom processes only what is authorized to deliver the service.",
      },
      {
        question: "Is this the same as hiring licensed real estate agents?",
        answer:
          "No. Our support roles are not presented as a substitute for licensed representation or broker supervision; restricted activities remain with appropriately authorized professionals.",
      },
    ],
  },
];
