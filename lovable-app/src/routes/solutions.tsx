import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Headset, Megaphone, PhoneCall } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { pageHead } from "@/lib/site-seo";

// The words below are the handoff copy for /solutions (md 209-281), word for word.
const rows = [
  {
    id: "cold-calling",
    icon: PhoneCall,
    name: "Cold Calling & Seller Prospecting",
    tagline: "Find the sellers your team hasn't reached yet.",
    body: "Whether you're building a listing pipeline or sourcing off-market acquisitions, seller prospecting requires research, disciplined outreach, useful conversations and clean handoffs. Omnikom manages the calling operation so your agents and acquisition professionals can work with interested owners rather than supervise dialing activity.",
    coversLabel: "What this service covers:",
    covers:
      "agreed target profiles and campaigns; dedicated caller capacity; scripts and calling technology; training, QA and supervision; seller interest notes; CRM delivery and activity reporting.",
    bestLabel: "Best for:",
    best: "producing teams, brokerages, investors and wholesalers with people available to advance opportunities.",
    cta: "Explore Cold Calling",
    page: "/solutions/cold-calling" as const,
  },
  {
    id: "isa",
    icon: Headset,
    name: "ISA & Lead Conversion",
    tagline: "Turn follow-up into a dependable process.",
    body: "An interested seller who isn't reached again becomes an unfinished conversation. Omnikom's ISA support works approved new inquiries and existing database contacts, develops the next step, coordinates calendars and makes sure the record reflects what actually happened.",
    coversLabel: "What this service covers:",
    covers:
      "lead response; structured follow-up; permitted reactivation; motivation and timeline discovery; appointment coordination; CRM notes and status updates; agreed reporting.",
    bestLabel: "Best for:",
    best: "teams with existing leads, busy agents, missed follow-up and inconsistent appointment progression.",
    cta: "Explore ISA Support",
    page: "/solutions/isa-lead-conversion" as const,
  },
  {
    id: "marketing",
    icon: Megaphone,
    name: "Real Estate Marketing",
    tagline: "Keep your business visible while your people produce.",
    body: "Your listings, expertise and market activity deserve consistent presentation. Omnikom helps execute the marketing already aligned with your brand: listing assets, approved campaigns, content schedules, distribution tasks and inquiry handoffs—without pretending every engagement includes a full creative agency or advertising budget.",
    coversLabel: "What this service covers:",
    covers:
      "marketing calendars; templates and listing collateral; social and email execution; campaign administration; lead-routing coordination; quality checks and reporting.",
    bestLabel: "Best for:",
    best: "teams, brokerages and acquisition businesses that need consistent execution more than another strategy deck.",
    cta: "Explore Marketing",
    page: "/solutions/real-estate-marketing" as const,
  },
  {
    id: "transaction-support",
    icon: ClipboardList,
    name: "Transaction Coordination",
    tagline: "Stay organized from contract to close.",
    body: "Once a transaction is underway, small administrative delays can become expensive distractions. Omnikom supports brokerage-approved file setup, document tracking, timeline reminders, signature follow-up and authorized stakeholder communications, all under the supervision and instructions required by applicable law and the client's broker.",
    coversLabel: "What this service covers:",
    covers:
      "checklists, deadline calendars, document collection, status tracking, designated-party updates and closeout administration.",
    bestLabel: "Best for:",
    best: "producing agents and teams with recurring file volume, changing deadlines and growing back-office workload.",
    cta: "Explore Transaction Support",
    page: "/solutions/transaction-coordination" as const,
  },
];

export const Route = createFileRoute("/solutions")({
  head: () => pageHead("/solutions"),
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="OUR SOLUTIONS"
        title="The People Behind Your Next Deal."
        line="Four connected services. One managed partner. Your business stays in control."
        book={false}
      />
      <section className="page-intro-section">
        <div className="site-container">
          <div className="page-intro">
            <p>
              {
                "A productive real estate operation needs more than dealmakers. It needs consistent seller conversations, disciplined follow-up, visible marketing and organized contract-to-close administration. Omnikom provides real estate-focused support for each stage—and coordinates the work when you need more than one function."
              }
            </p>
          </div>
        </div>
      </section>
      <section className="page-section solutions-list-section">
        <div className="site-container">
          <SectionHeading title={"Start With the Bottleneck That Matters Most."} />
          {rows.map((row, index) => {
            const Icon = row.icon;
            return (
              <article
                className={`solution-row${index % 2 ? " solution-row-reverse" : ""}`}
                id={row.id}
                key={row.id}
              >
                <div className="solution-mark">
                  <Icon aria-hidden="true" />
                  <span>0{index + 1}</span>
                </div>
                <div className="solution-copy">
                  <h2>{row.name}</h2>
                  <p className="solution-tagline">{row.tagline}</p>
                  <p>{row.body}</p>
                  <p>
                    <strong>{row.coversLabel}</strong> {row.covers}
                  </p>
                  <p>
                    <strong>{row.bestLabel}</strong> {row.best}
                  </p>
                  <Button asChild variant="outline">
                    <Link to={row.page}>
                      {row.cta} <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="page-section">
        <div className="site-container">
          <SectionHeading title={"When You Need More Than One Role"} />
          <div className="page-intro">
            <p>
              {
                "Build a managed real estate Production Team. Combine complementary roles with one agreed operating rhythm, clearer handoffs and visibility into the work. Dedicated roles handle continuous volume; scoped specialists handle defined workloads."
              }
            </p>
          </div>
          <Button asChild variant="outline" className="section-action">
            <Link to="/production-teams">
              Explore Production Teams <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
      <section className="page-section production-section svc-closing">
        <div className="site-container production-panel svc-closing-panel">
          <div className="production-copy">
            <h2>{"Your Systems Stay Yours."}</h2>
            <p>
              {
                "Omnikom works through approved access to the CRM, calendar, marketing and transaction tools you already use. We document where each function begins and ends; your brokerage or acquisition business retains its customers, confidential records, decisions and legally restricted activities."
              }
            </p>
            <div className="svc-actions">
              <Button asChild>
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Build My Team
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
