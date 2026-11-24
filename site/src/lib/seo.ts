/**
 * Page <title>/description fallbacks and JSON-LD. Everything here is derived from what the page renders: no new copy.
 * - title: the page's own (doc pick); when it has none, "<H1 text> | Omnikom".
 * - description: the page's own (doc pick); when it has none, the first verbatim lede or body sentence that renders in
 *   this build, if it is 160 characters or fewer; otherwise no description (the tag is omitted).
 * - JSON-LD (no free-text descriptions: only values that render): Organization and WebSite everywhere; Service on / and /cold-calling/ (only while the price claim C-15
 *   renders); FAQPage on /faq/ from the visible Q&As; Article on "copy":"new" pages; BreadcrumbList on indexable inner pages (the crumbs render).
 */
import type { Page } from "./schema";
import { gate } from "./claims";
import { sectionRenders, visibleItems } from "./items";
import { plain } from "./text";
import { SITE_NAME, labelFor } from "./site";

export const META_MAX = 160;
/** The day the "copy":"new" pages' words were written (B3, 2026-11-23). Article datePublished/dateModified. */
export const COPY_DATE = "2026-11-23";

export function h1Words(page: Page): string {
  const h1 = page.sections.find((s) => s.h1);
  return plain(h1?.h1Text ?? h1?.heading ?? "").trim();
}

export function pageTitle(page: Page): string {
  const t = page.title.trim();
  if (t) return t;
  const h = h1Words(page);
  return h ? `${h} | ${SITE_NAME}` : SITE_NAME;
}

/** First sentence of a paragraph ("A. B" -> "A."); the whole paragraph when it has one sentence. */
function firstSentence(p: string): string {
  const m = p.match(/^(.+?[.!?])(?=\s+[A-Z"“]|$)/s);
  return (m ? m[1] : p).trim();
}

const LEAD_KINDS = new Set(["hero-flow", "page-hero", "prose", "cards", "checklist", "steps", "audience-grid"]);

export function pageDescription(page: Page): string {
  const own = page.description.trim();
  if (own && gate(page.descriptionClaims, [own]).show) return own;
  // a verbatim doc sentence that carries only APPROVED claims, for when the doc description is held back (main session 19:03)
  const fb = (page.descriptionFallback ?? "").trim();
  if (fb) return fb;
  for (const s of page.sections) {
    if (!LEAD_KINDS.has(s.kind) || !sectionRenders(s)) continue;
    for (const raw of [s.lede, ...(s.body ?? [])]) {
      const text = plain(raw).trim();
      if (!text) continue;
      if (text.length <= META_MAX) return text;
      const first = firstSentence(text);
      return first.length <= META_MAX ? first : "";
    }
  }
  return "";
}

export interface Crumb {
  name: string;
  path: string;
}

/** Home > this page. Home itself and noindex pages (thank-you) carry none. */
export function pageCrumbs(page: Page): Crumb[] {
  if (page.path === "/" || page.noindex) return [];
  return [{ name: "Home", path: "/" }, { name: labelFor(page.path, page.title, h1Words(page)), path: page.path }];
}

type Json = Record<string, unknown>;

export function siteGraph(site: URL): Json[] {
  const home = new URL("/", site).href;
  return [
    { "@type": "Organization", "@id": `${home}#organization`, name: SITE_NAME, url: home, logo: new URL("/brand/omnikom-logo-ink.png", site).href },
    { "@type": "WebSite", "@id": `${home}#website`, url: home, name: SITE_NAME, publisher: { "@id": `${home}#organization` }, inLanguage: "en-US" },
  ];
}

const SERVICE_PATHS = new Set(["/", "/cold-calling/"]);

export function pageGraph(page: Page, site: URL): Json[] {
  const out: Json[] = [];
  const url = new URL(page.path, site).href;
  const home = new URL("/", site).href;

  if (SERVICE_PATHS.has(page.path)) {
    const svc: Json = {
      "@type": "Service",
      "@id": `${url}#service`,
      name: h1Words(page),
      serviceType: "Real estate cold calling",
      url,
      areaServed: { "@type": "Country", name: "US" },
      provider: { "@id": `${home}#organization` },
    };
    // No description here: the meta description may carry words the claims register still hides, and JSON-LD must describe only what renders.
    // C-15 (price) decides whether the price renders, so it decides whether the Offer exists.
    if (gate(["C-15"], ["$1,299"]).show) {
      svc.offers = {
        "@type": "Offer",
        price: "1299",
        priceCurrency: "USD",
        url,
        priceSpecification: { "@type": "UnitPriceSpecification", price: "1299", priceCurrency: "USD", unitCode: "MON", unitText: "per caller per month" },
      };
    }
    out.push(svc);
  }

  if (page.path === "/faq/") {
    const qa = page.sections
      .filter((s) => s.kind === "faq" && sectionRenders(s))
      .flatMap((s) => visibleItems(s.items))
      .filter(({ item }) => item.title && item.body)
      .map(({ item }) => ({ "@type": "Question", name: plain(item.title), acceptedAnswer: { "@type": "Answer", text: plain(item.body) } }));
    if (qa.length) out.push({ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: qa });
  }

  // GT-008 (main session): the search-plan pages ("copy":"new") are articles: headline = the H1, author and publisher = the Organization.
  // Dates (main session 19:03): COPY_DATE is the day the words were written, not the build date, so a rebuild on another day does not
  // claim fresh content (GT-013). Bump it when the page's words change.
  if (page.copy === "new") {
    out.push({
      "@type": "Article",
      "@id": `${url}#article`,
      headline: h1Words(page),
      author: { "@id": `${home}#organization` },
      publisher: { "@id": `${home}#organization` },
      datePublished: COPY_DATE,
      dateModified: COPY_DATE,
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      inLanguage: "en-US",
    });
  }

  const crumbs = pageCrumbs(page);
  if (crumbs.length) {
    out.push({
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: new URL(c.path, site).href })),
    });
  }
  return out;
}

/** JSON for a <script type="application/ld+json">: "<" is escaped so the text can never close the tag. */
export function ldScript(graph: Json[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
