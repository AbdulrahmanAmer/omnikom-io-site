import { useEffect, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { BookButton } from "@/components/book-button";
import { BookingWizard } from "@/components/booking-wizard";
import { Button } from "@/components/ui/button";
import { rememberUtm } from "@/lib/utm";

const navigation = [
  { label: "Solutions", to: "/solutions" as const },
  { label: "How It Works", to: "/how-it-works" as const },
  { label: "Pricing", to: "/pricing" as const },
  { label: "About", to: "/about" as const },
  { label: "FAQ", to: "/faq" as const },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-container site-header-inner">
        <Link to="/" className="site-wordmark" aria-label="Omnikom home">
          <img
            className="brand-logo brand-logo-light"
            src="/img/omnikom-logo-light-356.webp"
            srcSet="/img/omnikom-logo-light-356.webp 2x, /img/omnikom-logo-light-534.webp 3x"
            alt="Omnikom"
            width={838}
            height={203}
          />
          <img
            className="brand-logo brand-logo-dark"
            src="/img/omnikom-logo-dark-356.webp"
            srcSet="/img/omnikom-logo-dark-356.webp 2x, /img/omnikom-logo-dark-534.webp 3x"
            loading="lazy"
            alt="Omnikom"
            width={838}
            height={203}
          />
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navigation.map((item) => (
            <Link key={item.to} to={item.to} className="nav-link">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <BookButton className="header-book" />
          <Button asChild className="header-cta">
            <Link to="/get-started" search={{ interest: "production-team" }}>
              Build My Team <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <details className="mobile-nav">
          <summary aria-label="Open navigation menu">
            <span>Menu</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link key={item.to} to={item.to} className="mobile-nav-link">
                {item.label}
              </Link>
            ))}
            <Button asChild className="mobile-menu-cta">
              <Link to="/get-started" search={{ interest: "production-team" }}>
                Build My Team <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
            <BookButton className="mobile-menu-cta" />
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container footer-main">
        <div className="footer-brand-block">
          <Link to="/" className="site-wordmark footer-wordmark" aria-label="Omnikom home">
            <img
              className="brand-logo"
              src="/img/omnikom-logo-dark-356.webp"
              srcSet="/img/omnikom-logo-dark-356.webp 2x, /img/omnikom-logo-dark-534.webp 3x"
              alt="Omnikom"
              width={838}
              height={203}
              loading="lazy"
            />
          </Link>
          <p>Real estate production support, managed around the way you work.</p>
        </div>
        <nav className="footer-links footer-col footer-col-explore" aria-label="Explore">
          <p className="footer-label">Explore</p>
          <Link to="/solutions">Solutions</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/about">About</Link>
          <Link to="/faq">FAQ</Link>
        </nav>
        <nav className="footer-links footer-col footer-col-start" aria-label="Start a conversation">
          <p className="footer-label">Start a conversation</p>
          <Link to="/get-started" search={{ interest: "production-team" }}>
            Get Started
          </Link>
          <Link to="/founder">Meet our founder</Link>
          <a href="mailto:hello@omnikom.io">hello@omnikom.io</a>
        </nav>
      </div>
      <div className="site-container footer-bottom">
        <nav className="footer-legal" aria-label="Legal">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/cookies">Cookie Notice</Link>
        </nav>
        <span>© {new Date().getFullYear()} Omnikom</span>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  useEffect(() => rememberUtm(window.location.search), []);
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <BookingWizard />
    </>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
  level = 2,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  centered?: boolean;
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={`section-heading${centered ? " section-heading-centered" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <Heading>{title}</Heading>
      {description ? <p className="section-intro">{description}</p> : null}
    </div>
  );
}
