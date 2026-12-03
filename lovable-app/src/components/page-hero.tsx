import type { ReactNode } from "react";

import { BookButton } from "@/components/book-button";
import { HeroPhoto } from "@/components/hero-photo";

/**
 * The inner pages' hero (Round 2 C): the home hero's photo, quieter, lighter and shorter, with a centered
 * eyebrow, one headline, one short line and one button (the booking pop-up).
 */
export function PageHero({
  eyebrow,
  title,
  line,
  book = true,
  className,
}: {
  /** Only where the page copy has one; the handoff md gives none to /how-it-works and /about. */
  eyebrow?: string | undefined;
  title: ReactNode;
  line?: ReactNode;
  /** false on Get Started: the form is that page's job. */
  book?: boolean;
  className?: string | undefined;
}) {
  return (
    <section className={className ? `page-hero ${className}` : "page-hero"}>
      <HeroPhoto className="page-hero-photo" />
      <div className="site-container page-hero-inner">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {line ? <p className="page-hero-line">{line}</p> : null}
        {book ? <BookButton variant="default" className="page-hero-book" /> : null}
      </div>
    </section>
  );
}
