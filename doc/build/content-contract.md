# Content contract: site/src/content/pages/*.json

Owner of this contract: the main session. Both the content agent and the site builder follow it, and nobody changes it without the main session.

One file per page: `site/src/content/pages/<id>.json`. The id is the slug without slashes; the home page is `home`.

```jsonc
{
  "id": "home",
  "path": "/",                        // trailing slash always
  "title": "...", "description": "...", // from the docs, per doc/decisions/doc-conflicts.md row 7
  "noindex": false,
  "sections": [ /* Section, ... */ ]  // exactly one section in the page has "h1": true; its heading is the page H1
}
```

Section:
```jsonc
{
  "kind": "hero-flow" | "page-hero" | "steps" | "cards" | "checklist" | "price" | "seat-selector" | "comparison" | "faq" | "cta-band" | "prose" | "form" | "audience-grid" | "gap",
  "id": "kebab-id",
  "h1": true,                          // optional
  "h1Text": "...",                     // optional, only with h1:true: when the search H1 differs from the big display line,
                                       // the <h1> holds h1Text (styled like an eyebrow) and "heading" renders as the display line (not a heading tag above h2)
  "eyebrow": "...", "heading": "...", "lede": "...", "body": ["paragraph", "..."],
  "items": [{ "title": "...", "body": "...", "href": "/x/", "claim": "C-07" }],
  "columns": ["..."], "rows": [["...", "..."]],   // comparison only
  "cta": { "label": "Build My Team", "href": "/contact/" }, "secondaryCta": { "label": "...", "href": "..." },
  "microcopy": "...",
  "claims": ["C-01"],                  // section-level: the whole section is hidden in production unless EVERY listed claim is APPROVED or REWORDED
  "src": "v2 L202-210",                // where the words come from: v1 or v2 plus line numbers or section numbers
  "gap": "what is missing and who must supply it"   // kind=gap only
}
```

Rules:
- Every visible string is verbatim from a PUBLIC COPY section of one of the two CEO docs (`doc/OMNIKOM_IO_Real_Estate_Cold_Calling_Website_Build_Brief.md` = v1, `doc/OMNIKOM_IO_Unified_Growth_Team_Website_Strategy_and_Full_Copy_v2.md` = v2). Only curly-vs-straight quote and whitespace differences are allowed. INTERNAL / DEVELOPER sections never appear.
- No invented text. Where a page needs words the docs do not have, use kind `gap`. A gap renders nothing in production and shows a visible note in preview.
- An item's `claim` hides only that item; a section's `claims` hides the whole section. Hidden means absent from the production HTML, not CSS-hidden.
- The claims register is `doc/claims-register.md`: a markdown table whose header row has columns named `ID` and `Status`. Status is one of PROPOSED | NEEDS-PROOF | APPROVED | REWORDED | DROPPED. For REWORDED, the approved wording goes in the Notes column as `REWORDED: "..."`. The site reads it at build time and finds the columns by header name.
- Preview builds (`PUBLIC_SHOW_PROPOSED=1`) show non-approved claims and gaps with a visible dashed "Proposed claim" / "Missing copy" marker so the owner can review them. Production builds (the default) drop them.
- Pages (17): / · /cold-calling/ · /real-estate-agents/ · /brokerages-teams/ · /wholesalers/ · /real-estate-investors/ · /pricing/ · /how-it-works/ · /case-studies/ (noindex until real proof) · /contact/ · /thank-you/ (noindex) · /about/ · /faq/ · /privacy/ · /terms/ · /cookies/ · /compliance/.
- Search ruling (main session 16:10, from data: v2 L371 is the /cold-calling/ SEO title; "real estate cold calling services" is a cluster query and appears as a related search in 4 of 8 captured SERPs): /cold-calling/ uses h1Text "Real Estate Cold Calling Services" (verbatim from v2 L371), and the CEO line "More Seller Conversations. Without Building a Call Center." stays as the big display heading.
- Main-session rulings 17:22:
  - **h1Text** takes the eyebrow slot: when a section has h1Text, its eyebrow is not rendered.
  - **Tag a claim on the text that actually renders.** hero-flow renders item titles only, so a hero-flow item carries a claim only if its title makes it.
  - **Orphaned sections are omitted.** A section left with no lede, no body and no visible item after claim gating renders nothing in production, never an orphan heading plus button.
  - **Every primary CTA to /contact/ reads "Build My Team"** (owner ruling 15:44, applied sitewide; "Hire Your Caller" is retired, logged in doc-conflicts row 5).
  - **Page-level "copy": "new"** marks a page whose words are not in the CEO docs: the search-plan pages of the owner's 16:12 SEO mandate (/vs/…, /situations/…).
    - verbatim-check reports their strings as NEW COPY instead of failing. Claim, structure and number checks still apply.
    - Preview shows a "New copy: owner review" marker.
    - They ship in the review deploy. The owner reviews them before the domain goes on.
- Owner rulings (2026-11-23 15:44): the CTA is "Build My Team" (header and hero), the secondary CTA is "See How It Works", and the home H1 and eyebrow use the v2 wording. The lead form lives at /contact/ (doc-conflicts row 2). Navigation: Cold Calling, How It Works, Pricing, Results (= /case-studies/), About, plus the Build My Team button. Contact and FAQ go in the footer.


## Contract updates, main session 2026-11-23 19:20
- **descriptionClaims** (page, optional): the claim ids the doc meta description carries. When any of them is not APPROVED/REWORDED,
  the production build holds the doc description back (preview keeps it). Tagged now: / (C-15, C-07, C-23), /cold-calling/ (C-06,
  C-15, C-07, C-23), /about/ (C-07, C-23), /how-it-works/ (C-10, C-23, C-24), /pricing/ (C-15).
- **descriptionFallback** (page, optional): a verbatim doc sentence that carries only APPROVED claims, used when descriptionClaims
  holds the doc description back. With none, the first rendering lede sentence of 160 characters or fewer stands in (seo.ts).
  Set now: / = "Hire a dedicated real estate cold caller for $1,299/month." (v1 L1063, first sentence; C-06/C-15);
  /cold-calling/ = "Dedicated, full-time real estate cold callers starting at $1,299 per month." (v1 L188; C-06/C-15).
- **stepsHeading** (section, optional, home hero-flow): the h2 above the steps diagram. Home: "Your Team Starts With Three Simple
  Steps." (v2 L274), added by B2 for GT-005.
- Article JSON-LD on "copy":"new" pages: datePublished = dateModified = COPY_DATE in seo.ts ("2026-11-23", the day the words were
  written). Bump it when those pages' words change, never per build.
- Primary CTA: the hero button of every page reads "Build My Team" (wholesalers hero changed from "Start Prospecting" 18:47).
  Mid-page CTA bands keep the CEO's own labels.

## Contract updates, main session 2026-11-24 12:45 (tidy stage 5)
- Section key `"includes": true` (price sections only): the card also shows "Included with every caller" and its list, taken from the pricing
  page's `#price` section (its `body[0]` and `items`). Each line keeps its own claim gate, so production shows only approved lines. Used on
  home #pricing, contact #starting-price, cold-calling #start-with-one.
- Page key `"layout": "form"` (contact): the page's price, form, gap and prose sections render in one split block (price and prose left,
  form right; phones keep the page order). Alongside the existing `"layout": "document"` (legal pages).
- A price section with no eyebrow, heading or h1Text gets the class `price--bar` automatically (no JSON key).
