import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HeroPhoto } from "@/components/hero-photo";
import { SiteShell } from "@/components/site-shell";
import { BOOKING_URL } from "@/lib/booking";
import { PAGES } from "@/lib/site-seo";
import { serviceRelated, slug, type ServiceCta, type ServicePageData } from "@/lib/service-pages";

/** **bold** in the copy becomes <strong>; nothing else is parsed. */
function rich(text: string): ReactNode {
  return text
    .split("**")
    .map((part, i) =>
      i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
    );
}

/** A hyphenated word in a heading or hero line never breaks at its hyphen; the text itself is unchanged. */
function keepWhole(text: string): ReactNode {
  return text.split(/(\p{L}+(?:-\p{L}+)+)/u).map((part, i) =>
    i % 2 ? (
      <span className="svc-nb" key={i}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function CtaButton({ cta, variant }: { cta: ServiceCta; variant: "default" | "outline" }) {
  const label = (
    <>
      {cta.label} <ArrowRight aria-hidden="true" />
    </>
  );
  return (
    <Button asChild variant={variant} size="lg">
      {cta.book ? (
        <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      ) : cta.anchor ? (
        <a href={"#" + cta.anchor}>{label}</a>
      ) : (
        <Link to="/get-started" search={{ interest: cta.interest ?? "production-team" }}>
          {label}
        </Link>
      )}
    </Button>
  );
}

/** One of the four service pages (/solutions/...): the inner-page hero, the handoff copy section by section, one closing panel. */
export function ServicePage({ page }: { page: ServicePageData }) {
  return (
    <SiteShell>
      <section className="page-hero svc-hero">
        <HeroPhoto className="page-hero-photo" />
        <div className="site-container page-hero-inner">
          <nav aria-label="Breadcrumb" className="svc-crumbs">
            <ol>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/solutions">Solutions</Link>
              </li>
              <li aria-current="page">{PAGES[page.path]?.crumb}</li>
            </ol>
          </nav>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{keepWhole(page.h1)}</h1>
          <p className="page-hero-line svc-lead">{keepWhole(page.lead)}</p>
          <p className="page-hero-line svc-intro">{page.intro}</p>
          <div className="svc-actions">
            <CtaButton cta={page.primary} variant="default" />
            <CtaButton cta={page.secondary} variant="outline" />
          </div>
          {page.trust ? <p className="svc-trust">{page.trust}</p> : null}
        </div>
      </section>
      {page.sections.map((section) => (
        <section className="page-section svc-section" id={slug(section.h2)} key={section.h2}>
          <div className="site-container svc-body">
            <div className="section-heading">
              <h2>{keepWhole(section.h2)}</h2>
            </div>
            {section.h3 ? <h3 className="svc-subhead">{section.h3}</h3> : null}
            {section.paras ? (
              <div className="svc-prose">
                {section.paras.map((p) => (
                  <p key={p}>{rich(p)}</p>
                ))}
              </div>
            ) : null}
            {section.items ? (
              <div className="svc-items">
                {section.items.map((item) => (
                  <div className="svc-item" key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {section.bullets ? (
              <ul className="solution-points svc-points">
                {section.bullets.map((b) => (
                  <li key={b}>
                    <Check aria-hidden="true" />
                    {b}
                  </li>
                ))}
              </ul>
            ) : null}
            {section.faq ? (
              <Accordion type="single" collapsible className="faq-list svc-faq">
                {section.faq.map((f, i) => (
                  <AccordionItem value={"faq-" + i} key={f.q}>
                    <AccordionTrigger>{f.q}</AccordionTrigger>
                    <AccordionContent forceMount>{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : null}
            {section.cta ? (
              <div className="svc-actions svc-section-action">
                <CtaButton cta={section.cta} variant="default" />
              </div>
            ) : null}
          </div>
        </section>
      ))}
      <nav aria-label="Related" className="site-container svc-related">
        <p>Related</p>
        <ul>
          {(serviceRelated[page.path] ?? []).map((to) => (
            <li key={to}>
              <a href={to}>{PAGES[to]?.crumb}</a>
            </li>
          ))}
        </ul>
      </nav>
      <section className="page-section production-section svc-closing">
        <div className="site-container production-panel svc-closing-panel">
          <div className="production-copy">
            <h2>{keepWhole(page.closing.h2)}</h2>
            {page.closing.paras?.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div className="svc-actions">
              <CtaButton cta={page.closing.primary} variant="default" />
              <CtaButton cta={page.closing.secondary} variant="outline" />
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
