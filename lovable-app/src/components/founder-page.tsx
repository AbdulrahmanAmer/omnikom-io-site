import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { BookButton } from "@/components/book-button";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

/**
 * The founder page (M337; copy swapped to the handoff md's founder copy, md 1081-1111, owner order M388 2026-12-03): the
 * "CUSTOMER-FACING COPY" part of src/test/fixtures/founder-copy.md word for word; title and description are its "SEO" part, in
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
              Ahmed (Dave) Hany Abdelrahman is an entrepreneur whose career spans international
              sales, technology and company building. As founder of Omnikom, he brings those
              disciplines together to help producing real estate teams, brokerages and investors
              operate with greater focus and consistency.
            </p>
            <p>
              From leading and coaching sales teams to developing technology-enabled ventures, his
              experience has shaped a simple conviction:{" "}
              <strong>
                lasting performance depends on the people, standards and systems behind the
                business.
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
        </div>
      </section>
      <section className="founder-section">
        <div className="site-container founder-split">
          <h2>A Broader Perspective. One Philosophy.</h2>
          <div className="founder-prose">
            <p>
              Dave's entrepreneurial work extends into <strong>OmniSkipX</strong>, a
              prospecting-data venture; <strong>Matter of Place</strong>, an editorial real estate
              platform; and <strong>The World of ESTATES</strong>, a curated hospitality and
              experiences initiative. His AI infrastructure interests, including{" "}
              <strong>OmniSuite</strong> and <strong>MARY</strong>, reflect a continued focus on
              connecting complex operations and improving how businesses work.
            </p>
            <p className="founder-statement">
              Across these ventures, the principle remains the same: capable people, thoughtful
              technology and disciplined execution create enduring value.
            </p>
          </div>
        </div>
      </section>
      <section className="founder-section founder-dark founder-final">
        <div className="site-container founder-final-inner">
          <h2>Why Omnikom</h2>
          <p>
            Real estate professionals should spend more time building relationships, advising
            clients and closing transactions—not managing every function behind them. Omnikom brings
            prospecting, ISA follow-up, marketing and administrative support together as an
            extension of the client's existing business, working alongside its people and CRM.
          </p>
          <p className="founder-final-line">
            <strong>
              The goal is simple: give exceptional teams a stronger operation behind every deal.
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
