// The four service pages (/solutions/...): copy word for word from the handoff file
// OMNIKOM_IO_COMPLETE_WEBSITE_COPY_SEO_DEVELOPER_HANDOFF_2026.md, sections 3 to 6 (OMNIKOM-IO-P1, owner M388).
// Editor notes in the handoff ([VERIFY BEFORE PUBLICATION], [OPTIONAL, ONLY IF CONTRACTUALLY TRUE]) are not copy and
// are left out. **bold** marks bold text. CTA destinations follow handoff section 28.

export type ServiceCta = {
  label: string;
  /** a /get-started?interest= value */
  interest?: string;
  /** the Cal.com booking link (BOOKING_URL) */
  book?: boolean;
  /** an in-page anchor */
  anchor?: string;
};

export interface ServiceSection {
  h2: string;
  h3?: string;
  paras?: string[];
  items?: { title: string; body: string }[];
  bullets?: string[];
  faq?: { q: string; a: string }[];
  cta?: ServiceCta;
}

export interface ServicePageData {
  path: string;
  eyebrow: string;
  h1: string;
  lead: string;
  intro: string;
  primary: ServiceCta;
  secondary: ServiceCta;
  trust?: string;
  sections: ServiceSection[];
  closing: { h2: string; paras?: string[]; primary: ServiceCta; secondary: ServiceCta };
}

export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const PRODUCTION = "production-team";

const coldCalling: ServicePageData = {
  path: "/solutions/cold-calling",
  eyebrow: "COLD CALLING & SELLER PROSPECTING",
  h1: "More Seller Conversations. Less Calling to Manage.",
  lead: "Dedicated real estate cold callers supported by the people, technology and management behind consistent prospecting.",
  intro:
    "Finding potential sellers isn't one task. It's a daily operating discipline: identifying the right owner segments, preparing approved calling campaigns, coaching conversations, recording what matters and making sure your team knows the next step. Omnikom manages that work in a coordinated prospecting operation built around your business.",
  primary: { label: "Hire a Dedicated Caller", interest: "cold-calling" },
  secondary: { label: "Build a Calling Team", interest: PRODUCTION },
  trust: "Experienced callers · Training and QA · Managed dialing · Your CRM · Clear reporting",
  sections: [
    {
      h2: "The problem we're solving",
      h3: "Your Closers Shouldn't Have to Run the Calling Floor.",
      paras: [
        "The people best suited to price homes, build seller relationships, negotiate offers or evaluate acquisitions rarely have time to recruit callers, maintain contact lists, review recordings and chase daily activity. Yet without consistent outreach, new seller conversations can depend on spare time and good intentions.",
        "Omnikom provides the prospecting infrastructure and operating oversight. Your people take the next conversation further.",
      ],
    },
    {
      h2: "What's included in your calling operation",
      items: [
        {
          title: "1. Dedicated caller capacity",
          body: "A real estate-trained caller works an agreed schedule on your approved campaign. For larger teams, multiple callers can be coordinated across assigned market segments and workflows. Role responsibilities, hours, backup coverage and availability are documented before launch.",
        },
        {
          title: "2. Market and seller-profile planning",
          body: "We agree on where to prospect and who fits your business. That might include owner-occupied homes, absentee owners, inherited-property situations, rental owners, long-held properties or investor-specific acquisition criteria, provided the targeting and data use are lawful and appropriate. Your team approves criteria; no demographic or legally protected-class steering.",
        },
        {
          title: "3. Prospecting data and list preparation",
          body: "The calling process is supported by appropriate owner and property data, contact enrichment where available, cleaning and suppression workflows. The specific monthly record allowance and eligibility requirements appear in your agreement. A record does not guarantee a unique owner, working phone number, permission to call or seller motivation.",
        },
        {
          title: "4. Calling infrastructure",
          body: "Calling tools, approved scripts, campaign organization, activity records and number management support disciplined daily work. Calling windows, dialer configuration, opt-outs and applicable telemarketing requirements are treated as part of campaign operations, not overlooked to maximize volume.",
        },
        {
          title: "5. Training, coaching and quality assurance",
          body: "We use role-specific onboarding, conversation standards, call reviews and coaching to evaluate professionalism, accurate information gathering, listening, qualification and CRM documentation. Omnikom manages performance concerns through the agreed service process.",
        },
        {
          title: "6. Seller qualification and handoff",
          body: "Your team sets the criteria that make a seller opportunity useful. Callers capture the owner's expressed interest, property information, motivation and timeline when voluntarily discussed, agreed next step and relevant conversation notes. The opportunity is routed to the appropriate person in your CRM or agreed workflow.",
        },
        {
          title: "7. Reporting and team visibility",
          body: "See the activity and quality indicators that matter: records processed, compliant attempts, completed conversations, relevant seller interest, qualified opportunities, handoff outcomes and follow-up status where available. Reports separate genuine owner interest from simply reaching someone on the phone.",
        },
      ],
    },
    {
      h2: "How a seller conversation becomes an opportunity",
      paras: [
        "**Target** — Agree on the territory, owner profiles and acquisition criteria.",
        "**Contact** — Conduct approved outreach using compliant processes and trained callers.",
        "**Discover** — Understand if the owner has relevant interest, context and a next step.",
        "**Document** — Save accurate notes and the appropriate lead status.",
        "**Deliver** — Hand off qualified conversations to the client's agent or acquisitions team.",
        "**Improve** — Review calls, data quality, results and market fit together.",
      ],
    },
    {
      h2: "What qualifies as an opportunity?",
      paras: [
        "A qualification is based on an **actual documented conversation** that meets the client's agreed criteria—not a purchased name or automatically inferred desire to sell. A practical record may include the address or property identifier, owner contact details, seller's stated situation, timing, relevant property condition or price expectations if volunteered, follow-up preference and next action. Some conversations are nurture opportunities; some are immediate appointments; others are not qualified. Keep those categories distinct.",
      ],
    },
    {
      h2: "Built for different deal strategies",
      paras: [
        "**Listing teams:** Reach prospective sellers and send relevant conversations to agents for listing consultations.",
        "**Brokerages:** Support shared prospecting across approved agents, markets and lead allocation rules.",
        "**Wholesalers:** Identify owner conversations for acquisition teams to evaluate; licensed or regulated activity remains with authorized people.",
        "**Investors:** Prospect within defined investment buy boxes and hand off opportunities for underwriting and negotiation.",
      ],
    },
    {
      h2: "For larger calling teams",
      h3: "Five Callers Should Work Like One Department.",
      paras: [
        "Scaling from one person to five or eight doesn't mean running eight unrelated campaigns. We coordinate segments, rules, quality checks, client-side routing and reporting around an agreed plan. We also evaluate the actual eligible prospect pool so overlapping lists and duplicated outreach don't quietly erode productivity. Geographic exclusivity is not automatic.",
      ],
    },
    {
      h2: "What we manage / what you manage",
      paras: [
        "**Omnikom manages:** agreed outreach execution, caller supervision, approved scripts, calling tools, contact operations, qualification documentation, handoff and reporting.",
        "**Your business manages:** target-market approvals, brokerage/commercial rules, promptly working handed-off opportunities, offers, negotiations, contracts, seller representation and closing decisions.",
      ],
    },
    {
      h2: "Pricing",
      h3: "Start From $1,299 Per Month for One Dedicated Caller.",
      paras: [
        "Your calling service includes the managed execution described above, within the signed service scope. Multiple-caller configurations and combined teams are discussed during your consultation. Exact hours, holidays, data allowances, replacement coverage, territory and communications permissions are agreed before launch.",
      ],
      cta: { label: "Request My Calling Plan", interest: "cold-calling" },
    },
    {
      h2: "Cold Calling FAQs",
      faq: [
        {
          q: "Will I receive guaranteed motivated sellers?",
          a: "No. Prospecting creates a disciplined opportunity to reach owners; sellers' interest and conversion depend on many factors. We report agreed activity and qualification standards transparently.",
        },
        {
          q: "Do you provide the list and dialer?",
          a: "Prospecting data workflows and appropriate calling tools are part of the scoped service. Exact record volumes, sourcing criteria, eligibility and technology requirements are confirmed before launch.",
        },
        {
          q: "Can you call all of California or other states?",
          a: "Market coverage is planned by region, available eligible records, local-time calling windows, campaign rules and relevant federal/state law. We do not automatically grant countywide exclusivity.",
        },
        {
          q: "Can your callers set appointments?",
          a: "If the approved workflow permits it, callers may record appointment interest or coordinate basic next steps. Ongoing nurturing and appointment management can be provided through the separate ISA solution.",
        },
        {
          q: "Will leads go to our existing CRM?",
          a: "Yes, within agreed supported integrations or authorized handoff workflows. Omnikom does not require replacing your CRM.",
        },
        {
          q: "Are cold callers licensed real estate agents?",
          a: "Do not assume they are. Their role is limited to tasks permitted under the applicable rules and brokerage supervision; licensed representation, substantive transaction advice and negotiations remain with authorized professionals.",
        },
      ],
    },
  ],
  closing: {
    h2: "Put a Managed Prospecting Operation Behind Your Team.",
    paras: [
      "Start with a caller, or talk with us about a coordinated campaign across several territories.",
    ],
    primary: { label: "Hire a Caller", interest: "cold-calling" },
    secondary: { label: "Book a Growth & Strategy Call", book: true },
  },
};

const isa: ServicePageData = {
  path: "/solutions/isa-lead-conversion",
  eyebrow: "ISA & LEAD CONVERSION",
  h1: "Good Leads Deserve Better Follow-Up.",
  lead: "Keep promising conversations moving with structured response, nurturing, qualification and appointment coordination.",
  intro:
    "A new inquiry, an owner who asked for a later call and a seller who disappeared after the first conversation need different follow-up. Omnikom's inside sales support helps your team respond appropriately, maintain context and keep next steps visible—without asking your agents to personally manage every reminder or database status.",
  primary: { label: "Build My ISA Support", interest: "isa" },
  secondary: {
    label: "See How ISA Works",
    anchor: slug("What Omnikom ISA support includes"),
  },
  sections: [
    {
      h2: "Why follow-up becomes a bottleneck",
      paras: [
        "Your business may already have meaningful demand from referrals, portals, your website, campaigns, open houses, prior outreach and your existing CRM. But leads arrive at inconvenient times, tasks remain unassigned and salespeople understandably focus on the customers already moving toward a transaction.",
        "An ISA creates consistency around the work **between initial interest and a substantive agent or acquisition conversation**. The point is not to send automated messages indiscriminately. It's to maintain useful, permitted communication, understand intent and keep the right next step moving.",
      ],
    },
    {
      h2: "What Omnikom ISA support includes",
      items: [
        {
          title: "New lead intake and initial response",
          body: "Handle assigned new inquiries through the approved channels and within the agreed schedule. Collect missing details, identify what the person needs and connect them to the correct next step. Exact channel coverage and response commitments are defined before launch; do not imply 24/7 response.",
        },
        {
          title: "Structured lead qualification",
          body: "Ask relevant, approved questions about property or purchase criteria, timing, motivation, decision-makers and preferred contact. Capture only what helps the next authorized professional continue the conversation.",
        },
        {
          title: "Follow-up and nurturing",
          body: "Build and maintain approved follow-up queues for interested prospects who are not ready today. Use clear statuses, next-contact dates, conversation context and a documented stop/opt-out process. Maintain a human tone instead of endlessly repeating generic scripts.",
        },
        {
          title: "Database reactivation",
          body: "With client-provided permissions and appropriate consent/legal review, revisit stale or unworked contacts to determine whether their circumstances have changed. A historical CRM record is not automatically permission for every calling, text or email method.",
        },
        {
          title: "Appointment coordination",
          body: "Coordinate available times and basic meeting details through the client's approved calendar and handoff rules, send permitted confirmations and document the appointment status. The client sets its availability and owns the sales consultation.",
        },
        {
          title: "CRM hygiene and task ownership",
          body: "Update lead stages, notes, missing fields, next actions and ownership assignments in the existing CRM. Avoid duplicate records and ambiguous stages such as “hot lead” with no supporting context.",
        },
        {
          title: "Feedback and reporting",
          body: "Report inquiries assigned, response attempts, meaningful contacts, qualification categories, appointments scheduled and client-reported outcomes when available. Flag systemic issues such as slow handoffs, unreachable data or inconsistent agent follow-through.",
        },
      ],
    },
    {
      h2: "How ISA differs from Cold Calling",
      paras: [
        "**Cold Calling:** Starts new conversations with owners who may not know the business. Its core job is compliant outbound prospecting and accurate opportunity handoff.",
        "**ISA:** Develops an existing inquiry, referral or previously documented conversation through qualification, nurturing, next-step coordination and CRM accountability.",
        "Many producing teams need both: cold callers open the door; ISAs help prevent legitimate interest from being lost between conversations.",
      ],
    },
    {
      h2: "Example follow-up journey",
      paras: [
        "A homeowner tells your prospecting caller they may sell after the school year. The caller records the stated timeframe and routes the conversation into the CRM. The ISA follows up at the agreed time using approved communications, confirms the situation, updates the record and coordinates a conversation with the agent if the owner is ready. Your licensed agent handles advice, listing presentation and any transaction decision.",
      ],
    },
    {
      h2: "Who benefits most?",
      bullets: [
        "Teams with substantial inbound inquiry volume but inconsistent response.",
        "Investors with seller conversations needing longer-term nurturing.",
        "Brokerages coordinating leads among several agents.",
        "Existing CRM users with a large database and unclear next steps.",
      ],
    },
    {
      h2: "Responsibilities and limits",
      paras: [
        "Omnikom can handle agreed administrative contact, follow-up, qualification and coordination. Your team retains client representation, real estate advice, negotiations, pricing, offers and closing activities. Outreach depends on consent, opt-outs, local calling hours and applicable laws. No guarantee that a set number of messages produces appointments.",
      ],
    },
    {
      h2: "ISA FAQs",
      faq: [
        {
          q: "Can you work with our current CRM?",
          a: "Yes, based on an agreed access/integration plan and the systems supported in your proposal.",
        },
        {
          q: "Do you provide the leads?",
          a: "ISA support can work your existing inquiries and eligible database. Seller prospecting is a separate solution and can be combined if you need new conversations as well.",
        },
        {
          q: "Do ISAs send texts and email?",
          a: "Only through approved channels, agreed permissions and legally permissible workflows.",
        },
        {
          q: "Is a full-time ISA required?",
          a: "Dedicated or scoped support depends on your workload and contract. We'll recommend a configuration around actual volume.",
        },
        {
          q: "Can the ISA book listing appointments?",
          a: "Appointment coordination can be included within the approved process. The listing consultation and licensed services remain with the agent or broker.",
        },
      ],
    },
  ],
  closing: {
    h2: "Turn Lead Follow-Up Into a Repeatable Part of Your Business.",
    primary: { label: "Build My ISA Support", interest: "isa" },
    secondary: { label: "Explore a Full Production Team", interest: PRODUCTION },
  },
};

const marketing: ServicePageData = {
  path: "/solutions/real-estate-marketing",
  eyebrow: "REAL ESTATE MARKETING",
  h1: "Show Up Consistently. Stay Focused on Producing.",
  lead: "Marketing execution that works with your listings, your team and your brand—not another disconnected strategy deck.",
  intro:
    "Real estate marketing is repetitive work that still needs attention to detail. Listings need presentation. Social channels need relevant content. Campaigns need approved assets. Inquiries need a clear destination. Omnikom provides scoped marketing specialists and workflows that help your team execute these responsibilities without taking producing agents away from client conversations.",
  primary: { label: "Explore Marketing Support", interest: "marketing" },
  secondary: { label: "Build My Production Team", interest: PRODUCTION },
  sections: [
    {
      h2: "Your brand matters. So does consistency.",
      paras: [
        "Agents and brokerages often have strong stories to tell but no reliable process for turning those stories into finished materials. A listing goes live late. A social post is rushed. A campaign launches without approved facts. A lead form collects interest without assigning follow-up.",
        "Our role is to coordinate the marketing work that has already been agreed—using your voice, visual standards, approved information and existing tools.",
      ],
    },
    {
      h2: "What Real Estate Marketing support can include",
      items: [
        {
          title: "Listing launch materials",
          body: "Coordinate property description drafts, approved listing highlights, digital flyers, just-listed and open-house materials, social assets and basic campaign checklists. Client and brokerage must verify all property facts, claims, visual rights, licensing information, housing-ad compliance and final publication.",
        },
        {
          title: "Ongoing social media execution",
          body: "Maintain an agreed content calendar; format existing footage, photos, market commentary and team news; draft captions; prepare approved posts; schedule publishing through the client's authorized accounts. Posting frequency and volume are scoped—not unlimited.",
        },
        {
          title: "Email and database communications",
          body: "Prepare branded newsletters, listing updates, event notices and other permitted client communications. Work from approved audiences and suppression lists. Omnikom is not a substitute for establishing marketing consent or complying with email and real estate advertising regulations.",
        },
        {
          title: "Marketing assets and design coordination",
          body: "Help produce routine branded graphics, presentation decks, buyer/seller guides, recruiting collateral and reusable templates in the client's approved brand system. Advanced production, original photography, cinematic video and complex design projects require separate agreement.",
        },
        {
          title: "Campaign administration",
          body: "Organize campaign calendars, landing page handoffs where already provided, UTM conventions, publishing checklists and asset approvals. Where paid campaigns are within scope, manage the agreed execution workflow; advertising spend and ad-platform fees are separate unless explicitly included.",
        },
        {
          title: "Lead handoff and CRM coordination",
          body: "Ensure that inquiries from approved campaigns have a defined destination and next owner. Coordinate with the ISA or agent team so response responsibility is clear. Marketing results should connect to actual inquiry and opportunity reporting wherever the client's tools support it.",
        },
        {
          title: "Reporting and continuous improvement",
          body: "Review completed deliverables, publishing cadence, campaign response data and agreed downstream metrics. Distinguish impressions, clicks, inquiries, qualified conversations and transactions; do not present reach as closed business.",
        },
      ],
    },
    {
      h2: "Marketing for different moments in the real estate cycle",
      paras: [
        "**Before a listing:** Prepare positioning, approved visuals, listing checklist, collateral plan and launch schedule.",
        "**At launch:** Publish approved listing materials and social/email campaigns, route inquiries, and maintain asset consistency.",
        "**While active:** Coordinate price-change communications or new approved updates, refresh relevant materials and support open-house promotion.",
        "**After closing:** Prepare approved sold announcements, customer follow-up materials and permission-based testimonial requests.",
        "**Between listings:** Maintain educational content, neighborhood insights, agent visibility and database communication according to your agreed plan.",
      ],
    },
    {
      h2: "What this service is—and is not",
      paras: [
        "This is a **managed execution function**. It can complement your internal marketing director, brokerage marketing team or outside creative agency. It does not automatically include branding from scratch, a new website, search-engine domination, paid ads budget, photography, video shoots, MLS access, unrestricted creative revisions or guaranteed leads.",
      ],
    },
    {
      h2: "An example team workflow",
      paras: [
        "Your agent supplies approved listing details and visual assets. Omnikom organizes the launch checklist, drafts approved marketing materials and schedules publication. Inquiries reach the existing CRM and are assigned to the right agent or ISA. Your brokerage retains approval over advertising claims and compliance.",
      ],
    },
    {
      h2: "Marketing FAQs",
      faq: [
        {
          q: "Can you use our branding and current tools?",
          a: "Yes. We work from the assets, permissions and tools approved in the agreement.",
        },
        {
          q: "Do you write listing descriptions?",
          a: "Drafting and formatting can be included. The broker/agent verifies accuracy, legal disclosures and publication rights.",
        },
        {
          q: "Will Omnikom manage paid ads?",
          a: "Campaign administration may be scoped, but ad spend, platform charges and sophisticated media buying are not automatically included.",
        },
        {
          q: "Can you build our website or do SEO?",
          a: "Those are separate project scopes unless explicitly included in your agreement. This marketing solution focuses on predictable execution of agreed work.",
        },
        {
          q: "Who owns the content?",
          a: "Ownership, usage rights and third-party licensed materials are governed by the engagement; client-provided assets remain subject to their licenses.",
        },
      ],
    },
  ],
  closing: {
    h2: "Your Market Should See More of Your Best Work.",
    paras: [
      "Give your team the marketing support to execute consistently while agents stay focused on relationships and production.",
    ],
    primary: { label: "Get Marketing Support", interest: "marketing" },
    secondary: { label: "Build My Production Team", interest: PRODUCTION },
  },
};

const transaction: ServicePageData = {
  path: "/solutions/transaction-coordination",
  eyebrow: "TRANSACTION COORDINATION",
  h1: "From Contract to Close, Keep the Details Moving.",
  lead: "Organized, broker-supervised administrative support for the work surrounding every transaction.",
  intro:
    "Once a transaction is underway, the work becomes a moving checklist: documents, signatures, lender and title milestones, deadlines, status requests, brokerage records and closing preparation. Omnikom helps keep approved administrative responsibilities organized so your licensed professionals can focus on the people and decisions that require their expertise.",
  primary: { label: "Explore Transaction Support", interest: "transaction" },
  secondary: { label: "Build My Production Team", interest: PRODUCTION },
  sections: [
    {
      h2: "Why transaction administration matters",
      paras: [
        "Busy teams can be excellent at winning business yet struggle to keep every file organized when transaction volume increases. A missing attachment, unclear responsibility or forgotten reminder can create avoidable friction, even if a licensed agent is ultimately responsible for the deal.",
        "A defined coordination workflow provides clarity around what's complete, what's pending, who owns the next action and when an escalation is needed.",
      ],
    },
    {
      h2: "What transaction support can include",
      items: [
        {
          title: "File opening and checklist setup",
          body: "Create an authorized file in the client's transaction system, apply brokerage-approved checklists, verify that required administrative fields are populated, and organize documents supplied by authorized participants.",
        },
        {
          title: "Milestone and deadline tracking",
          body: "Maintain a calendar of dates provided or approved by the licensed agent/broker; monitor administrative completion and remind the appropriate person of upcoming tasks. Only authorized professionals interpret contract terms, calculate legally sensitive deadlines, grant extensions or decide contractual actions.",
        },
        {
          title: "Document and signature follow-up",
          body: "Track requested signatures, missing exhibits, uploaded forms, required acknowledgments and file completeness under approved procedures. Omnikom does not independently prepare, negotiate or interpret legal terms.",
        },
        {
          title: "Authorized communication and updates",
          body: "Send administrative status requests and updates to designated participants—such as agents, escrow/title, lenders, inspectors or brokerage staff—only as permitted and instructed. Refer substantive negotiation, legal, finance and licensed questions to the responsible professional.",
        },
        {
          title: "Brokerage compliance preparation",
          body: "Organize required administrative items for broker review. The broker or licensed compliance department makes all regulatory and transaction compliance determinations.",
        },
        {
          title: "Closing and archival support",
          body: "Confirm administrative closing checklist completion, organize final files, document the status supplied by the closing parties and help prepare authorized post-closing handoffs and archive tasks.",
        },
      ],
    },
    {
      h2: "The typical file journey",
      paras: [
        "**Under contract:** Receive authorized instructions, open the file and confirm the checklist.",
        "**Early milestones:** Track approved dates, inspections, disclosures and receipt of required documents.",
        "**In progress:** Maintain the administrative task list and coordinate permitted updates.",
        "**Approaching close:** Escalate missing items and support closing-readiness organization.",
        "**After close:** Confirm document completeness and closeout administration within the client's system.",
      ],
    },
    {
      h2: "For teams doing multiple transactions",
      paras: [
        "Our service can support standardized workflows across multiple agents and transaction types, with agreed file capacity, responsibilities, escalation paths and reporting. We do not represent that every transaction is identical or that one fixed service covers unlimited files.",
      ],
    },
    {
      h2: "Important boundaries",
      paras: [
        "Omnikom transaction support is **administrative**. State law and brokerage policy determine what an unlicensed assistant or third-party coordinator may do. It does not replace licensed representation, contract interpretation, negotiation, legal advice, escrow, title, lending or broker supervision. The client's authorized professionals review and approve all restricted actions and communications.",
      ],
    },
    {
      h2: "Transaction Coordination FAQs",
      faq: [
        {
          q: "Does Omnikom replace our existing TC?",
          a: "It may provide scoped administrative support or complement an internal coordinator; the appropriate arrangement depends on volume and brokerage rules.",
        },
        {
          q: "Can your coordinator draft contracts?",
          a: "No independent legal drafting or interpretation is promised. Restricted forms and substantive decisions remain with licensed/authorized professionals.",
        },
        {
          q: "Do you work with our transaction software?",
          a: "Through approved systems and permissions agreed at onboarding.",
        },
        {
          q: "Is coordination priced per file?",
          a: "Capacity and pricing are tailored in the proposal. The public website does not promise unlimited transactions or a universal per-file price.",
        },
        {
          q: "Can you manage the deadlines?",
          a: "Administrative tracking and reminders can be included using dates supplied or approved by responsible licensed parties; legal interpretation remains with them.",
        },
      ],
    },
  ],
  closing: {
    h2: "Let Your Team Close Without Carrying Every Checklist.",
    primary: { label: "Request Transaction Support", interest: "transaction" },
    secondary: { label: "Explore Production Teams", interest: PRODUCTION },
  },
};

export const servicePages: ServicePageData[] = [coldCalling, isa, marketing, transaction];

/** The SEO title and meta description of each page, exactly as the handoff gives them. */
export const serviceSeo: Record<string, { title: string; description: string; crumb: string }> = {
  "/solutions/cold-calling": {
    title: "Dedicated Real Estate Cold Calling & Seller Prospecting | Omnikom",
    description:
      "Build a fully managed real estate cold calling operation with dedicated callers, target campaigns, QA, data workflows, CRM handoff and reporting.",
    crumb: "Cold Calling",
  },
  "/solutions/isa-lead-conversion": {
    title: "Real Estate ISA Services & Lead Follow-Up | Omnikom",
    description:
      "Managed real estate ISA support for incoming leads, follow-up, qualification, database reactivation and appointment coordination—connected to your CRM.",
    crumb: "ISA & Lead Conversion",
  },
  "/solutions/real-estate-marketing": {
    title: "Real Estate Marketing Specialists & Listing Support | Omnikom",
    description:
      "Real estate marketing support for listings, content, social media, email campaigns and CRM handoffs—executed with your brand and brokerage approvals.",
    crumb: "Real Estate Marketing",
  },
  "/solutions/transaction-coordination": {
    title: "Real Estate Transaction Coordination & Administrative Support | Omnikom",
    description:
      "Broker-supervised transaction coordination support for real estate teams: file setup, document tracking, deadlines, status updates and closeout administration.",
    crumb: "Transaction Coordination",
  },
};

/** Related links of each page (handoff 26.4), only to routes that answer 200 today; labels are the target page's own crumb. */
export const serviceRelated: Record<string, string[]> = {
  "/solutions/cold-calling": ["/pricing", "/solutions/isa-lead-conversion"],
  "/solutions/isa-lead-conversion": ["/solutions/cold-calling", "/how-it-works"],
  "/solutions/real-estate-marketing": ["/solutions/isa-lead-conversion"],
  "/solutions/transaction-coordination": ["/pricing"],
};
