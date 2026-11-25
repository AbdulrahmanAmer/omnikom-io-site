import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { companyFaqGroups } from "@/lib/site-faqs";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: createPageMeta(
      "FAQ | Omnikom Real Estate Production Teams",
      "Answers about Omnikom's managed cold calling, ISA follow-up, marketing, transaction support, pricing, and how we work with your team and CRM.",
    ),
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <SiteShell>
      {companyFaqGroups.map((group, groupIndex) => (
        <section className="page-section faq-section" id={group.id} key={group.id}>
          <div className="site-container faq-layout">
            {groupIndex === 0 ? (
              <div>
                <SectionHeading eyebrow="Frequently asked questions" title="Questions? Answered." />
                <p className="section-intro">{group.title}</p>
              </div>
            ) : (
              <SectionHeading eyebrow="FAQ" title={group.title} />
            )}
            <Accordion type="single" collapsible className="faq-list">
              {group.items.map((faq, index) => (
                <AccordionItem value={`${group.id}-${index}`} key={faq.question}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      ))}
      <section className="page-section faq-closing">
        <div className="site-container faq-closing-inner">
          <p className="subpage-hero-lead">Still have a question? Ask Omnikom Advisor or tell us what you need.</p>
          <div className="final-cta-actions">
            <Button asChild size="lg">
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Team <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Link to="/" hash="assistant" className="final-text-link">
              Ask Omnikom Advisor <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
