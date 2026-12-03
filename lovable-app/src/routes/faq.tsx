import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BookButton } from "@/components/book-button";
import { PageHero } from "@/components/page-hero";
import { SectionHeading, SiteShell } from "@/components/site-shell";
import { companyFaqGroups } from "@/lib/site-faqs";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/faq")({
  head: () => pageHead("/faq"),
  component: FaqPage,
});

function FaqPage() {
  return (
    <SiteShell>
      <PageHero
        title="Questions? Answered."
        line={
          <strong>
            Straightforward details about our services, responsibilities and what to expect when
            working together.
          </strong>
        }
        book={false}
      />
      {companyFaqGroups.map((group) => (
        <section className="page-section faq-section" id={group.id} key={group.id}>
          <div className="site-container faq-layout">
            <SectionHeading title={group.title} />
            <Accordion type="single" collapsible className="faq-list">
              {group.items.map((faq, index) => (
                <AccordionItem value={`${group.id}-${index}`} key={faq.question}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent forceMount>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      ))}
      <section className="page-section faq-closing">
        <div className="site-container faq-closing-inner">
          <SectionHeading title="Still Have Questions?" />
          <div className="final-cta-actions">
            <Link to="/" hash="assistant" className="final-text-link">
              Ask Omnikom Advisor <ArrowRight aria-hidden="true" />
            </Link>
            <BookButton variant="default" label="Book a Growth & Strategy Call" />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
