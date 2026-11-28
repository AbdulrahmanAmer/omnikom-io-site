import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { BookButton } from "@/components/book-button";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

/**
 * The founder page (M337, owner order 2026-11-28 22:38): Dave's refined copy, the "CUSTOMER-FACING COPY" part of his
 * file word for word (src/test/fixtures/founder-copy.md); title and description are its "SEO" part, in
 * src/lib/site-seo.ts. One hero with the portrait, one section for his wider work, one dark close for why Omnikom.
 * The venture names are plain text: no link destination is approved. Every word below is checked against the copy file
 * by src/test/founder-page.test.tsx and deploy/check-founder-copy.mjs. Styles: "Founder page" block in styles.css.
 */
export function FounderPage() {
  return (
    <SiteShell>
      <section className="founder-hero">
        <div className="site-container founder-hero-grid">
          <div className="founder-hero-head">
            <p className="eyebrow">MEET THE FOUNDER</p>
            <h1>Ahmed (Dave) Hany Abdelrahman</h1>
            <p className="founder-hero-role">Founder &amp; CEO, Omnikom</p>
            <p className="founder-hero-line">
              Building the operation behind exceptional real estate teams.
            </p>
          </div>
          <figure className="founder-portrait">
            <picture>
              <source
                type="image/avif"
                srcSet="/img/dave-portrait-430.avif 430w, /img/dave-portrait-854.avif 854w"
                sizes="(max-width: 640px) 20rem, 430px"
              />
              <source
                type="image/webp"
                srcSet="/img/dave-portrait-430.webp 430w, /img/dave-portrait-854.webp 854w"
                sizes="(max-width: 640px) 20rem, 430px"
              />
              <img
                src="/img/dave-portrait-430.jpg"
                width={430}
                height={644}
                alt="Ahmed (Dave) Hany Abdelrahman, Founder and CEO of Omnikom"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </figure>
          <div className="founder-hero-body">
            <p>
              Ahmed (Dave) Hany Abdelrahman is an entrepreneur whose career bridges international
              sales, technology, and company building. As founder of Omnikom, he brings those
              disciplines together to help producing real estate teams, brokerages, and investors
              operate with greater focus and consistency.
            </p>
            <p>
              From leading and coaching sales teams to developing technology-enabled ventures, his
              experience has shaped a straightforward conviction: lasting performance depends on the
              people, standards, and systems behind the business.
            </p>
            <div className="founder-actions">
              <Button asChild>
                <Link to="/get-started" search={{ interest: "production-team" }}>
                  Build My Team <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <BookButton variant="outline" label="Book a Conversation" />
            </div>
          </div>
        </div>
      </section>
      <section className="founder-section">
        <div className="site-container founder-split">
          <h2>A broader perspective. One philosophy.</h2>
          <div className="founder-prose">
            <p>
              Dave's entrepreneurial work extends into <strong>OmniSkipX</strong>, a
              prospecting-data venture; <strong>Matter of Place</strong>, an editorial real estate
              platform; and <strong>The World of ESTATES</strong>, a curated hospitality and
              experiences initiative. His AI infrastructure work, including{" "}
              <strong>OmniSuite</strong> and <strong>MARY</strong>, reflects an ongoing interest in
              making complex operations more connected and effective.
            </p>
            <p className="founder-statement">
              Across distinct industries, the principle remains the same: combine thoughtful
              technology, capable people, and disciplined execution to create enduring value.
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section founder-dark founder-final">
        <div className="site-container founder-final-inner">
          <h2>Why Omnikom</h2>
          <p>
            Producing real estate professionals should be spending their time building
            relationships, advising clients, and closing transactions—not managing every function
            behind them.
          </p>
          <p>
            Omnikom brings{" "}
            <strong>
              seller prospecting, ISA follow-up, marketing support, and transaction administration
            </strong>{" "}
            together as a managed extension of the client's existing business. Its teams work
            alongside the client's people and CRM, rather than replacing either.
          </p>
          <p className="founder-final-line">
            <strong>
              The goal is simple: give exceptional real estate teams a stronger operation behind
              every deal.
            </strong>
          </p>
          <div className="founder-actions">
            <Button asChild>
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Team <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <BookButton variant="outline" label="Book a Conversation" />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
