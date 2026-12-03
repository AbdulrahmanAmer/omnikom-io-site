import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { pageHead } from "@/lib/site-seo";

const beliefs = [
  [
    "Specialization matters.",
    "We work around real estate prospecting and production, not every industry under the sun.",
  ],
  [
    "Ownership should be clear.",
    "Everyone should understand who performs, approves, receives and follows up on each task.",
  ],
  ["Systems should serve people.", "Your tools and customer relationships remain yours."],
  [
    "Proof beats promises.",
    "Activity, quality and documented handoffs matter more than inflated claims.",
  ],
  [
    "Good partnerships are practical.",
    "The service should simplify work, not add unnecessary meetings and coordination.",
  ],
] as const;

export const Route = createFileRoute("/about")({
  head: () => pageHead("/about"),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteShell>
      <PageHero
        className="about-hero"
        title="Built for the Work That Keeps Real Estate Moving."
        line={
          <strong>
            One focused partner for the responsibilities behind a productive real estate business.
          </strong>
        }
        book={false}
      />
      <section className="about-intro-section">
        <div className="site-container">
          <div className="about-intro">
            <p>
              Omnikom exists because too many capable real estate teams end up managing a patchwork
              of callers, follow-up processes, marketing tasks, transaction paperwork and
              disconnected vendors. The problem isn't always a shortage of talent. Often it's the
              absence of a coordinated operation around that talent.
            </p>
            <p>
              We bring real estate-focused people, clear responsibilities, quality oversight and
              connected workflows together so our customers can spend more of their attention where
              it matters: relationships, clients and the deals they are qualified to handle.
            </p>
          </div>
        </div>
      </section>
      <section className="page-section about-story-section">
        <div className="site-container about-story-layout">
          <SectionHeading title="People, Process and Management—Together." />
          <div className="about-story-copy">
            <p>
              We don't expect you to run the operation we provide. Omnikom is structured to
              coordinate the agreed support roles, coach performance, document work and connect
              handoffs through systems your business approves. Different clients need different
              combinations of dedicated and specialist capacity; each engagement is defined clearly
              before launch.
            </p>
          </div>
        </div>
      </section>
      <section className="page-section about-beliefs-section">
        <div className="site-container about-story-layout">
          <SectionHeading title="What We Believe" />
          <div className="belief-list">
            {beliefs.map(([lead, text]) => (
              <p key={lead}>
                <strong>{lead}</strong> {text}
              </p>
            ))}
          </div>
        </div>
      </section>
      <section className="page-section about-story-section">
        <div className="site-container about-story-layout">
          <SectionHeading title="A Founder With an Operator's Perspective" />
          <div className="about-story-copy">
            <p>
              Omnikom was founded by Ahmed (Dave) Hany Abdelrahman, whose background spans
              international sales, technology and company building. His focus on people, training
              and connected systems shapes the way the business approaches managed operations.
            </p>
            <Button asChild size="lg" variant="outline">
              <Link to="/founder">
                Meet the Founder <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="control-section">
        <div className="site-container control-inner">
          <h2>Working With Omnikom</h2>
          <div className="control-copy">
            <p>
              Tell us what you need to accomplish. We'll help define a service plan that fits your
              business and its current capacity. The objective is a clearer, more dependable
              operation behind the work you already do well.
            </p>
            <div className="control-actions">
              <Button asChild size="lg">
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Build My Team <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
