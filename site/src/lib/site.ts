/** Site-wide chrome strings and helpers shared by Header, Footer, breadcrumbs and JSON-LD. UI labels only: no marketing copy. */
export const SITE_NAME = "Omnikom";

/** Owner ruling 2026-11-23 15:44 (content contract): Cold Calling, How It Works, Pricing, Results (= /case-studies/), About + Build My Team. */
export const NAV = [
  { label: "Cold Calling", href: "/cold-calling/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Results", href: "/case-studies/" },
  { label: "About", href: "/about/" },
];

/** Footer links: owner ruling 15:44 (Contact, FAQ in the footer) + the legal pages of the page list. */
export const FOOTER_LINKS = [
  { label: "Contact", href: "/contact/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Privacy", href: "/privacy/" },
  { label: "Terms", href: "/terms/" },
  { label: "Cookies", href: "/cookies/" },
  { label: "Compliance", href: "/compliance/" },
];

/** Audience pages: the labels are the home audience-grid card titles. */
const AUDIENCE_LABELS: Record<string, string> = {
  "/real-estate-agents/": "Real Estate Agents",
  "/brokerages-teams/": "Teams & Brokerages",
  "/wholesalers/": "Wholesalers",
  "/real-estate-investors/": "Real Estate Investors",
};

/** Pages that have no nav slot: the search-plan comparison and situation pages (footer "Guides" group). */
export const GUIDE_PREFIXES = ["/vs/", "/situations/"];
export const isGuide = (path: string) => GUIDE_PREFIXES.some((p) => path.startsWith(p));

/** "Title | Omnikom" or "Title — Omnikom" -> "Title". */
export function stripBrand(title: string): string {
  return title.replace(/\s*[|\u2014]\s*Omnikom\s*$/i, "").trim();
}

/** Short label for a page in breadcrumbs and the footer guides list. */
export function labelFor(path: string, title: string, fallback: string): string {
  const fixed = [...NAV, ...FOOTER_LINKS].find((l) => l.href === path)?.label ?? AUDIENCE_LABELS[path];
  return fixed ?? (stripBrand(title) || fallback);
}
