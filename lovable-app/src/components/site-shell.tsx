import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { BookButton } from "@/components/book-button";
import { BookingWizard } from "@/components/booking-wizard";
import { Button } from "@/components/ui/button";
import { rememberUtm } from "@/lib/utm";

const solutionsMenu = [
  { label: "Overview", to: "/solutions" as const },
  { label: "Cold Calling & Seller Prospecting", to: "/solutions/cold-calling" as const },
  { label: "ISA & Lead Conversion", to: "/solutions/isa-lead-conversion" as const },
  { label: "Real Estate Marketing", to: "/solutions/real-estate-marketing" as const },
  { label: "Transaction Coordination", to: "/solutions/transaction-coordination" as const },
  { label: "Managed Production Teams", to: "/production-teams" as const },
];

const whoWeHelpMenu = [
  { label: "Real Estate Teams", to: "/who-we-help/real-estate-teams" as const },
  { label: "Brokerages", to: "/who-we-help/brokerages" as const },
  { label: "Wholesalers", to: "/who-we-help/wholesalers" as const },
  { label: "Investors & Acquisition Companies", to: "/who-we-help/investors" as const },
];

const menus = [
  { label: "Solutions", items: solutionsMenu },
  { label: "Who We Help", items: whoWeHelpMenu },
];

const navigation = [
  { label: "How It Works", to: "/how-it-works" as const },
  { label: "Pricing", to: "/pricing" as const },
  { label: "About", to: "/about" as const },
  { label: "FAQ", to: "/faq" as const },
];

/** A desktop dropdown. Its links are always in the HTML (crawlable); CSS shows them on hover and focus, the button opens them by tap or key. */
function NavMenu({ label, items }: { label: string; items: { label: string; to: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="nav-menu"
      data-open={open}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => (e.key === "Escape" ? setOpen(false) : undefined)}
    >
      <button
        type="button"
        className="nav-link nav-menu-button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label} <ChevronDown aria-hidden="true" />
      </button>
      <div className="nav-menu-panel">
        {items.map((item) => (
          <Link key={item.to} to={item.to} className="nav-menu-link" onClick={() => setOpen(false)}>
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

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
          {menus.map((menu) => (
            <NavMenu key={menu.label} label={menu.label} items={menu.items} />
          ))}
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
            {menus.map((menu) => (
              <details className="mobile-nav-group" key={menu.label}>
                <summary>
                  {menu.label} <ChevronDown aria-hidden="true" />
                </summary>
                {menu.items.map((item) => (
                  <Link key={item.to} to={item.to} className="mobile-nav-link mobile-nav-sub">
                    {item.label}
                  </Link>
                ))}
              </details>
            ))}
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
          <Link to="/insights">Insights</Link>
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
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={`section-heading${centered ? " section-heading-centered" : ""}`}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading>{title}</Heading>
      {description ? <p className="section-intro">{description}</p> : null}
    </div>
  );
}
