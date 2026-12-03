import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { BookButton } from "@/components/book-button";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { pageHead } from "@/lib/site-seo";

const steps = [
  {
    title: "Step 01 \u2014 Tell Us About Your Business",
    body: "Share your markets, current production, team structure, prospecting and follow-up processes, systems, and the work consuming the most time. We want to understand which activities genuinely need dedicated capacity and which require specialist support.",
  },
  {
    title: "Step 02 \u2014 Define the Services and Responsibilities",
    body: "Together we establish the roles, schedules, workload, outputs, approvals and reporting cadence. A calling engagement might prioritize owner conversations; an ISA engagement might prioritize working a defined lead queue; a broader Production Team may connect several functions. Your proposal documents the exact scope.",
  },
  {
    title: "Step 03 \u2014 Connect the Tools and Handoffs",
    body: "Confirm approved CRM access, lead stages, calendar routing, calling tools, marketing channels, shared documents, transaction tools, data permissions and escalation contacts. The client retains account ownership and the CRM remains the system of record.",
  },
  {
    title: "Step 04 \u2014 Onboard and Launch",
    body: "We prepare role onboarding, approved scripts and checklists, campaign or task queues, quality expectations and the operating schedule. The client provides required approvals and materials. The team begins executing the responsibilities it has been contracted to perform.",
  },
  {
    title: "Step 05 \u2014 Review, Adjust and Improve",
    body: "Ongoing reviews focus on activity, accuracy, qualification quality, handoff effectiveness, task completion and emerging bottlenecks. Changes outside the signed scope are agreed before being introduced.",
  },
];

export const Route = createFileRoute("/how-it-works")({
  head: () => pageHead("/how-it-works"),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <SiteShell>
      <PageHero
        title="Built Around the Way You Already Work."
        line={
          <strong>
            Clear responsibilities from the first conversation. Dependable execution after launch.
          </strong>
        }
        book={false}
      />
      <section className="about-intro-section">
        <div className="site-container">
          <div className="about-intro">
            <p>
              We believe outsourcing should remove operational work—not create another vendor to
              supervise. That's why every engagement starts with an honest understanding of your
              business and an agreed plan for who does what.
            </p>
          </div>
        </div>
      </section>
      <section className="page-section how-steps-section">
        <div className="site-container">
          <div className="how-steps-list">
            {steps.map((step) => (
              <article className="how-step" key={step.title}>
                <div className="how-step-marker">
                  <CheckCircle2 aria-hidden="true" />
                </div>
                <div>
                  <h2>{step.title}</h2>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="page-section how-handoff-section">
        <div className="site-container control-inner">
          <h2>What a Good Handoff Looks Like</h2>
          <div className="control-copy">
            <p>
              A prospect or task should arrive with enough context for the next person to act. For
              seller outreach that means the appropriate property identifier, what the owner
              actually said, the agreed interest category and the next step. For marketing it means
              approved assets and a publication status. For transactions it means the responsible
              person, checklist status and any pending administrative item.
            </p>
          </div>
        </div>
      </section>
      <section className="control-section">
        <div className="site-container control-inner">
          <h2>Your Business Remains in Control</h2>
          <div className="control-copy">
            <p>
              Omnikom manages agreed support work. Your agents, brokerage staff, acquisition
              managers and licensed professionals remain responsible for advice, client
              relationships, advertising approval, negotiations, contracts and regulatory decisions.
              We do not claim to replace those functions or your existing CRM.
            </p>
            <div className="control-actions">
              <Button asChild size="lg">
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Build My Team <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <BookButton size="default" label="Book a Growth & Strategy Call" />
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
