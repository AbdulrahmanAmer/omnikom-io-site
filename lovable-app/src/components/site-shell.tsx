import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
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
];

/** Header copy of the booking link (brief M); BOOK_LABEL stays the default elsewhere. */
const HEADER_BOOK_LABEL = "Book a Growth & Strategy Call";

/** 901-959 px: How It Works folds into Solutions as its last item (brief M); CSS swaps nav-fold and nav-unfold. */
const foldItem = { label: "How It Works", to: "/how-it-works", fold: true };

/** A desktop dropdown. Its links are always in the HTML (crawlable); CSS shows them on hover and focus, the button opens them by tap or key. */
function NavMenu({
  label,
  items,
}: {
  label: string;
  items: { label: string; to: string; fold?: boolean }[];
}) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  // A pointer-only visitor has no focus in the menu, so Escape is heard on the document while the pointer is over it.
  useEffect(() => {
    if (!hover) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setDismissed(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hover]);
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
  };
  return (
    <div
      className="nav-menu"
      data-open={open}
      data-dismissed={dismissed}
      onMouseEnter={() => {
        setHover(true);
        setDismissed(false);
      }}
      onMouseLeave={() => {
        setHover(false);
        setOpen(false);
        setDismissed(false);
      }}
      onBlur={onBlur}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        setOpen(false);
        setDismissed(true);
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        className="nav-link nav-menu-button"
        aria-expanded={open}
        onClick={() => {
          setDismissed(false);
          setOpen((v) => !v);
        }}
      >
        {label} <ChevronDown aria-hidden="true" />
      </button>
      <div className="nav-menu-panel">
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={item.fold ? "nav-menu-link nav-fold" : "nav-menu-link"}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const mobileNav = useRef<HTMLDetailsElement>(null);
  // Escape closes the open phone menu and its groups and gives focus back to the Menu button, wherever focus is.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const menu = mobileNav.current;
      if (e.key !== "Escape" || !menu?.open) return;
      menu.querySelectorAll("details[open]").forEach((d) => d.removeAttribute("open"));
      menu.open = false;
      menu.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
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
            <NavMenu
              key={menu.label}
              label={menu.label}
              items={menu.label === "Solutions" ? [...menu.items, foldItem] : menu.items}
            />
          ))}
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={item.to === foldItem.to ? "nav-link nav-unfold" : "nav-link"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <BookButton className="header-book" label={HEADER_BOOK_LABEL} />
          <Button asChild className="header-cta">
            <Link to="/get-started" search={{ interest: "production-team" }}>
              Build My Team <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <details className="mobile-nav" ref={mobileNav}>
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
            <BookButton className="mobile-menu-cta" label={HEADER_BOOK_LABEL} />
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
