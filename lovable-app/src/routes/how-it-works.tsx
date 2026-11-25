import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { createPageMeta } from "@/lib/seo";

const steps = [
  {
    title: "Tell Us Where You're Growing.",
    body: "Share your markets, team structure, current bottlenecks, and the work you want off your plate.",
  },
  {
    title: "Define the Right Support.",
    body: "Together, we set responsibilities, coverage, dedicated capacity, and scoped specialist support around your workload.",
  },
  {
    title: "Connect Your Workflow.",
    body: "We agree on approved scripts, data use, qualification, calendars, reporting, and handoffs. Your existing CRM stays the system of record.",
  },
  {
    title: "Your Omnikom Team Gets to Work.",
    body: "We coordinate the people, training, operations, and reporting while your company owns the client relationships and decisions.",
  },
  {
    title: "Keep Improving Together.",
    body: "Review activity, quality, bottlenecks, and next priorities as your business changes. Adjustments stay within the agreed scope.",
  },
];

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: createPageMeta(
      "How Omnikom Managed Real Estate Teams Work",
      "See how Omnikom learns your workflow, designs the right support mix, and manages real estate production operations around your team.",
    ),
  }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <SiteShell>
      <section className="subpage-hero how-hero">
        <div className="site-container subpage-hero-inner">
          <p className="eyebrow">How it works</p>
          <h1>Built Around the Way You Already Work.</h1>
          <p>We keep the setup practical and the responsibilities clear.</p>
          <Button asChild size="lg">
            <Link to="/get-started" search={{ interest: "production-team" }}>Build My Team <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
      </section>
      <section className="page-section how-steps-section">
        <div className="site-container">
          <SectionHeading eyebrow="A clear path" title="From First Conversation to Ongoing Support." />
          <div className="how-steps-list">
            {steps.map((step, index) => (
              <article className="how-step" key={step.title}>
                <div className="how-step-marker"><span>0{index + 1}</span><CheckCircle2 aria-hidden="true" /></div>
                <div><h2>{step.title}</h2><p>{step.body}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="control-section">
        <div className="site-container control-inner">
          <div>
            <p className="eyebrow">You keep control</p>
            <h2>Your Clients. Your CRM. Your Decisions.</h2>
          </div>
          <div className="control-copy">
            <p>We agree on responsibilities, access, reporting, and handoffs. Your agents, brokers, and acquisition professionals retain customer relationships, negotiations, offers, and licensed activities. Omnikom manages the agreed operational execution.</p>
            <p className="control-lead">Tell us how your business operates. We'll help design the team behind it.</p>
            <Button asChild size="lg"><Link to="/get-started" search={{ interest: "production-team" }}>Build My Team <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}