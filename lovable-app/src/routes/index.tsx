import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ClipboardList, Headset, Megaphone, PhoneCall } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AssistantCard } from "@/components/assistant-card";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { createPageMeta } from "@/lib/seo";
import neighborhood from "@/assets/omnikom-neighborhood.png.asset.json";
import ckLogo from "@/assets/logo-ck-capital.png.asset.json";
import compassLogo from "@/assets/logo-compass.png.asset.json";
import elev8Logo from "@/assets/logo-elev8.png.asset.json";
import expLogo from "@/assets/logo-exp-realty.png.asset.json";
import interoLogo from "@/assets/logo-intero.png.asset.json";
import sacLogo from "@/assets/logo-sac-platinum.png.asset.json";
import valleyLogo from "@/assets/logo-valley-to-valley.png.asset.json";

// White silhouettes on transparent, sized so each mark carries similar visual weight.
const trustedLogos = [
  { name: "Compass", url: compassLogo.url, height: 22 },
  { name: "eXp Realty", url: expLogo.url, height: 34 },
  { name: "CK Capital", url: ckLogo.url, height: 26 },
  { name: "Valley to Valley Realty", url: valleyLogo.url, height: 34 },
  { name: "Intero Real Estate Services", url: interoLogo.url, height: 26 },
  { name: "Sac Platinum Realty", url: sacLogo.url, height: 26 },
  { name: "Elev8 Real Estate", url: elev8Logo.url, height: 30 },
];

const services = [
  {
    title: "Cold Calling & Seller Prospecting",
    linkLabel: "Cold Calling",
    line: "Find more off-market conversations.",
    description:
      "Dedicated outbound callers, property-owner prospecting, and structured lead handoff bring new seller opportunities into view.",
    icon: PhoneCall,
    hash: "cold-calling",
  },
  {
    title: "ISA & Lead Conversion",
    linkLabel: "ISA & Follow-Up",
    line: "Make every promising conversation count.",
    description:
      "Lead follow-up, qualification, appointment coordination, and CRM updates keep interested prospects from getting lost between touchpoints.",
    icon: Headset,
    hash: "isa",
  },
  {
    title: "Real Estate Marketing",
    linkLabel: "Marketing Support",
    line: "Stay visible while your team stays productive.",
    description:
      "Marketing specialists execute approved listing campaigns, content, outreach, and consistent brand communications within your agreed scope.",
    icon: Megaphone,
    hash: "marketing",
  },
  {
    title: "Transaction Coordination",
    linkLabel: "Transaction Support",
    line: "Keep the details moving after the agreement.",
    description:
      "Broker-supervised administration, document follow-up, deadline tracking, and stakeholder updates keep active transactions organized.",
    icon: ClipboardList,
    hash: "transaction-support",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [...createPageMeta(
      "Fully Managed Real Estate Production Teams | Omnikom",
      "Omnikom builds and manages real estate cold calling, ISA follow-up, marketing, and transaction support teams. Keep producing while we run the work behind the deal.",
    ),
    { property: "og:image", content: neighborhood.url },
    { name: "twitter:image", content: neighborhood.url }],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteShell>
      <section className="home-hero home-hero-centered">
        <img
          className="home-hero-photo"
          src={neighborhood.url}
          alt="Modern homes and green landscaping in a residential neighborhood"
          fetchPriority="high"
        />
        <div className="site-container centered-hero-content">
          <p className="eyebrow">Built for producing real estate teams</p>
          <h1>
            Your Real Estate Production Team.
            <br />
            <span>Fully Managed.</span>
          </h1>
          <p className="centered-hero-subtitle">
            More seller conversations. Better follow-up. One team behind the deal.
          </p>
          <div id="assistant" className="centered-hero-assistant">
            <AssistantCard variant="hero" />
          </div>
          <div className="hero-service-strip" aria-label="Managed services">
            {services.map(({ title, icon: Icon, hash }) => (
              <Link to="/solutions" hash={hash} key={title}>
                <Icon aria-hidden="true" />
                {title}
              </Link>
            ))}
          </div>
          <p className="centered-hero-reassurance">
            Dedicated talent <span>·</span> Managed operations <span>·</span> Your existing CRM
          </p>
          <div className="hero-trusted-by">
            <p className="hero-trusted-label">Trusted by</p>
            <div className="hero-trusted-marquee">
              <div className="hero-trusted-track">
                {trustedLogos.map((logo) => (
                  <img
                    key={logo.name}
                    className="hero-trusted-logo"
                    src={logo.url}
                    alt={logo.name}
                    style={{ height: logo.height }}
                    loading="lazy"
                  />
                ))}
                {trustedLogos.map((logo) => (
                  <img
                    key={`${logo.name}-repeat`}
                    className="hero-trusted-logo"
                    src={logo.url}
                    alt=""
                    aria-hidden="true"
                    style={{ height: logo.height }}
                    loading="lazy"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section bridge-section">
        <div className="site-container bridge-layout">
          <SectionHeading
            eyebrow="Focus on production"
            title="Your Team Should Be Closing Deals. Not Managing Every Task Around Them."
          />
          <div className="bridge-copy">
            <p>
              Consistent real estate production takes more than good agents or acquisition managers.
              Someone has to find seller opportunities, follow up, execute marketing, and keep
              transactions organized.
            </p>
            <p className="bridge-emphasis">
              We manage the people and the process behind that work.
            </p>
            <p>You stay in control of your clients, your CRM, and your business decisions.</p>
          </div>
        </div>
      </section>

      <section className="page-section service-section">
        <div className="site-container">
          <SectionHeading
            eyebrow="What we do"
            title="The People Behind Your Next Deal."
          />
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
                  <Link to="/solutions" hash={service.hash} className="card-link">
                    Explore {service.linkLabel} <ArrowRight aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
          <p className="service-connection">
            One managed partner. Four connected solutions. Built around your business.
          </p>
        </div>
      </section>

      <section className="page-section production-section">
        <div className="site-container production-panel">
          <div className="production-copy">
            <p className="eyebrow">The Omnikom Production Team</p>
            <h2>One Team Behind the Work That Drives Your Business.</h2>
            <p className="production-lead">Managed, not merely staffed.</p>
            <p>
              Stop coordinating a patchwork of hires, tools, and vendors. We combine dedicated
              capacity for recurring work with scoped specialist support, team oversight, and clear
              handoffs. Your existing CRM remains the system of record.
            </p>
            <ul className="check-list">
              <li>
                <Check aria-hidden="true" /> Property-owner prospecting and documented seller interest.
              </li>
              <li>
                <Check aria-hidden="true" /> ISA qualification, nurture, and appointment coordination.
              </li>
              <li>
                <Check aria-hidden="true" /> Approved listing, content, and campaign execution.
              </li>
              <li>
                <Check aria-hidden="true" /> Broker-supervised transaction administration.
              </li>
              <li>
                <Check aria-hidden="true" /> Team oversight, reporting, and CRM-connected handoffs.
              </li>
            </ul>
            <p className="production-audience">
              Real Estate Teams · Brokerages · Wholesalers · Investors & Acquisition Companies
            </p>
          </div>
          <aside className="production-callout">
            <span className="callout-number">01</span>
            <p>
              Tell us how your business operates. We'll help design the team behind it.
            </p>
            <p className="microcopy">Service mix and capacity are agreed before launch.</p>
            <Button asChild size="lg" className="callout-cta">
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Production Team <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Link to="/" hash="assistant" className="production-advisor-link">
              Or ask Omnikom Advisor a question <ArrowRight aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="page-section calling-section">
        <div className="site-container calling-layout">
          <div>
            <p className="eyebrow">Start with prospecting</p>
            <h2>Need Callers First? Start There.</h2>
            <p>
              Get a dedicated real estate cold caller with the infrastructure and management already
              in place. Expand to a full Production Team as your operation grows.
            </p>
          </div>
          <div className="calling-offer">
            <p className="price-caption">Dedicated Cold Calling</p>
            <p className="price-large">
              From <strong>$1,299</strong>
              <span> / month for one caller</span>
            </p>
            <p className="inclusion-line">
              Experienced caller · Prospecting data · Dialer · QA & supervision · CRM handoff ·
              Reporting
            </p>
            <Button asChild>
              <Link to="/get-started" search={{ interest: "cold-calling" }}>
                Hire a Caller <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="price-footnote">
              Final scope, scheduled hours, and prospecting-data allowance are defined in your
              agreement.
            </p>
          </div>
        </div>
      </section>

      <section className="page-section process-section">
        <div className="site-container">
          <SectionHeading
            eyebrow="Simple from day one"
            title="Built Around the Way You Already Work."
          />
          <div className="process-grid">
            <article className="process-step">
              <span>01</span>
              <h3>Tell Us Where You're Growing</h3>
              <p>Share your markets, team structure, bottlenecks, and the work you want off your plate.</p>
            </article>
            <article className="process-step">
              <span>02</span>
              <h3>We Define the Right Support</h3>
              <p>
                Together, we set responsibilities, coverage, workflows, and handoffs into your existing CRM.
              </p>
            </article>
            <article className="process-step">
              <span>03</span>
              <h3>Your Team Gets to Work</h3>
              <p>
                We coordinate people, training, and reporting, then review quality and priorities
                with you. Your company owns the relationships and decisions.
              </p>
            </article>
          </div>
          <Button asChild variant="outline" className="section-action">
            <Link to="/how-it-works">
              See How It Works <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

    </SiteShell>
  );
}
