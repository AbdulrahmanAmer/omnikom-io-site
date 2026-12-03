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
  /** a page of this site */
  to?: string;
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
  /** a page whose md has no "### Eyebrow" line has none */
  eyebrow?: string;
  h1: string;
  lead: string;
  /** one paragraph, or several when the md has several */
  intro: string | string[];
  primary?: ServiceCta;
  secondary?: ServiceCta;
  trust?: string;
  sections: ServiceSection[];
  /** the closing panel; the who-we-help pages end on a section CTA instead */
  closing?: { h2: string; paras?: string[]; primary: ServiceCta; secondary?: ServiceCta };
  /** links under a plain Related heading at the end (an insights guide); otherwise serviceRelated */
  related?: { label: string; to: string }[];
  /** the guides the insights hub lists */
  guides?: { label: string; to: string }[];
}

/** The visible parent crumb between Home and the page: Solutions is a page (a link); Who We Help has no page (plain text). */
export function crumbParent(path: string): { label: string; to?: string } | null {
  if (path.startsWith("/solutions/")) return { label: "Solutions", to: "/solutions" };
  if (path.startsWith("/who-we-help/")) return { label: "Who We Help" };
  if (path.startsWith("/insights/")) return { label: "Insights", to: "/insights" };
  return null;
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
        "A qualification is based on an **actual documented conversation** that meets the client's agreed criteria—not a purchased name or automatically inferred desire to sell. A practical record may include the address or property identifier, owner contact details, seller's stated situation, timing, relevant property condition or price expectations if volunteered, follow-up preference and next action. Some conversations are nurture opportunities; some are immediate appointments; others are not qualified.",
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
          body: "Handle assigned new inquiries through the approved channels and within the agreed schedule. Collect missing details, identify what the person needs and connect them to the correct next step. Exact channel coverage and response commitments are defined before launch.",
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

// Handoff sections 7 to 11 (OMNIKOM-IO-P2A, owner M388). Labels with no row in handoff 28 go to the production-team intake.
const productionTeams: ServicePageData = {
  path: "/production-teams",
  eyebrow: "THE OMNIKOM PRODUCTION TEAM",
  h1: "One Team Behind the Work That Drives Your Business.",
  lead: "Outsource the operational responsibilities around your deals—not control of your business.",
  intro:
    "As a real estate company grows, the challenge isn't simply finding another person to hire. It's making sure prospecting, lead management, marketing and transaction administration work together, with clear ownership and dependable management. Omnikom brings those functions under one coordinated agreement designed around your existing team and tools.",
  primary: { label: "Build My Production Team", interest: PRODUCTION },
  sections: [
    {
      h2: "A Team That Fits Your Operation",
      paras: [
        "You may need a daily calling operation, an ISA to progress inbound and outbound interest, marketing help across several agents or administrative support on active transactions. Not every responsibility requires a full-time hire. We help determine what should be dedicated, what can be handled through scoped specialists and how the work should move between roles.",
        "**Dedicated work where consistency matters. Specialist support where focused expertise matters. One coordinated operating rhythm.**",
      ],
    },
    {
      h2: "The Four Connected Workflows",
      items: [
        {
          title: "ACQUIRE — Find and document seller interest",
          body: "Dedicated callers work approved owner segments, identify relevant interest and route next steps into your existing process. Prospecting data operations, scripts, calling technology, QA and campaign coordination are agreed in scope.",
        },
        {
          title: "CONVERT — Keep qualified interest moving",
          body: "ISAs handle assigned follow-up, qualification, permitted database reactivation and appointment coordination. Notes, next tasks and ownership remain visible in your CRM.",
        },
        {
          title: "MARKET — Present your business consistently",
          body: "Marketing specialists coordinate approved listing assets, social posts, campaign calendars, database communications and inquiry handoffs with your brand and brokerage rules.",
        },
        {
          title: "SUPPORT — Keep transactions organized",
          body: "Transaction administrators monitor approved checklists, file documentation, reminders and authorized stakeholder communications under appropriate brokerage supervision.",
        },
      ],
    },
    {
      h2: "One Example: A Producing Team With Multiple Agents",
      paras: [
        "A team running seller outreach in several markets may assign dedicated callers to approved owner segments. When a homeowner expresses interest, the conversation is documented and routed to the client's CRM. An ISA progresses the agreed next step or coordinates the appointment. A licensed agent meets the seller, advises on the transaction and secures the listing where appropriate. Marketing support prepares approved listing materials when required. Once under contract, administrative transaction support helps the file move through the client's brokerage process.",
        "This is an **illustrative workflow**, not a claim that Omnikom handles every part of every transaction or guarantees the result. Your service proposal specifies which functions are included.",
      ],
    },
    {
      h2: "What You Can Expect From a Managed Engagement",
      paras: [
        "**One shared scope.** Responsibilities and capacity are written down before launch.",
        "**Clear handoffs.** Work moves between approved roles without losing context.",
        "**Operational management.** Omnikom coordinates training, supervision and agreed quality checks.",
        "**Your tools remain in place.** The client's CRM, calendars and transaction systems remain authoritative.",
        "**Review and improvement.** Reports and working sessions track execution and identify changes that fit the agreed scope.",
      ],
    },
    {
      h2: "Built for Producing Organizations",
      paras: [
        "**Teams:** Add the capacity to prospect, follow up and support agents without turning a team lead into a call center manager.",
        "**Brokerages:** Coordinate centralized support for approved agents and offices with clear routing standards.",
        "**Investors:** Connect owner prospecting to acquisitions follow-up and operational support.",
        "**Wholesalers:** Keep owner sourcing and approved acquisition-administration activities coordinated with authorized dealmakers.",
      ],
    },
    {
      h2: "How We Build Your Team",
      paras: [
        "1. Review business type, markets, active production, CRM and workload.",
        "2. Define the initial roles and the outcomes those roles are responsible for supporting.",
        "3. Agree on dedicated schedules, specialist task capacity, approvals, security access and reporting.",
        "4. Launch with documented onboarding and handoffs.",
        "5. Review activity and quality, then adjust scope when needed.",
      ],
    },
    {
      h2: "Production Team FAQs",
      faq: [
        {
          q: "Can we start with one service?",
          a: "Yes. You can start with cold calling or another scoped function and add complementary support when your operation needs it.",
        },
        {
          q: "Is every person dedicated?",
          a: "Not necessarily. Your proposal identifies dedicated roles, assigned schedules and shared specialist capacity.",
        },
        {
          q: "Do we need a new CRM?",
          a: "No. Your existing CRM stays the system of record, subject to supported integration and access terms.",
        },
        {
          q: "Do you manage an entire brokerage?",
          a: "We manage agreed production-support functions, not the brokerage's licensed duties, employment, financial decisions or regulatory supervision.",
        },
        {
          q: "Can we cover several time zones?",
          a: "We can scope Eastern, Central, Mountain and Pacific business-hour coverage subject to scheduling, data and legal constraints. There is no implied 24/7 service.",
        },
      ],
    },
  ],
  closing: {
    h2: "Build an Operation That Gives Your People More Room to Produce.",
    primary: { label: "Request My Production Team Plan", interest: PRODUCTION },
    secondary: { label: "Book a Growth & Strategy Call", book: true },
  },
};

const realEstateTeams: ServicePageData = {
  path: "/who-we-help/real-estate-teams",
  h1: "Your Agents Should Be With Clients. Not Chasing Every Task.",
  lead: "Production support for teams that already know how to win business—and need a stronger operation behind it.",
  intro:
    "When a real estate team grows beyond a handful of agents, the work behind each deal multiplies. Someone needs to prospect, handle new inquiries, keep the CRM current, publish marketing and coordinate transaction details. Omnikom helps organize those functions so team leaders can spend less time supervising scattered tasks and more time building the business.",
  sections: [
    {
      h2: "Where We Help Most",
      paras: [
        "**Consistent seller prospecting.** Dedicated callers support approved markets and owner profiles, recording genuine interest for your listing team.",
        "**Reliable lead follow-up.** ISAs progress assigned inquiries, maintain nurture schedules and coordinate meetings.",
        "**Steady marketing execution.** Get approved listing assets, social content, email work and campaigns completed on an agreed rhythm.",
        "**Organized transaction administration.** Help agents stay on top of files, milestones, document follow-up and approved communications.",
      ],
    },
    {
      h2: "Built Around the Way Your Team Already Works",
      paras: [
        "Your team chooses the market, defines what a useful opportunity looks like and retains the client relationship. Omnikom coordinates operational roles and handoffs to your current CRM. Team leaders see activity and accountability without having to personally run every workflow.",
      ],
    },
    {
      h2: "Example: Support for a Five-Agent Listing Team",
      paras: [
        "A team of five agents may begin with dedicated seller prospecting and an ISA following up with interested owners. As listing volume grows, marketing support can take over approved launch materials, and transaction administration can help maintain organized files. Each service is scoped separately based on actual workload; this is an illustrative configuration.",
      ],
    },
    {
      h2: "Questions Team Leaders Ask",
      paras: [
        "**Can each agent have their own leads?** We can document approved routing and ownership rules in the CRM and workflow.",
        "**Can you support multiple cities?** Campaigns can be segmented by eligible market and capacity; exclusivity is negotiated separately, not automatic.",
        "**Will you replace our sales manager?** No. Omnikom coordinates its service personnel; your leadership retains agent accountability and licensed decisions.",
        "**Can we scale from one caller to a team?** Yes, subject to staffing availability and an agreed expansion plan.",
      ],
      cta: { label: "Build My Team", interest: PRODUCTION },
    },
  ],
};

const brokerages: ServicePageData = {
  path: "/who-we-help/brokerages",
  h1: "Give More Agents a Stronger Operation Behind Them.",
  lead: "Centralized production support for brokerages that want consistent execution across teams, offices and markets.",
  intro:
    "Brokerages manage a delicate balance: attracting and supporting agents, maintaining compliance and making the business productive. Every agent may have different working habits, but many operational needs repeat across the organization. Omnikom helps coordinate those repeatable functions under a defined service scope.",
  sections: [
    {
      h2: "A More Cohesive Support Model",
      paras: [
        "**Shared prospecting infrastructure:** Organize approved calling capacity and seller-opportunity routing for participating agents.",
        "**ISA coverage:** Establish consistent lead response, qualification and follow-up standards for assigned opportunities.",
        "**Brokerage-approved marketing:** Support repeatable listing and agent-facing materials using centralized brand guidelines.",
        "**Administrative transaction support:** Coordinate designated file tasks under the brokerage's policies and responsible licensees.",
      ],
    },
    {
      h2: "Designed for Brokerage Controls",
      paras: [
        "Your brokerage sets participation rules, lead ownership, approvals, compliance procedures and agent-facing responsibilities. Omnikom works within those policies and reports on the agreed operational responsibilities. We do not substitute for the managing broker or make licensing decisions.",
      ],
    },
    {
      h2: "Example: One Prospecting Operation, Several Agent Teams",
      paras: [
        "Rather than having every team hire and supervise its own caller, a brokerage may contract for centralized calling capacity and direct documented owner interest into approved routing queues. ISA support can progress selected leads; approved marketing and administrative functions can be added if the workload justifies them. The exact division of responsibilities is defined before launch.",
      ],
      cta: { label: "Explore a Brokerage Production Team", interest: PRODUCTION },
    },
  ],
};

const wholesalers: ServicePageData = {
  path: "/who-we-help/wholesalers",
  h1: "Spend More Time Evaluating Deals. Less Time Managing Outreach.",
  lead: "Off-market owner prospecting and administrative support for acquisition-driven real estate businesses.",
  intro: [
    "Wholesaling operations depend on identifying potential sellers, understanding property situations and advancing relevant conversations to capable acquisition professionals. Daily outbound calling can absorb management time and create inconsistent quality if data, scripts and follow-up aren't connected.",
    "Omnikom manages agreed seller outreach and documentation so your acquisition team can concentrate on evaluating opportunities and handling the commercial work it's authorized to perform.",
  ],
  sections: [
    {
      h2: "The Work We Can Support",
      paras: [
        "**Owner prospecting:** Campaigns aligned with approved property types, geographic markets and acquisition criteria.",
        "**Qualification records:** Capture seller-stated context, property details, timelines and next actions.",
        "**ISA progression:** Follow up with eligible prospects and coordinate discussions with acquisition managers.",
        "**CRM handoffs:** Maintain opportunity stages and ownership to reduce duplicate outreach.",
        "**Campaign reporting:** Review conversations, seller interest, lead quality and client-reported downstream outcomes.",
      ],
    },
    {
      h2: "Important Boundaries",
      paras: [
        "State laws may regulate wholesaling, brokerage activities, marketing equitable interests and negotiations. Omnikom's unlicensed personnel do not represent themselves as licensed agents, give legal advice or perform restricted activities. Your company retains compliance and contract responsibilities with appropriately authorized professionals.",
      ],
    },
    {
      h2: "Fit",
      paras: [
        "Best suited to operators with defined acquisition criteria and an acquisitions function ready to evaluate seller opportunities. If your team cannot timely handle follow-up, plan ISA capacity or a narrower outreach scope first.",
      ],
      cta: { label: "Build My Acquisition Support Team", interest: PRODUCTION },
    },
  ],
};

const investors: ServicePageData = {
  path: "/who-we-help/investors",
  h1: "Keep Your Acquisitions Team Focused on the Right Conversations.",
  lead: "Managed owner outreach built around your markets, buy box and internal acquisition process.",
  intro: [
    "Whether your strategy centers on buy-and-hold rentals, value-add properties or renovation acquisitions, deal sourcing starts with relevant seller conversations. But your acquisition managers shouldn't have to run prospecting systems, coach calling teams and organize every initial response.",
    "Omnikom helps connect approved seller outreach with documented qualification and clear handoffs to your dealmakers.",
  ],
  sections: [
    {
      h2: "How We Fit Into the Acquisition Workflow",
      paras: [
        "**Targeting:** Agree on geography, property characteristics, owner segments and exclusions appropriate to your business.",
        "**Outreach:** Run defined calling campaigns and document owner interest.",
        "**Follow-up:** Assign ISA support for permitted nurturing where needed.",
        "**Routing:** Pass opportunities to acquisition managers with usable context.",
        "**Visibility:** Review performance and handoff quality across campaigns.",
      ],
    },
    {
      h2: "What We Don't Do",
      paras: [
        "We do not independently underwrite properties, determine offers, guarantee discounts, negotiate purchase contracts or act as a licensed brokerage. These activities stay with the investor's authorized acquisition, legal and brokerage professionals.",
      ],
    },
    {
      h2: "Multi-Market Operations",
      paras: [
        "Where data, staffing and local rules allow, campaigns can be coordinated by territory and working hours. Multiple-caller assignments should be reviewed against the reachable prospect pool, not simply multiplied without a market plan.",
      ],
      cta: { label: "Plan My Acquisition Team", interest: PRODUCTION },
    },
  ],
};

export const servicePages: ServicePageData[] = [
  coldCalling,
  isa,
  marketing,
  transaction,
  productionTeams,
  realEstateTeams,
  brokerages,
  wholesalers,
  investors,
];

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
  "/production-teams": {
    title: "Fully Managed Real Estate Production Teams | Omnikom",
    description:
      "Build a managed real estate production team with seller prospecting, ISA follow-up, marketing execution and transaction support, all connected to your CRM.",
    crumb: "Production Teams",
  },
  "/who-we-help/real-estate-teams": {
    title: "Real Estate Team Cold Calling, ISA & Operations | Omnikom",
    description:
      "Managed prospecting, ISA follow-up, marketing and transaction support for producing real estate teams. Keep agents focused on clients and deals.",
    crumb: "Real Estate Teams",
  },
  "/who-we-help/brokerages": {
    title: "Managed Prospecting & Support for Real Estate Brokerages | Omnikom",
    description:
      "Centralized cold calling, ISA, marketing and transaction administration for real estate brokerages. Support producing agents with managed operations.",
    crumb: "Brokerages",
  },
  "/who-we-help/wholesalers": {
    title: "Off-Market Seller Prospecting for Real Estate Wholesalers | Omnikom",
    description:
      "Managed seller cold calling and acquisition follow-up support for real estate wholesalers. Keep acquisitions focused on qualified owner conversations.",
    crumb: "Wholesalers",
  },
  "/who-we-help/investors": {
    title: "Real Estate Investor Cold Calling & Acquisition Support | Omnikom",
    description:
      "Dedicated seller outreach, ISA follow-up and operational support for real estate investors and acquisition companies working defined property buy boxes.",
    crumb: "Investors & Acquisition Companies",
  },
};

/** Related links of each page (handoff 26.4), only to routes that answer 200 today; labels are the target page's own crumb. */
export const serviceRelated: Record<string, string[]> = {
  "/solutions/cold-calling": ["/pricing", "/solutions/isa-lead-conversion"],
  "/solutions/isa-lead-conversion": ["/solutions/cold-calling", "/how-it-works"],
  "/solutions/real-estate-marketing": ["/solutions/isa-lead-conversion"],
  "/solutions/transaction-coordination": ["/pricing"],
};
