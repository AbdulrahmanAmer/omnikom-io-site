import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { AssistantCard } from "@/components/assistant-card";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { pricingFaqs } from "@/lib/site-faqs";
import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: createPageMeta(
      "Real Estate Calling & Managed Production Team Pricing | Omnikom",
      "Compare dedicated real estate cold calling with a managed Production Team scoped around your roles, markets, and workflow.",
    ),
  }),
  component: PricingPage,
});

function PricingPage() {
  return (
    <SiteShell>
      <section className="subpage-hero pricing-hero">
        <div className="site-container subpage-hero-inner">
          <p className="eyebrow">Pricing</p>
          <h1>Simple Ways to Work With Omnikom.</h1>
          <p>
            Start with dedicated prospecting or build a managed team around the work your business
            needs most.
          </p>
        </div>
      </section>
      <section className="page-section pricing-section">
        <div className="site-container pricing-grid">
          <article className="pricing-card pricing-card-featured">
            <div className="pricing-card-heading">
              <p className="eyebrow">Dedicated Cold Calling</p>
              <h2>
                From <strong>${CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US")}</strong>
                <span> / month for one dedicated caller</span>
              </h2>
              <p>
                For real estate businesses that already have agents or acquisition professionals
                ready to follow up and close.
              </p>
            </div>
            <p className="pricing-list-title">Included in the standard calling service:</p>
            <ul className="check-list">
              <li>
                <Check aria-hidden="true" /> Dedicated full-time real estate caller.
              </li>
              <li>
                <Check aria-hidden="true" /> Agreed target-market and campaign setup.
              </li>
              <li>
                <Check aria-hidden="true" /> Up to 10,000 skip-traced records per caller monthly,
                within agreed criteria and lawful use.
              </li>
              <li>
                <Check aria-hidden="true" /> Appropriate calling technology and scripts.
              </li>
              <li>
                <Check aria-hidden="true" /> Training, supervision, and quality reviews.
              </li>
              <li>
                <Check aria-hidden="true" /> Documented seller conversations, CRM handoff, and
                reporting.
              </li>
            </ul>
            <Button asChild size="lg">
              <Link to="/get-started" search={{ interest: "cold-calling" }}>
                Hire a Caller <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="pricing-note">
              Actual scheduled hours, holidays, replacement coverage, list eligibility, and service
              details are specified in the agreement. A data record does not necessarily represent a
              unique, reachable, or legally callable homeowner.
            </p>
          </article>
          <article className="pricing-card pricing-card-team">
            <div className="pricing-card-heading">
              <p className="eyebrow">Managed Production Team</p>
              <h2>
                Built for your operation. <strong>Priced for your scope.</strong>
              </h2>
              <p>
                For teams and companies that want a connected combination of cold calling, ISA
                follow-up, marketing execution, and transaction administration.
              </p>
            </div>
            <p className="pricing-list-title">Your proposal defines:</p>
            <ul className="check-list">
              <li>
                <Check aria-hidden="true" /> Dedicated roles and schedules.
              </li>
              <li>
                <Check aria-hidden="true" /> Agreed specialist support and task capacity.
              </li>
              <li>
                <Check aria-hidden="true" /> Campaigns, markets, and workflow responsibilities.
              </li>
              <li>
                <Check aria-hidden="true" /> CRM and reporting requirements.
              </li>
              <li>
                <Check aria-hidden="true" /> A single clear monthly scope.
              </li>
            </ul>
            <Button asChild size="lg" variant="outline">
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Get My Team Proposal <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="pricing-note">
              No flat Production Team price or unlimited specialist capacity is assumed.
            </p>
          </article>
        </div>
      </section>
      <section className="page-section faq-section">
        <div className="site-container faq-layout">
          <SectionHeading eyebrow="Pricing questions" title="Know What the Scope Covers." />
          <Accordion type="single" collapsible className="faq-list">
            {pricingFaqs.map((faq, index) => (
              <AccordionItem value={`pricing-${index}`} key={faq.question}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <section className="page-section pricing-assistant-section">
        <div className="site-container pricing-assistant-layout">
          <div>
            <SectionHeading
              eyebrow="Questions about what you need?"
              title="Choose a Starting Point With Confidence."
              description="Tell Omnikom Advisor about your business and explore which support may fit. The Advisor answers pricing and service questions; the enquiry assistant remains a temporary demo."
            />
            <Link
              to="/get-started"
              search={{ interest: "production-team" }}
              className="inline-action"
            >
              Preview the inquiry form <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <AssistantCard />
        </div>
      </section>
    </SiteShell>
  );
}
