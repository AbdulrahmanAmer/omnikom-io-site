import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site-shell";

export interface LegalSection {
  heading: string;
  body: string[];
}

/** Privacy Policy and Terms: one readable column, plus the details the owner still has to confirm. */
export function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
  toConfirm,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: LegalSection[];
  toConfirm: string[];
}) {
  return (
    <SiteShell>
      <section className="subpage-hero legal-hero">
        <div className="site-container subpage-hero-inner">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </section>
      <section className="page-section legal-section">
        <div className="site-container legal-doc">
          {sections.map((section) => (
            <article key={section.heading} className="legal-block">
              <h2>{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
          <aside className="legal-confirm" aria-label="Details to be confirmed">
            <h2>Details to Be Confirmed</h2>
            <ul>
              {toConfirm.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </aside>
          <div className="legal-cta">
            <h2>Questions About This Page?</h2>
            <p>
              Tell us what you need through the Get Started form, or email{" "}
              <a className="underline underline-offset-2" href="mailto:hello@omnikom.io">
                hello@omnikom.io
              </a>
              , and our team will follow up.
            </p>
            <Button asChild>
              <Link to="/get-started" search={{ interest: undefined }}>
                Get Started <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
