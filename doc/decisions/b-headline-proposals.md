# Version B (Lovable build): headline proposals and on-page SEO audit

Written 2026-11-25 by the search and AI-exposure builder. **Nothing in this file is applied.** The visible headlines and body copy of version B are the CEO's; the code was not changed. Titles and meta descriptions (not visible on the page) were written new and are in `lovable-app/src/lib/site-seo.ts`.

## What the data can and cannot say

- **Demand evidence = autocomplete only.** Source: `doc/decisions/search-data.md` and `.pewp/research/search-data.json` (Google and Bing autocomplete, US exit, 2026-11-23). It shows what people type, not how many. **Search volume: UNPROVEN for every phrase below.** Search Console, Keyword Planner, Bing Webmaster and Common Crawl were BLOCKED (`.pewp/research/report.md`, "What ran, and what is blocked").
- Score = arithmetic over how many sources and seed lists show the phrase and how high it sits (method in search-data.md). 41.9 means "seen once": thin.
- **Competitors recorded:** assistantly.com and akcallers.com (`.pewp/research/competitors.json`). Assistantly's home H1 there is "Hire proven global talent, matched to how you work" and its title "Assistantly · Hire proven global talent": no real estate or cold-calling term in either. No SERP rank or authority number exists (authority BLOCKED).
- **AI-answer evidence:** `.pewp/research/ai-citations.json` is BLOCKED (no Gemini key, no browser capture). The approved prompt map (`.pewp/approved/prompt-map.json`, 14 prompts) lists questions people ask; the ones used below are quoted with their ids.
- Home, pricing and AI-exposure questions that the map says to answer in the first screen: "How much does real estate cold calling cost?" (pm-df91ffeb, fix: state the flat per-caller price, claim C-15 APPROVED), "Does real estate cold calling work?" (pm-7a29e357, fix: say what a managed caller does; no result number until a claim is APPROVED), "Is cold calling worth it for real estate agents?" (pm-4caa39e7, target /).
- Rules for every proposal: no guarantee, no result number, no client name, price only as "from $1,299 per caller per month" (C-15 APPROVED). "Dedicated" and "full-time" are allowed (C-06 APPROVED); "experienced" is allowed without a number (C-21 APPROVED). C-07 ("all-inclusive", "no extra charges") is PROPOSED, so no proposal uses it.

## Title and description now in code (applied, not visible on the page)

| Path | Title (chars) | Main search term |
|---|---|---|
| / | Dedicated Real Estate Cold Callers From $1,299/Mo \| Omnikom (59) | cold callers for real estate (87) |
| /solutions | Real Estate Cold Calling, ISA & Marketing Services \| Omnikom (60) | cold calling services real estate (86.7) |
| /how-it-works | How Managed Real Estate Production Teams Work \| Omnikom (55) | none strong; "outsourced real estate cold calling process" 41.9 |
| /pricing | Real Estate Cold Calling Pricing: $1,299/Caller \| Omnikom (57) | real estate cold calling cost per call (44.5) |
| /about | About Our Managed Real Estate Production Teams \| Omnikom (56) | brand ("omnikom cold calling service" 41.9) |
| /faq | Real Estate Cold Calling & ISA Support FAQ \| Omnikom (52) | many questions, no single phrase; "real estate isa meaning" (70.2) |
| /get-started | Hire a Real Estate Cold Caller or Production Team \| Omnikom (59) | hire cold callers for real estate (69.7) |
| /privacy, /terms, /cookies | Privacy Policy, Terms of Use, Cookie Notice \| Omnikom | none by design |

The home title is the PEWP pick (v1 line 1056) with "|" for the long dash. The CEO titles listed in search-data.md belong to the 17-page relaunch plan (/cold-calling/, /real-estate-agents/ ...), which version B does not have, so B's other titles are new text, written to the same rules (title at most 60, description at most 155, term first, brand last).

## Per page: current headline, terms to win, proposal

### Home (/)
- **Current H1:** "Your Real Estate Production Team. Fully Managed." Key H2s: "Your Team Should Be Closing Deals. Not Managing Every Task Around Them." / "The People Behind Your Next Deal." / "One Team Behind the Work That Drives Your Business." / "Need Callers First? Start There." / "Built Around the Way You Already Work."
- **Terms:** cold callers for real estate (87), cold calling services real estate (86.7), real estate cold caller (85.5), hire cold callers for real estate (69.7). Volume UNPROVEN. Prompts pm-4caa39e7, pm-098bf5f6 target this page.
- **Gap:** neither the H1 nor any H2 contains "cold call"; the first screen does not say the offer or the price (the price is only in the "Need Callers First?" block lower down).
- **Proposed H1:** "Dedicated Real Estate Cold Callers. A Production Team, Fully Managed." Alternative that keeps the CEO's H1 and puts the term in the line under it: "Dedicated cold callers from $1,299 a month, or a full Production Team. Fully managed."

### Solutions (/solutions)
- **Current H1:** "The People Behind Your Next Deal." H2s: "Find the Sellers Your Team Hasn't Reached Yet." / "Good Leads Deserve Better Follow-Up." / "Show Up Consistently. Stay Focused on Selling." / "From Contract to Close, Keep Everything Moving."
- **Terms:** cold calling services real estate (86.7), real estate cold calling service (76.2), real estate isa meaning (70.2), isa in real estate (54.3), real estate cold calling virtual assistant (74.1; people comparing a VA with a managed service). Volume UNPROVEN.
- **Gap:** H1 is a brand line; the page's four services are in the H2s only as slogans. The service names (eyebrows) carry the terms but are not headings.
- **Proposed H1:** "Real Estate Cold Calling, ISA Follow-Up, Marketing and Transaction Support." Keep "The People Behind Your Next Deal." as the first line under it. Proposed first H2: "Real Estate Cold Calling: Find the Sellers Your Team Hasn't Reached Yet."

### How it works (/how-it-works)
- **Current H1:** "Built Around the Way You Already Work." H2s: "From First Conversation to Ongoing Support." and the five step titles; "Your Clients. Your CRM. Your Decisions."
- **Terms:** no strong phrase. "outsourced real estate cold calling process" scored 41.9 (one list). Treat as support content for the pages above. Volume UNPROVEN.
- **Proposed H1:** "How Managed Real Estate Production Teams Work, Step by Step." (the CEO's line becomes the sub-line).

### Pricing (/pricing)
- **Current H1:** "Simple Ways to Work With Omnikom." H2s: "From $1,299 / month for one dedicated caller" / "Built for your operation. Priced for your scope." / "Know What the Scope Covers."
- **Terms:** real estate cold calling cost per call (44.5, two lists), real estate cold caller costs (41.9), real estate cold calling costs (41.9), cold callers for real estate quotes (41.9). Question pm-df91ffeb "How much does real estate cold calling cost?" (autocomplete, Google US). Volume UNPROVEN, all thin.
- **Gap:** the H1 has no price or "cold calling"; the price is in the first H2, which is good for the question above.
- **Proposed H1:** "Real Estate Cold Calling Pricing: From $1,299 a Month per Caller." Keep "Simple Ways to Work With Omnikom." as the sub-line.

### About (/about)
- **Current H1:** "Built for the Work That Keeps Real Estate Moving." H2: "Less Operational Drag. More Room to Produce."
- **Terms:** brand only ("omnikom cold calling service" 41.9, one list). No service phrase by design (search-data.md). Volume UNPROVEN.
- **Proposed H1:** keep. Proposed eyebrow (small label above it): "About Omnikom: managed real estate production teams" so the entity and the category sit in the first words.

### FAQ (/faq)
- **Current:** there is no H1 on this page. The first heading is an H2, "Questions? Answered." Group headings follow ("About Omnikom" and the other group titles).
- **Terms:** question phrases: "real estate isa meaning" (70.2), "isa in real estate" (54.3), "does real estate cold calling work" (pm-7a29e357). Volume UNPROVEN.
- **Proposed H1:** "Real Estate Cold Calling and Production Team Questions, Answered." (as the page's only H1; today's "Questions? Answered." can stay as the visual line).

### Get started (/get-started)
- **Current H1:** "Tell Us What Your Team Needs." H2s: "A Few Details to Start." / "Ask Omnikom Advisor."
- **Terms:** hire cold callers for real estate (69.7, 21 lists), real estate cold caller (85.5). Volume UNPROVEN.
- **Proposed H1:** "Hire a Real Estate Cold Caller or Build a Production Team." Keep "Tell us what your team needs." as the lead line.

### Privacy, Terms, Cookies
- H1s ("Privacy Policy", "Terms", "Cookie Notice") are fine: no target phrase by design. Proposed: rename H1 "Terms" to "Terms of Use" to match the title now in code.

## Audit of version B against the PEWP checklist (spec 8.0.0, search-engines and answer-engines groups plus the page-level rules found by search)

Read from source only (nothing built or fetched). "NOT CHECKABLE" = needs the running site or an outside tool.

| Rule | Result | Note |
|---|---|---|
| SE-001 robots.txt health | NOT CHECKABLE | file exists in public/ and is copied by the build (`.output/public/robots.txt` existed); HTTP status needs a deploy |
| SE-002 / IDX-004 robots allow engines, sitemap named | PASS (source) | Googlebot, Bingbot and the AI crawlers allowed, Sitemap line present; test src/test/seo-meta.test.ts |
| SE-004 sitemap lastmod with time and zone | FAIL | no lastmod in sitemap.xml; no honest per-page date exists to put there |
| SE-005 conditional requests (ETag/304) | NOT CHECKABLE | Cloudflare Pages normally sends ETag; unproven |
| SE-009 webmaster tools connected | FAIL | no Google or Bing verification tag; needs the owner's accounts |
| SE-102 site name | PASS | WebSite name "Omnikom" = og:site_name |
| SE-105 og:image also shown in main | PASS (home) | the home hero photo is the og:image and is an img in main. It is a design-sample placeholder: replace before go-live |
| SE-120/121/123/126 spam signals | PASS (source) | no affiliate links, no stuffing, no hidden links seen; browser check NOT DONE |
| SE-122 sneaky redirects, SE-124 interstitials | NOT CHECKABLE | |
| SE-201 no noarchive/nocache | PASS | no robots meta at all |
| SE-202 Bing minimum lengths | PASS | shortest title 22 chars, shortest description 86 (test) |
| URL-001 canonical form | PASS (source) | no trailing slash except "/", matches how Pages serves about.html at /about |
| URL-002 non-canonical variants reach canonical in one hop | NOT CHECKABLE | /about/ to /about by Pages, /index.html: needs a deploy |
| URL-005 tracking params keep a clean canonical | PASS (source) | canonical is fixed per path; /get-started?interest= variants canonical to /get-started |
| URL-009 same canonical in tag, og:url, WebPage.url | PASS | test asserts all three |
| MET-001 one title, length | PASS | all at most 60, unique (test) |
| MET-003 one main, one h1 | FAIL on /faq | /faq has no h1 (first heading is an h2). Other pages: one main (site-shell.tsx line 116), one h1 (legal pages via LegalPage). Fix is the proposal above; not applied (CEO headline) |
| MET-005 og tags equal title, description, canonical, type website, site_name | PASS | test |
| MET-008 leak scan (undefined, TODO, template markers) | PASS (source) | none in titles, descriptions, headings |
| MET-013 generic titles | PASS | |
| SCH-001 one ld+json with @graph, stable absolute @ids | PASS for graph and ids; PARTIAL for #primary | one @graph per page, ids {origin}/#organization, /#website, {canonical}#webpage, #breadcrumb; no #primary node |
| SCH-006 schema properties appear in visible text | PARTIAL | Organization email is visible in the footer; price and service names are visible on /pricing and /solutions. FAQ answers: see next row |
| FAQ answers visible | UNPROVEN, likely FAIL | /faq answers sit in Radix accordion panels, which are not in the server HTML while closed (not verified: no built page was read). If so the FAQPage text is not visible text and AI crawlers read only the questions. llms-full.txt carries the answers meanwhile. Fix to consider (not mine): forceMount on AccordionContent or use details/summary |
| SCH-008 BreadcrumbList mirrors a visible breadcrumb | FAIL | B shows no breadcrumb trail; the JSON-LD breadcrumb has nothing to mirror. Either add a visible breadcrumb (design change, owner) or drop the BreadcrumbList |
| PCF-003 FAQPage not used on programmatic pages | NOT APPLICABLE | /faq is a hand-written page, not a programmatic family. Note Google shows FAQ rich results for few sites; the markup is harmless and feeds AI answers |
| IDX-001 sitemap = indexable pages, canonical form | PASS (source) | 10 URLs = 10 routes (test); 404 and /__variants excluded |
| IDX-002 sitemap valid | PASS (source) | |
| IDX-006 404 carries noindex, no canonical | FAIL | the 404 page has no robots meta (root head has none) and no canonical (good). Needs a noindex on the 404 page: not added, because the not-found component has no head hook in this setup; Google ignores content of 404 responses anyway |
| IDX-010 llms.txt | PASS | public/llms.txt and llms-full.txt, links to omnikom.io |
| IDX-013 .md/.txt siblings of each page | FAIL | not provided (optional in practice; llms-full.txt covers the text) |
| I18-001 one locale, no hreflang | PASS | html lang="en-US", no hreflang |
| AEO-001 no snippet restrictions | PASS | |
| AEO-002 Organization on home with url = origin | PASS | on every page; no sameAs because the CEO docs name no profile |
| AEO-006 freshness agreement | NOT APPLICABLE | no visible dates, no dateModified, no lastmod |
| AEO-008 / SE-008 crawler reach at the edge (no 403/429/challenge for AI bots) | NOT CHECKABLE | Cloudflare bot settings can block them; check after go-live |
| AEO-009 main has at least 50 words | PASS (source) | |
| AEO-014 no hidden or AI-targeted text | NOT CHECKABLE | accordion content is collapsed, not deceptive; browser check NOT DONE |
| AEO-015 fragment deep links | PASS (source) | /solutions#cold-calling etc. have ids; scroll behavior NOT CHECKABLE |
| A11-023 title changes on client navigation | NOT CHECKABLE | TanStack head updates the title per route |
| TGT-003 / KW-002 term in title or h1 | PARTIAL | titles carry the terms; H1s mostly do not (see proposals) |
| CQ-007 spelling | NOT CHECKABLE | no Hunspell run |

## Things outside my files that matter for search

- **C-20 (NEEDS-PROOF):** /pricing shows "Up to 10,000 skip-traced records per caller monthly" and home inclusion line mentions prospecting data. The claims register has the 10,000 record number as PROPOSED (C-05) and NEEDS-PROOF (C-20). I left it out of llms.txt, llms-full.txt and every meta text.
- **Home "Trusted by" logos** (seven company names) need claims-register approval before omnikom.io (already in CLAUDE.md); no meta, schema or llms text mentions them.
- **og:image:** only the home page has one (hero photo, 2.7 MB PNG, 1672 x 940; a heavy file for a social card and a placeholder). Subpages use twitter:card "summary" with no image. A proper 1200 x 630 card is MISSING and not designed here.
