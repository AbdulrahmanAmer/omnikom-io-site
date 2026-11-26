import type { ReactNode } from "react";

import neighborhood from "@/assets/omnikom-neighborhood.png.asset.json";
import { BookButton } from "@/components/book-button";

/**
 * The inner pages' hero (Round 2 C): the home hero's photo, quieter, lighter and shorter, with a centered
 * eyebrow, one headline, one short line and one button (the booking pop-up).
 */
export function PageHero({
  eyebrow,
  title,
  line,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  line: ReactNode;
  className?: string | undefined;
}) {
  return (
    <section className={className ? `page-hero ${className}` : "page-hero"}>
      <img className="page-hero-photo" src={neighborhood.url} alt="" />
      <div className="site-container page-hero-inner">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-hero-line">{line}</p>
        <BookButton variant="default" className="page-hero-book" />
      </div>
    </section>
  );
}
