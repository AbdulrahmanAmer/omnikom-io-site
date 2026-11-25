import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { AssistantCard } from "@/components/assistant-card";
import { GetStartedForm } from "@/components/get-started-form";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/get-started")({
  validateSearch: (search: Record<string, unknown>) => ({
    interest: typeof search["interest"] === "string" ? search["interest"] : undefined,
  }),
  head: () => ({
    meta: createPageMeta(
      "Build Your Real Estate Production Team | Omnikom",
      "Tell Omnikom whether you need a dedicated caller or a coordinated real estate Production Team, and we'll help you map out the right starting point.",
    ),
  }),
  component: GetStartedPage,
});

function GetStartedPage() {
  const { interest } = Route.useSearch();

  return (
    <SiteShell>
      <section className="subpage-hero get-started-hero">
        <div className="site-container subpage-hero-inner">
          <p className="eyebrow">Get started</p>
          <h1>Tell Us What Your Team Needs.</h1>
          <p>
            Whether you want one dedicated caller or a coordinated production operation, we'll help
            you map out the right starting point.
          </p>
        </div>
      </section>
      <section className="page-section get-started-section">
        <div className="site-container get-started-grid">
          <div className="get-started-form-panel">
            <SectionHeading eyebrow="Let's build your team" title="A Few Details to Start." />
            {interest ? <GetStartedForm interest={interest} /> : <GetStartedForm />}
          </div>
          <aside className="get-started-aside">
            <div className="aside-note">
              <span className="aside-note-label">What happens next</span>
              <p>
                We'll review your market, goals and desired calling capacity, then contact you to
                discuss the campaign scope, onboarding, and commercial terms before activation.
              </p>
            </div>
            <div className="aside-assistant-heading">
              <p className="eyebrow">Prefer to talk it through?</p>
              <h2>Ask Omnikom Advisor.</h2>
              <p>
                Ask about pricing and services, or answer a few questions and the Advisor fills in
                the form for you.
              </p>
            </div>
            <AssistantCard />
            <a href="#main" className="aside-back-link">
              Back to the form <ArrowRight aria-hidden="true" />
            </a>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
