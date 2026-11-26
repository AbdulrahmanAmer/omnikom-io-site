import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { solutions } from "@/lib/site-services";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/solutions")({
  head: () => pageHead("/solutions"),
  component: SolutionsPage,
});

function SolutionsPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="What we do"
        title="The People Behind Your Next Deal."
        line="One managed partner. Four connected solutions. Built around your business."
      />
      <section className="page-intro-section">
        <div className="site-container">
          <div className="page-intro">
            <p>
              From the first seller conversation to the final checklist, Omnikom runs the work
              behind your deals, while your existing CRM stays the system of record.
            </p>
          </div>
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
