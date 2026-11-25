import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { solutions } from "@/lib/site-services";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/solutions")({
  head: () => ({
    meta: createPageMeta(
      "Real Estate Cold Calling, ISA & Production Support | Omnikom",
      "Explore Omnikom's managed cold calling, ISA follow-up, marketing, and transaction support for real estate teams.",
    ),
  }),
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <SiteShell>
      <section className="subpage-hero">
        <div className="site-container subpage-hero-inner">
          <p className="eyebrow">What we do</p>
          <h1>The People Behind Your Next Deal.</h1>
          <p className="subpage-hero-lead">
            One managed partner. Four connected solutions. Built around your business.
          </p>
          <p>
            From the first seller conversation to the final checklist, Omnikom runs the work behind
            your deals, while your existing CRM stays the system of record.
          </p>
          <Button asChild size="lg">
            <Link to="/get-started" search={{ interest: "production-team" }}>
              Build My Production Team <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
      <section className="page-section solutions-list-section">
        <div className="site-container">
          {solutions.map((solution, index) => {
            const Icon = solution.icon;
            return (
              <article
                className={`solution-row${index % 2 ? " solution-row-reverse" : ""}`}
                id={solution.id}
                key={solution.id}
              >
                <div className="solution-mark">
                  <Icon aria-hidden="true" />
                  <span>0{index + 1}</span>
                </div>
                <div className="solution-copy">
                  <p className="eyebrow">{solution.name}</p>
                  <h2>{solution.title}</h2>
                  <p>{solution.summary}</p>
                  <ul className="solution-points">
                    {solution.points.map((point) => (
                      <li key={point}>
                        <Check aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant="outline">
                    <Link to="/get-started" search={{ interest: solution.interest }}>
                      {solution.cta} <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
