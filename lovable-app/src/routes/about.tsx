import { createFileRoute } from "@tanstack/react-router";
import { Check, Handshake, Settings2, UsersRound } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { pageHead } from "@/lib/site-seo";

const approach = [
  {
    icon: UsersRound,
    title: "Real estate-first execution.",
    body: "Support designed for listing teams, brokerages, investor acquisitions, and deal-driven operations.",
  },
  {
    icon: Settings2,
    title: "Your tools stay in place.",
    body: "We work with your approved systems and existing CRM, respecting your team's established processes.",
  },
  {
    icon: Check,
    title: "People and process together.",
    body: "Real estate-focused specialists backed by management, workflows, coaching, and quality oversight.",
  },
  {
    icon: Handshake,
    title: "One connected operation.",
    body: "Prospecting, lead follow-up, marketing, and transaction administration connected through clear handoffs.",
  },
];

export const Route = createFileRoute("/about")({
  head: () => pageHead("/about"),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteShell>
      <PageHero
        className="about-hero"
        eyebrow="About Omnikom"
        title="Built for the Work That Keeps Real Estate Moving."
        line="Start with one function or connect several. Let's build around the way you produce."
      />
      <section className="about-intro-section">
        <div className="site-container">
          <div className="about-intro">
            <p>
              Real estate businesses don't need more disconnected tools or people to supervise. They
              need dependable execution behind the opportunities they create.
            </p>
            <p className="about-intro-emphasis">Omnikom was built around that need.</p>
          </div>
        </div>
      </section>
      <section className="page-section about-story-section">
        <div className="site-container about-story-layout">
          <SectionHeading
            eyebrow="People, process, and management"
            title="Less Operational Drag. More Room to Produce."
          />
          <div className="about-story-copy">
            <p>
              Omnikom is a managed real estate production-support partner for established teams,
              brokerages, wholesalers, investors, and acquisition companies, not a generic virtual
              assistant task list.
            </p>
            <p>
              Use dedicated capacity for recurring work and scoped specialists where you need
              focused help. We manage the agreed workflows and quality checks; your business keeps
              its tools, approvals, relationships, and licensed responsibilities.
            </p>
          </div>
        </div>
        <div className="site-container approach-grid">
          {approach.map((item) => {
            const Icon = item.icon;
            return (
              <article className="approach-item" key={item.title}>
                <Icon aria-hidden="true" />
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>
    </SiteShell>
  );
}
