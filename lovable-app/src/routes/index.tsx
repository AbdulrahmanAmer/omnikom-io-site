import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Headset, Megaphone, PhoneCall } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AdvisorPrompts } from "@/components/advisor-prompts";
import { LazyAssistantCard, earlyInputScript } from "@/components/assistant-card-lazy";
import { BookButton } from "@/components/book-button";
import { HeroPhoto } from "@/components/hero-photo";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";
import { promptEarlyScript } from "@/lib/advisor-prompts";
import { pageHead } from "@/lib/site-seo";

// The words below are the handoff copy for the home page (md 102-208), word for word.
const usd = "$" + CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US");

const services = [
  {
    title: "Cold Calling & Seller Prospecting",
    line: "Find more people worth talking to.",
    description:
      "Experienced, dedicated callers reach property owners, document seller interest, and route useful opportunities to your team.",
    link: "Explore Cold Calling",
    icon: PhoneCall,
    page: "/solutions/cold-calling" as const,
  },
  {
    title: "ISA & Lead Conversion",
    line: "Keep the conversation moving.",
    description:
      "Dedicated or scoped inside-sales support follows up with inquiries, qualifies interest, reactivates eligible database contacts and coordinates appointments.",
    link: "Explore ISA & Follow-Up",
    icon: Headset,
    page: "/solutions/isa-lead-conversion" as const,
  },
  {
    title: "Real Estate Marketing",
    line: "Stay visible without carrying every task yourself.",
    description:
      "Marketing specialists help execute approved listing materials, social content, campaigns and lead handoffs using your brand and workflows.",
    link: "Explore Marketing",
    icon: Megaphone,
    page: "/solutions/real-estate-marketing" as const,
  },
  {
    title: "Transaction Coordination",
    line: "Give every file the attention it deserves.",
    description:
      "Broker-supervised administrative support organizes paperwork, milestones, reminders and authorized updates from contract to close.",
    link: "Explore Transaction Support",
    icon: ClipboardList,
    page: "/solutions/transaction-coordination" as const,
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead("/"),
    scripts: [{ children: earlyInputScript }, { children: promptEarlyScript }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteShell>
      <section className="home-hero home-hero-centered">
        <HeroPhoto
          className="home-hero-photo"
          alt="Modern homes and green landscaping in a residential neighborhood"
          sizes="(max-width: 640px) 1340px, 100vw"
        />
        <div className="site-container centered-hero-content">
          <p className="eyebrow">BUILT FOR PRODUCING REAL ESTATE TEAMS</p>
          <h1>
            Your Real Estate Production Team.
            <br />
            <span>Fully Managed.</span>
          </h1>
          <p className="centered-hero-subtitle">
            More seller conversations. Stronger follow-up. One dependable team behind the work.
          </p>
          <p className="centered-hero-body">
            {
              "Cold calling, lead conversion, marketing execution and transaction support—organized around your business and managed by Omnikom. Your agents and acquisition professionals stay focused on relationships, appointments and deals."
            }
          </p>
          <div className="hero-actions">
            <Button asChild>
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Team
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/how-it-works">See How It Works</Link>
            </Button>
          </div>
          <p className="centered-hero-reassurance">
            Dedicated talent <span>·</span> Managed operations <span>·</span> Your existing CRM
          </p>
          <p className="advisor-intro">
            {"Not sure where to start? Tell Omnikom Advisor how your business operates."}
          </p>
          <AdvisorPrompts />
          <div id="assistant" className="centered-hero-assistant">
            <LazyAssistantCard variant="hero" />
          </div>
          <div className="hero-service-strip" aria-label="Managed services">
            {services.map(({ title, icon: Icon, page }) => (
              <Link to={page} key={title}>
                <Icon aria-hidden="true" />
                {title}
              </Link>
            ))}
          </div>
          <div className="hero-trusted-by">
            <p className="hero-trusted-label">trusted by +100 agents across the 50 states</p>
          </div>
        </div>
      </section>

      <section className="page-section bridge-section">
        <div className="site-container bridge-layout">
          <SectionHeading title={"Great Agents Need a Strong Operation Behind Them."} />
          <div className="bridge-copy">
            <p>
              {
                "New conversations create opportunities. Consistent follow-up keeps those opportunities moving. Marketing helps your business stay visible. Organized transaction support protects your team's attention once an agreement is signed."
              }
            </p>
            <p>
              {
                "But when a producing team tries to manage all of it internally, agents become managers, follow-up slips between people, and routine work crowds out high-value conversations."
              }
            </p>
            <p className="bridge-emphasis">
              {
                "Omnikom takes ownership of the agreed operational work—not your clients, your CRM or your real estate decisions."
              }
            </p>
          </div>
        </div>
      </section>

      <section className="page-section service-section">
        <div className="site-container">
          <div className="service-grid">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <article className="service-card" key={service.title}>
                  <div className="service-card-topline">
                    <span className="service-index">0{index + 1}</span>
                    <Icon aria-hidden="true" />
                  </div>
                  <h3>{service.title}</h3>
                  <p className="service-card-title">{service.line}</p>
                  <p className="service-card-copy">{service.description}</p>
                  <Link to={service.page} className="card-link">
                    {service.link} <ArrowRight aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section production-section svc-closing">
        <div className="site-container production-panel svc-closing-panel">
          <div className="production-copy">
            <h2>{"One Team. Four Connected Functions. Built Around You."}</h2>
            <p>
              {
                "When prospecting, lead response, marketing and transactions are managed separately, your leadership team becomes the link holding everything together. An Omnikom Production Team connects the recurring work through shared standards, clear responsibilities, an agreed scope and reporting."
              }
            </p>
            <p>
              {
                "Use dedicated capacity where you need daily execution and specialist support where you need focused expertise. Build around your workload instead of hiring a full department before the demand exists."
              }
            </p>
            <div className="svc-actions">
              <Button asChild>
                <Link to="/production-teams">Explore Managed Production Teams</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section process-section">
        <div className="site-container">
          <div className="process-grid">
            <article className="process-step">
              <span>01</span>
              <h3>{"Tell us what you're building."}</h3>
              <p>
                {"Share your market, team structure, pipeline goals and operational bottlenecks."}
              </p>
            </article>
            <article className="process-step">
              <span>02</span>
              <h3>{"Agree on the right support."}</h3>
              <p>
                {
                  "We define roles, schedules, responsibilities, workflows, CRM handoffs and reporting before activation."
                }
              </p>
            </article>
            <article className="process-step">
              <span>03</span>
              <h3>{"Put your team to work."}</h3>
              <p>
                {
                  "Omnikom coordinates the agreed delivery, coaching and management; your business retains approvals, relationships and licensed decisions."
                }
              </p>
            </article>
          </div>
          <Button asChild variant="outline" className="section-action">
            <Link to="/how-it-works">
              See the Process <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="page-section calling-section">
        <div className="site-container calling-layout">
          <div>
            <h2>{"Start With Prospecting. Expand When You Need More."}</h2>
          </div>
          <div className="calling-offer">
            <p>
              <strong>{"Dedicated Cold Calling — from " + usd + "/month for one caller."}</strong>{" "}
              {
                "Includes a managed calling operation with campaign setup, appropriate tools, supervision, qualification and documented handoffs, subject to the agreed schedule and scope."
              }
            </p>
            <p>
              <strong>{"Managed Production Teams — tailored to your operation."}</strong>{" "}
              {
                "Combine calling, ISA, marketing and transaction administration with defined dedicated and specialist capacity."
              }
            </p>
            <Button asChild>
              <Link to="/pricing">
                Explore Pricing <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="page-section production-section svc-closing">
        <div className="site-container production-panel svc-closing-panel">
          <div className="production-copy">
            <h2>{"Make More Room for the Work Only Your Team Can Do."}</h2>
            <p>
              {
                "Tell us what you're trying to accomplish. We'll help define the operational support that fits your business today—and what can grow with you."
              }
            </p>
            <div className="svc-actions">
              <Button asChild>
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Build My Team
                </Link>
              </Button>
              <BookButton variant="outline" label={"Book a Growth & Strategy Call"} />
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
