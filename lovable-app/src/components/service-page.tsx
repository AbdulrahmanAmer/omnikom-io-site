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
import { serviceGuide } from "@/lib/insights";
import { PAGES } from "@/lib/site-seo";
import {
  crumbParent,
  serviceRelated,
  slug,
  type ServiceCta,
  type ServicePageData,
} from "@/lib/service-pages";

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
      ) : cta.to ? (
        <Link to={cta.to}>{label}</Link>
      ) : (
        <Link to="/get-started" search={{ interest: cta.interest ?? "production-team" }}>
          {label}
        </Link>
      )}
    </Button>
  );
}

/** One handoff page (a /solutions/ service page, /production-teams or a /who-we-help/ page): the inner-page hero, the handoff copy section by section, one closing panel when the md has one. */
export function ServicePage({ page }: { page: ServicePageData }) {
  const parent = crumbParent(page.path);
  const related =
    page.related ??
    (serviceRelated[page.path] ?? []).map((to) => ({ label: PAGES[to]?.crumb, to }));
  const guide = serviceGuide[page.path];
  const intro = Array.isArray(page.intro) ? page.intro : [page.intro];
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
              {parent ? (
                <li>{parent.to ? <Link to={parent.to}>{parent.label}</Link> : parent.label}</li>
              ) : null}
              <li aria-current="page">{PAGES[page.path]?.crumb}</li>
            </ol>
          </nav>
          {page.eyebrow ? <p className="eyebrow">{page.eyebrow}</p> : null}
          <h1>{keepWhole(page.h1)}</h1>
          <p className="page-hero-line svc-lead">{keepWhole(page.lead)}</p>
          {intro.map((p) => (
            <p className="page-hero-line svc-intro" key={p}>
              {p}
            </p>
          ))}
          {page.primary || page.secondary ? (
            <div className="svc-actions">
              {page.primary ? <CtaButton cta={page.primary} variant="default" /> : null}
              {page.secondary ? <CtaButton cta={page.secondary} variant="outline" /> : null}
            </div>
          ) : null}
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
      {page.guides ? (
        <section className="page-section svc-section">
          <div className="site-container svc-body">
            <ul className="svc-guides">
              {page.guides.map((g) => (
                <li key={g.to}>
                  <Link to={g.to}>{g.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {guide ? (
        <p className="site-container svc-guide">
          <Link to={guide.to}>{guide.label}</Link>
        </p>
      ) : null}
      {related.length ? (
        <nav aria-label="Related" className="site-container svc-related">
          <p>Related</p>
          <ul>
            {related.map((r) => (
              <li key={r.to}>
                <a href={r.to}>{r.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {page.closing ? (
        <section className="page-section production-section svc-closing">
          <div className="site-container production-panel svc-closing-panel">
            <div className="production-copy">
              <h2>{keepWhole(page.closing.h2)}</h2>
              {page.closing.paras?.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="svc-actions">
                <CtaButton cta={page.closing.primary} variant="default" />
                {page.closing.secondary ? (
                  <CtaButton cta={page.closing.secondary} variant="outline" />
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </SiteShell>
  );
}
