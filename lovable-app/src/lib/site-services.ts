import { ClipboardList, Headset, Megaphone, PhoneCall } from "lucide-react";

// `body` and `helps` stay detailed: they ground Omnikom Advisor's answers.
// `summary` and `points` are the short versions shown on the Solutions page.
export const solutions = [
  {
    id: "cold-calling",
    icon: PhoneCall,
    name: "Cold Calling & Seller Prospecting",
    title: "Find the Sellers Your Team Hasn't Reached Yet.",
    summary:
      "Dedicated, real estate-trained callers start seller conversations in your markets and hand useful next steps to your team.",
    points: [
      "Off-market seller prospecting",
      "Campaign setup, calling tools, and supervision",
      "Documented handoff into your CRM",
    ],
    body: "Omnikom provides a fully managed outbound calling operation built around your markets and acquisition criteria. Dedicated, real estate-trained callers start property-owner conversations, document selling interest, and hand off useful next steps to your team. Agreed data preparation, calling tools, QA, and supervision keep the work organized within applicable rules.",
    helps:
      "Off-market seller prospecting, campaign preparation, contact organization, and documented lead handoff into your existing CRM where supported. Your team handles consultations, offers, negotiations, and licensed work; seller leads and closings are not guaranteed.",
    cta: "Start With Cold Calling",
    interest: "cold-calling",
    page: "/solutions/cold-calling" as const,
  },
  {
    id: "isa",
    icon: Headset,
    name: "ISA & Lead Conversion",
    title: "Good Leads Deserve Better Follow-Up.",
    summary:
      "ISAs respond to inquiries, reactivate past leads, qualify interest, and coordinate appointments, with notes kept in your CRM.",
    points: [
      "New-inquiry response and nurture",
      "Qualification and appointment coordination",
      "Permitted database reactivation",
    ],
    body: "Omnikom's Inside Sales Agents help your team respond to inquiries, reconnect with past leads, qualify interest, and coordinate appointments. Follow-up runs within your agreed schedule and permitted channels, with notes and next actions maintained in your existing CRM so agents and acquisitions specialists can focus on consultations.",
    helps:
      "New-inquiry response, seller and buyer nurture, permitted database reactivation, qualification, appointment coordination, and CRM updates. Consent and opt-out requirements apply; licensed representation, pricing advice, negotiations, and commitments remain with your authorized professionals.",
    cta: "Add ISA Support",
    interest: "isa",
    page: "/solutions/isa-lead-conversion" as const,
  },
  {
    id: "marketing",
    icon: Megaphone,
    name: "Real Estate Marketing",
    title: "Show Up Consistently. Stay Focused on Selling.",
    summary:
      "Marketing specialists turn your listings and market expertise into consistent, approved campaigns using your brand and tools.",
    points: [
      "Listing materials and content calendars",
      "Approved social and email campaigns",
      "Inquiry handoffs to your follow-up team",
    ],
    body: "Omnikom's marketing specialists turn your listings, ideas, and market expertise into consistent execution. We coordinate content, prepare branded assets, and support approved listing, social, and email campaigns using your guidelines and tools. Your team retains factual accuracy, strategy, approvals, and brokerage advertising compliance.",
    helps:
      "Listing materials, content calendars, approved social posts, permissioned email campaigns, and inquiry handoffs to your CRM and follow-up team. Ad spend, paid media, advanced video, photography, new websites, large-scale SEO, and software fees are not automatically included.",
    cta: "Explore Marketing Support",
    interest: "marketing",
    page: "/solutions/real-estate-marketing" as const,
  },
  {
    id: "transaction-support",
    icon: ClipboardList,
    name: "Transaction Coordination",
    title: "From Contract to Close, Keep Everything Moving.",
    summary:
      "Broker-supervised administration keeps active files organized, on schedule, and moving toward close.",
    points: [
      "Milestone and deadline reminders",
      "Document and signature follow-up",
      "Authorized stakeholder updates",
    ],
    body: "Omnikom helps organize active transactions with broker-supervised administration, clear checklists, document follow-up, and deadline visibility. We coordinate authorized routine updates and file status so your agents can focus on clients. Responsibilities depend on state rules, transaction type, brokerage procedures, and agreed capacity.",
    helps:
      "Transaction intake, milestone reminders, document and signature follow-up, authorized stakeholder updates, brokerage review preparation, and file wrap-up. Legal interpretation, contract advice, negotiations, and licensed activities stay with authorized professionals; unlimited files are not assumed.",
    cta: "Explore Transaction Support",
    interest: "transaction",
    page: "/solutions/transaction-coordination" as const,
  },
];
