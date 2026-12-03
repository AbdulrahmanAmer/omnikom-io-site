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
import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { pricingPageQuestions } from "@/lib/site-faqs";
import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/pricing")({
  head: () => pageHead("/pricing"),
  component: PricingPage,
});

const price = `$${CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US")}`;

/** Opens the Advisor card (collapsed on phones), then scrolls to its text box and focuses it. */
function askAdvisor() {
  const wrap = document.querySelector<HTMLElement>(".assistant-wrap");
  if (!wrap) return;
  if (!wrap.querySelector("textarea"))
    wrap.querySelector<HTMLElement>(".assistant-launcher")?.click();
  let tries = 0;
  const focusBox = () => {
    const box = wrap.querySelector<HTMLTextAreaElement>("textarea");
    if (box) {
      box.scrollIntoView?.({ block: "center" });
      box.focus({ preventScroll: true });
      return;
    }
    if (++tries < 60) requestAnimationFrame(focusBox);
  };
  focusBox();
}

function PricingPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="CLEAR, SCOPE-BASED PRICING"
        title="The Right Team. A Clear Monthly Scope."
        line="Start with dedicated seller prospecting or build a coordinated team around several real estate operations. Every engagement begins with documented responsibilities, deliverables and capacity."
        book={false}
      />
      <section className="page-section pricing-section">
        <div className="site-container pricing-grid">
          <article className="pricing-card pricing-card-featured">
            <div className="pricing-card-heading">
              <h2>Option 1: Dedicated Cold Calling</h2>
              <h3>
                From <strong>{price}</strong>
                <span> / month for one dedicated caller</span>
              </h3>
              <p className="pricing-lead">
                <strong>A managed prospecting operation, not just someone with a phone.</strong>
              </p>
              <p>
                Designed for teams with agents or acquisition professionals ready to follow up with
                seller conversations.
              </p>
            </div>
            <p className="pricing-list-title">
              <strong>Your service includes, within the agreed contract:</strong>
            </p>
            <ul className="check-list">
              <li>
                <Check aria-hidden="true" /> Dedicated caller capacity on an agreed schedule
              </li>
              <li>
                <Check aria-hidden="true" /> Approved market, owner profile and campaign setup
              </li>
              <li>
                <Check aria-hidden="true" /> Appropriate calling tools and scripts
              </li>
              <li>
                <Check aria-hidden="true" /> Onboarding, supervision and quality reviews
              </li>
              <li>
                <Check aria-hidden="true" /> Prospecting-data workflows and agreed allowances
              </li>
              <li>
                <Check aria-hidden="true" /> Documented conversations and CRM handoffs
              </li>
              <li>
                <Check aria-hidden="true" /> Activity and qualification reporting
              </li>
            </ul>
            <Button asChild size="lg">
              <Link to="/get-started" search={{ interest: "cold-calling" }}>
                Hire a Caller <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="pricing-note">
              <em>
                Scheduled hours, holidays, territory, prospecting record allowances, replacement
                coverage, tool availability and other service details are specified in your
                agreement. A record isn't necessarily a unique or lawfully callable owner.
              </em>
            </p>
          </article>
          <article className="pricing-card pricing-card-team">
            <div className="pricing-card-heading">
              <h2>Option 2: Managed Production Team</h2>
              <h3>
                <strong>Built Around Your Operation. Quoted to Your Scope.</strong>
              </h3>
              <p>
                For producing teams and companies that need a connected mix of cold calling, ISA
                follow-up, marketing execution and transaction administration.
              </p>
            </div>
            <p className="pricing-defines">
              <strong>Your proposal defines:</strong> roles; dedicated vs shared assignments; hours
              or monthly task capacity; markets and workflows; tools and access; approvals;
              reporting; clear monthly commercial terms.
            </p>
            <Button asChild size="lg" variant="outline">
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Team <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <p className="pricing-note">
              <em>
                There is no universal public Production Team rate, no automatic inclusion of all
                services with a caller seat and no unlimited specialist support.
              </em>
            </p>
          </article>
        </div>
      </section>
      <section className="page-section compare-section">
        <div className="site-container">
          <SectionHeading title="Compare the Starting Points" />
          <div
            className="table-scroll"
            role="region"
            aria-label="Compare the starting points"
            tabIndex={0}
          >
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col">Dedicated Cold Calling</th>
                  <th scope="col">Managed Production Team</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Best for</th>
                  <td>Getting more organized seller outreach</td>
                  <td>Coordinating multiple recurring functions</td>
                </tr>
                <tr>
                  <th scope="row">Focus</th>
                  <td>Outbound prospecting and handoffs</td>
                  <td>Prospecting, ISA, marketing and/or transaction administration</td>
                </tr>
                <tr>
                  <th scope="row">Staffing</th>
                  <td>Dedicated caller</td>
                  <td>Defined mix of dedicated roles and scoped specialists</td>
                </tr>
                <tr>
                  <th scope="row">CRM</th>
                  <td>Agreed handoff/integration</td>
                  <td>Connected workflow across included roles</td>
                </tr>
                <tr>
                  <th scope="row">Management</th>
                  <td>Calling QA and supervision</td>
                  <td>Coordinated operating cadence by service scope</td>
                </tr>
                <tr>
                  <th scope="row">Public price</th>
                  <td>From {price}/month for one caller</td>
                  <td>Tailored proposal</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="page-section faq-section">
        <div className="site-container faq-layout">
          <SectionHeading title="Questions Worth Asking Before You Buy" />
          <Accordion type="single" collapsible className="faq-list">
            {pricingPageQuestions.map((faq, index) => (
              <AccordionItem value={`pricing-${index}`} key={faq.question}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent forceMount>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <section className="page-section pricing-assistant-section">
        <div className="site-container pricing-assistant-layout">
          <div>
            <SectionHeading
              title="Not Sure Which Structure Fits?"
              description="Tell us how your company currently sources, follows up and closes business. We'll help you understand which support is appropriate."
            />
            <div className="pricing-final-actions">
              <Button asChild size="lg">
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Request My Team Plan <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="pricing-ask-advisor"
                onClick={askAdvisor}
              >
                Ask Omnikom Advisor
              </Button>
            </div>
          </div>
          <AssistantCard />
        </div>
      </section>
    </SiteShell>
  );
}
