import { companyFaqGroups } from "@/lib/site-faqs";
import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";
import { INSIGHTS_DATE, insightSeo } from "@/lib/insights";
import { crumbParent, serviceSeo } from "@/lib/service-pages";
import { solutions } from "@/lib/site-services";
import neighborhood from "@/assets/omnikom-neighborhood.png.asset.json";
import lightLogo from "@/assets/omnikom-logo-light.png.asset.json";

/**
 * Search and AI-crawler metadata for every page (one source for title, description, canonical, social tags, JSON-LD).
 * URL convention: no trailing slash. Cloudflare Pages serves the prerendered about.html at /about, so /about is the
 * canonical form; only the home page is "/". Keep src/test/seo-meta.test.ts and public/sitemap.xml in step with this list.
 */
export const SITE_URL = "https://omnikom.io";
export const CONTACT_EMAIL = "hello@omnikom.io";
/** The founder's Person description (M337, md 1093 since M388): the paragraph of the published copy that introduces him, word for word. */
export const FOUNDER_BIO =
  "Ahmed (Dave) Hany Abdelrahman is an entrepreneur whose career spans international sales, technology and company building. As founder of Omnikom, he brings those disciplines together to help producing real estate teams, brokerages and investors operate with greater focus and consistency.";
const BRAND = "Omnikom";

export interface PageSeo {
  path: string;
  title: string;
  description: string;
  /** Breadcrumb label; the home page has none. */
  crumb?: string;
  /** Kept out of search: robots noindex, and left out of sitemap.xml and llms.txt. */
  noindex?: boolean;
}

/** Titles <= 60 characters, descriptions <= 155, main search term first, brand last. Evidence: doc/decisions/b-headline-proposals.md. */
export const PAGES: Record<string, PageSeo> = {
  "/": {
    path: "/",
    title: "Managed Real Estate Production Teams & Cold Calling | Omnikom",
    description:
      "Dedicated real estate cold callers, ISAs, marketing specialists and transaction support\u2014managed around your team and connected to your existing CRM.",
  },
  "/solutions": {
    path: "/solutions",
    title: "Real Estate Cold Calling, ISA, Marketing & Transaction Support | Omnikom",
    description:
      "Explore Omnikom's four connected real estate solutions. Dedicated seller prospecting, ISA follow-up, marketing execution and transaction coordination.",
    crumb: "Solutions",
  },
  ...Object.fromEntries(
    Object.entries({ ...serviceSeo, ...insightSeo }).map(([path, seo]) => [path, { path, ...seo }]),
  ),
  "/how-it-works": {
    path: "/how-it-works",
    title: "How Omnikom's Managed Real Estate Teams Work",
    description:
      "From discovery and team design to onboarding, CRM handoffs, quality assurance and reporting, see how Omnikom supports your real estate operation.",
    crumb: "How It Works",
  },
  "/pricing": {
    path: "/pricing",
    title: "Real Estate Cold Calling Pricing & Managed Team Quotes | Omnikom",
    description:
      "Dedicated real estate cold calling starts from $1,299/month. Get tailored proposals for ISA follow-up, marketing, transaction support and Production Teams.",
    crumb: "Pricing",
  },
  "/about": {
    path: "/about",
    title: "About Omnikom | Managed Real Estate Production Support",
    description:
      "Discover why Omnikom brings together experienced people, operational management and connected workflows for producing real estate teams and companies.",
    crumb: "About",
  },
  "/founder": {
    path: "/founder",
    title: "Ahmed (Dave) Hany Abdelrahman | Founder of Omnikom",
    description:
      "Meet Ahmed (Dave) Hany Abdelrahman, founder of Omnikom. Building connected real estate operations through sales leadership, technology and disciplined execution.",
    crumb: "Meet our founder",
  },
  "/faq": {
    path: "/faq",
    title: "Omnikom FAQ | Cold Calling, ISA, Marketing & Transactions",
    description:
      "Answers about Omnikom's managed real estate cold calling, ISA follow-up, marketing support, transaction coordination, pricing, CRM and onboarding.",
    crumb: "FAQ",
  },
  "/get-started": {
    path: "/get-started",
    title: "Build Your Real Estate Production Team | Omnikom",
    description:
      "Tell Omnikom what your real estate business needs. Request dedicated cold callers, ISA follow-up, marketing or transaction support.",
    crumb: "Get Started",
  },
  "/privacy": {
    path: "/privacy",
    title: "Privacy Policy | Omnikom",
    description:
      "How Omnikom collects, uses and protects information from visitors and people who contact us, and the choices you have.",
    crumb: "Privacy Policy",
  },
  "/terms": {
    path: "/terms",
    title: "Terms of Use | Omnikom",
    description:
      "The terms that cover your use of omnikom.io, the Get Started form and Omnikom Advisor.",
    crumb: "Terms",
  },
  "/cookies": {
    path: "/cookies",
    title: "Cookie Notice | Omnikom",
    description:
      "What Omnikom's website keeps in your browser, which outside services it loads, and the choices you have.",
    crumb: "Cookie Notice",
  },
};

export function canonicalUrl(path: string): string {
  return path === "/" ? SITE_URL + "/" : SITE_URL + path;
}

const ORG_ID = SITE_URL + "/#organization";
const SITE_ID = SITE_URL + "/#website";

type Node = Record<string, unknown>;

function organization(): Node {
  // No sameAs: the CEO docs state no social or directory profile, so none is claimed.
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: BRAND,
    url: SITE_URL + "/",
    logo: SITE_URL + lightLogo.url,
    email: CONTACT_EMAIL,
    areaServed: { "@type": "Country", name: "United States" },
    description:
      "Omnikom provides fully managed real estate production support: cold calling, ISA follow-up, marketing, and transaction coordination.",
  };
}

function website(): Node {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    url: SITE_URL + "/",
    name: BRAND,
    inLanguage: "en-US",
    publisher: { "@id": ORG_ID },
  };
}

function serviceNodes(): Node[] {
  return solutions.map((s) => ({
    "@type": "Service",
    "@id": SITE_URL + "/solutions#" + s.id,
    name: s.name,
    description: s.summary,
    url: SITE_URL + "/solutions#" + s.id,
    serviceType: s.name,
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "Country", name: "United States" },
  }));
}

function faqNode(): Node {
  return {
    "@type": "FAQPage",
    "@id": SITE_URL + "/faq#faqpage",
    url: SITE_URL + "/faq",
    mainEntity: companyFaqGroups.flatMap((g) =>
      g.items.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    ),
  };
}

/** The $1,299 price (claims register C-15, APPROVED) as shown on /pricing: "From $1,299 / month for one dedicated caller". */
function pricingNode(): Node {
  return {
    "@type": "Service",
    "@id": SITE_URL + "/pricing#dedicated-cold-calling",
    name: "Dedicated Cold Calling",
    serviceType: "Real estate cold calling",
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "Country", name: "United States" },
    offers: {
      "@type": "Offer",
      url: SITE_URL + "/pricing",
      priceCurrency: "USD",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        priceCurrency: "USD",
        price: CALLER_MONTHLY_PRICE_USD,
        unitText: "month per dedicated caller",
        referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitText: "dedicated caller" },
        billingDuration: "P1M",
      },
      description:
        "From " +
        CALLER_MONTHLY_PRICE_USD.toLocaleString("en-US") +
        " USD per month for one dedicated caller.",
    },
  };
}

const FOUNDER_ID = SITE_URL + "/founder#person";

/** The founder's Person node: name, title, employer, the paragraph that introduces him and the portrait. No sameAs: no
 *  profile link is approved. */
function founderNode(): Node {
  return {
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: "Ahmed (Dave) Hany Abdelrahman",
    jobTitle: "Founder & CEO",
    worksFor: { "@type": "Organization", "@id": ORG_ID, name: BRAND, url: SITE_URL },
    description: FOUNDER_BIO,
    image: SITE_URL + "/img/dave-portrait-854.jpg",
    url: canonicalUrl("/founder"),
  };
}

function webPage(page: PageSeo): Node {
  const url = canonicalUrl(page.path);
  return {
    "@type": "WebPage",
    "@id": url + "#webpage",
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en-US",
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
    ...(page.path === "/" ? {} : { breadcrumb: { "@id": url + "#breadcrumb" } }),
    ...(page.path === "/founder" ? { mainEntity: { "@id": FOUNDER_ID } } : {}),
  };
}

function breadcrumb(page: PageSeo): Node {
  const parent = crumbParent(page.path);
  return {
    "@type": "BreadcrumbList",
    "@id": canonicalUrl(page.path) + "#breadcrumb",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
      ...(parent?.to
        ? [{ "@type": "ListItem", position: 2, name: parent.label, item: canonicalUrl(parent.to) }]
        : []),
      {
        "@type": "ListItem",
        position: parent?.to ? 3 : 2,
        name: page.crumb ?? page.title,
        item: canonicalUrl(page.path),
      },
    ],
  };
}

// One Article per insights guide (brief I): Omnikom as author and publisher.
function articleNode(page: PageSeo): Node {
  const url = canonicalUrl(page.path);
  const org = { "@type": "Organization", "@id": ORG_ID, name: BRAND };
  return {
    "@type": "Article",
    "@id": url + "#article",
    headline: page.crumb,
    description: page.description,
    url,
    mainEntityOfPage: { "@id": url },
    author: org,
    publisher: org,
    datePublished: INSIGHTS_DATE,
    dateModified: INSIGHTS_DATE,
    inLanguage: "en-US",
  };
}

/** The JSON-LD @graph of one page. */
// One Service per service page (handoff 26.2), named like the matching Solutions card; no Offer.
function servicePageNode(page: PageSeo): Node[] {
  const s = solutions.find((x) => x.page === page.path);
  if (!s) return [];
  const url = canonicalUrl(page.path);
  return [
    {
      "@type": "Service",
      "@id": url + "#service",
      name: s.name,
      description: page.description,
      url,
      serviceType: s.name,
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "Country", name: "United States" },
    },
  ];
}

export function pageGraph(path: string): Node[] {
  const page = PAGES[path];
  if (!page) throw new Error("no SEO entry for " + path);
  const nodes: Node[] = [organization(), website(), webPage(page)];
  if (path === "/solutions") nodes.push(...serviceNodes());
  if (path.startsWith("/solutions/")) nodes.push(...servicePageNode(page));
  if (path === "/faq") nodes.push(faqNode());
  if (path === "/pricing") nodes.push(pricingNode());
  if (path === "/founder") nodes.push(founderNode());
  if (path.startsWith("/insights/")) nodes.push(articleNode(page));
  if (path !== "/") nodes.push(breadcrumb(page));
  return nodes;
}

/** The JSON-LD document of one page. TanStack Router renders a "script:ld+json" meta entry as a script in the head and escapes it. */
export function jsonLd(path: string) {
  return { "@context": "https://schema.org", "@graph": pageGraph(path) };
}

/** The head() content of a page: title, description, canonical, Open Graph, Twitter card, JSON-LD. */
export function pageHead(path: string) {
  const page = PAGES[path];
  if (!page) throw new Error("no SEO entry for " + path);
  const url = canonicalUrl(path);
  // Only the home page has an image we can use (its hero photo, a design-sample placeholder: replace before go-live).
  const image = path === "/" ? SITE_URL + neighborhood.url : null;
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      ...(page.noindex ? [{ name: "robots", content: "noindex" }] : []),
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:site_name", content: BRAND },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      { name: "twitter:title", content: page.title },
      { name: "twitter:description", content: page.description },
      { "script:ld+json": jsonLd(path) },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
