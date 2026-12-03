import { createFileRoute } from "@tanstack/react-router";

import { BookButton } from "@/components/book-button";
import { GetStartedForm } from "@/components/get-started-form";
import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/get-started")({
  validateSearch: (search: Record<string, unknown>) => ({
    interest: typeof search["interest"] === "string" ? search["interest"] : undefined,
  }),
  head: () => pageHead("/get-started"),
  component: GetStartedPage,
});

const nextSteps = [
  {
    title: "1. We review your request.",
    text: "Your market, business type and chosen services give us an initial picture of your operation.",
  },
  {
    title: "2. We speak about the right scope.",
    text: "We'll ask about your current staffing, CRM, target market, workflows and desired capacity.",
  },
  {
    title: "3. You receive a clear proposal.",
    text: "If there's a fit, the proposed services, roles, schedules, responsibilities and terms will be documented before work starts.",
  },
];

function GetStartedPage() {
  const { interest } = Route.useSearch();

  return (
    <SiteShell>
      <PageHero
        title="Tell Us What Your Team Needs."
        line={
          <>
            <strong>One useful conversation can clarify a lot.</strong>
            <span className="page-hero-more">
              Whether you're ready for a dedicated cold caller or exploring a complete managed
              production operation, tell us a little about your business. We'll review your needs
              and discuss a practical starting scope.
            </span>
          </>
        }
        book={false}
      />
      <section className="page-section get-started-section">
        <div className="site-container get-started-grid">
          <div className="get-started-form-panel">
            <SectionHeading title="Let's Build Your Team." />
            {interest ? <GetStartedForm interest={interest} /> : <GetStartedForm />}
          </div>
          <aside className="get-started-aside">
            <h3>What Happens Next?</h3>
            <ol className="get-started-steps">
              {nextSteps.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong> {step.text}
                </li>
              ))}
            </ol>
            <div className="get-started-pick">
              <p>Prefer to pick a time?</p>
              <BookButton variant="default" label="Book a Growth & Strategy Call" />
            </div>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
