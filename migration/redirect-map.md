# Redirect map: old omnikom.io to the new site

**STATUS: DRAFT. NOT SIGNED.** Written 2026-11-23 by wave A3. The owner signs by saying "go" in chat or by editing a decision below. Nothing here has been deployed, and nothing on Cloudflare was changed.

Source of the old list: `migration/live-2026-11-23/urls.txt` (60 paths, read by hand from the live site on 2026-11-23). The new site has 17 pages (`doc/build/content-contract.md`). The old site sold outbound calling to 13 industries; the new one sells calling to US real estate only, so most old pages have no new home.

## Summary

| Decision | Count | Meaning |
|---|---|---|
| Keep at the same path | 9 | The address stays, the page is rewritten. No rule needed. |
| 301 to a new page | 18 | One hop, permanent, to a page that covers the same topic. Written to `migration/_redirects.draft`. |
| 410 gone | 33 | The topic is gone and nothing on the new site matches. See the limit below. |
| **Total** | **60** | Every path in the live inventory has exactly one row. |

Plus 3 extra old addresses found in the old repo, listed after the main table (they are not in the 60).

Rules followed: no old page goes to `/`. No chain: every 301 target is a page on the new site, and none of the 301 targets is itself redirected. Each 301 goes to the closest page on the same topic; where no page is close the decision is 410, not a guess.

## Three things the owner must know

1. **`_redirects` on Cloudflare Pages cannot answer 410.** It can only redirect. The 33 gone pages are listed as comments in `_redirects.draft`. Until a small Pages Function answers 410 for them (a file under `functions/` in the build), they will answer 404. Both tell Google the page is gone; 410 is slightly faster. This needs the site builder wave to add the Function, or the owner to accept 404.
2. **Traffic and links are still UNKNOWN. The data was tried on 2026-11-23 and is BLOCKED; see "Data check" below.** Every decision here is by topic only. A page with real traffic or inbound links that this map sets to 410 should get a 301 or a new page instead. The moment a Search Console export exists, run `node .pewp/plan-scope/redirect-by-data.mjs . <export.json>` (it lists every 410 row that has clicks or impressions) and review the result.
3. **8 rows are UNSURE** (a guess at the closest page, or a page the owner may want to keep): `/realestaterell`, `/vs/in-house-isa-vs-outsourced`, `/vs/call-center-vs-virtual-assistant`, `/technology`, `/data-infrastructure`, `/platform`, `/revenue-lanes`, `/revenue-lanes/growth`.

Two more notes. The old address has no trailing slash (`/about`) and the new pages do (`/about/`). Cloudflare Pages normally sends `/about` to `/about/` by itself with one redirect (308). That is UNPROVEN until it is seen on a preview deploy; if not, add `/about  /about/  301` rules for the keep rows. And `/case-studies/` is set noindex until real proof exists, so that indexed URL leaves the index on purpose (doc-conflicts row 1).

## Data check (2026-11-23): what was tried to decide by traffic

| Source | State | What came back | What would unblock it |
|---|---|---|---|
| Search Console (GSC), 16 months | BLOCKED | The saved token (`~/.config/pewp/gsc-token.json`) expired 2026-10-26 and has no refresh key, so it cannot renew itself. The only credential on this laptop that could mint a new one belongs to another business (Matter of Place); it was not used for omnikom.io. | The owner adds our Google account (or a service account of his choice) as a user of the omnikom.io Search Console property, or exports Performance (Queries and Pages, 16 months) as CSV/JSON. `migrate.mjs` takes it with `--gsc-file rows.json`. |
| Common Crawl index | BLOCKED | `index.commoncrawl.org` answered HTTP 504 for two crawls in a row (8 tries in all, 2 runs). Two failures ends the attempt. | Retry later, or read the crawl files directly. |
| Wayback Machine (CDX list) | DONE, weak signal | 270 captures of omnikom.io. Only the home page `/` has page captures (7, from 2024-03-24 to 2025-01-26), plus WordPress/Elementor files from an earlier site. None of the other 59 inventory paths was ever captured. | Nothing needed: this is as much as the archive holds. |

What this means for the map: no old URL has a measured signal, so no row changes. The 33 gone rows and the 8 UNSURE rows stay "decided by topic, DATA-PENDING": they are the rows a Search Console export could change. The one signal that does exist is that the archive never saw any inner page, which is mild evidence that the inner pages were never widely linked or crawled; it is not proof of zero traffic.

Search demand check on the topics of the UNSURE rows (autocomplete from Google and Bing, 2026-11-23, US exit; see `doc/decisions/search-data.md`): "in house isa vs outsourced isa" and "virtual assistant vs call center" were typed as seeds; the engines only completed them with noise ("in sap", "in healthcare") or with other topics, so no demand shows for a `/vs/` page on those topics. This supports sending them to the nearest page (as the rows do) rather than building them again. "cold calling vs direct mail real estate" does complete (25 variants): it is a candidate for a NEW comparison page (a plan suggestion in `search-data.md`, not an old URL). The plan now also holds two new comparison pages (in-house ISA vs outsourced cold caller; virtual assistant vs managed cold caller). If the owner approves them, `/vs/in-house-isa-vs-outsourced` and `/vs/call-center-vs-virtual-assistant` should 301 to those pages instead of to `/brokerages-teams/` and `/cold-calling/` (closer topic, same kind of page). Not changed here: the pages are not approved.

## The map (one row per path in the live inventory)

| Old URL | Decision | Reason |
|---|---|---|
| `/` | keep at the same path (new `/`) | Home stays home. Same address, new copy. |
| `/about` | keep at the same path (new `/about/`) | Company page; the new site has /about/. Same topic (who Omnikom is), new words. |
| `/case-studies` | keep at the same path (new `/case-studies/`) | The slug is already indexed (doc-conflicts row 1). The new page is noindex until real proof exists (claims C-12, C-13), so this URL will drop out of the index on purpose; owner to confirm. |
| `/compliance` | keep at the same path (new `/compliance/`) | Same topic (calling compliance and data practices); kept per doc-conflicts row 10. Text written or reviewed by counsel before it ships. |
| `/contact` | keep at the same path (new `/contact/`) | The one lead-form URL (doc-conflicts row 2). Same address, new form. |
| `/cookies` | keep at the same path (new `/cookies/`) | Legal page, same topic. |
| `/how-it-works` | keep at the same path (new `/how-it-works/`) | Same topic (the process); the new site has /how-it-works/. |
| `/privacy` | keep at the same path (new `/privacy/`) | Legal page, same topic. |
| `/terms` | keep at the same path (new `/terms/`) | Legal page, same topic. |
| `/pricing-explained` | 301 to `/pricing/` | Owner instruction. Same topic: what the service costs. |
| `/consultation` | 301 to `/contact/` | Book a consultation is the same action as the new contact form. The form is the one lead URL. |
| `/why-omnikom` | 301 to `/about/` | Why choose Omnikom is the same question the new About page answers (v2 about section: "The Difference Is Accountability"). |
| `/industries/real-estate` | 301 to `/cold-calling/` | Owner instruction: the closest real-estate page. The old page sold off-market seller calling to investors, acquisition teams and broker teams; the flagship service page covers that and links to the audience pages. |
| `/realestaterell` | 301 to `/real-estate-investors/` | UNSURE: Owner instruction: the closest real-estate page. The old page sold custom skip-traced property lists at $0.06 a record through a partner. The new site sells no lists, so no page matches. Investors are the likely list buyers. Alternatives: /cold-calling/ or /wholesalers/. |
| `/vs/in-house-isa-vs-outsourced` | 301 to `/brokerages-teams/` | UNSURE: Owner instruction: the closest real-estate page. The old page compared in-house, virtual and outsourced ISA staffing for real estate teams. The nearest new page is the one for teams and brokerages that would otherwise hire an ISA. Alternative: /real-estate-agents/. |
| `/alternatives/cold-calling-agencies` | 301 to `/cold-calling/` | Same search intent: someone weighing a cold calling agency. The flagship page is the answer to it. |
| `/alternatives/outbound-call-centers` | 301 to `/cold-calling/` | Same intent: an alternative to a call center. The new flagship H1 is "Without Building a Call Center". |
| `/alternatives/va-staffing-agencies` | 301 to `/cold-calling/` | Same intent: hiring a caller through a VA agency versus a managed caller. The old page names competitors by category; the new site must not name any (claim C-18). |
| `/vs/call-center-vs-virtual-assistant` | 301 to `/cold-calling/` | UNSURE: Comparison of a call center and a VA for outbound; the nearest page is the managed calling service. Weaker match than the alternatives pages. If the owner prefers, 410. |
| `/technology` | 301 to `/cold-calling/` | UNSURE: The old page described the dialer, enrichment and CRM stack. The new flagship page lists the dialer and prospect data under what each caller comes with. Weak match; alternative is /how-it-works/ or 410. |
| `/data-infrastructure` | 301 to `/cold-calling/` | UNSURE: The old page was about sourcing and enriching lists. The new site covers prospect data only as part of the caller seat. Weak match; alternative is 410. |
| `/outbound-operations` | 301 to `/how-it-works/` | How the calling operation runs (dialing, cadence, QA, coaching) is what the new How It Works page explains. |
| `/qualification-routing` | 301 to `/how-it-works/` | Qualifying and handing off opportunities is a step on the new How It Works page (Step 4). |
| `/reporting-optimization` | 301 to `/how-it-works/` | Reporting and improvement is Step 5 and the 30/60/90 rhythm on the new How It Works page. |
| `/platform` | 301 to `/how-it-works/` | UNSURE: The old page showed the client-facing layer (dispositions, recordings, reporting). The new site has no platform page; How It Works is the nearest. Recordings and dashboards are unapproved claims (C-11, C-12). |
| `/revenue-lanes` | 301 to `/how-it-works/` | UNSURE: The old hub listed seven ways to deploy. The new offer has one seat and one rate, so there is no match; How It Works is the nearest page about how an engagement runs. Alternative: 410. |
| `/revenue-lanes/growth` | 301 to `/pricing/` | UNSURE: "Scale without headcount" is the closest idea to the new "add callers as you grow" on the pricing page. Weak match; alternative is 410. |
| `/ai-automation` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | AI calling is not part of the new offer. Real estate only, and v2 lists no AI product. |
| `/alternatives/ai-answering-services` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | About inbound AI answering. The new site sells outbound calling to property owners; no matching page. |
| `/industries` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | A hub for 13 verticals. The new site serves real estate only, so the hub has no equivalent. |
| `/industries/automotive` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Car dealership calling. Off-topic for a real estate only site. |
| `/industries/b2b` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | B2B software outbound. Off-topic. |
| `/industries/commercial-services` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Commercial services outbound. Off-topic. |
| `/industries/dental` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Dental patient calling. Off-topic. |
| `/industries/education` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Education admissions calling. Off-topic. |
| `/industries/financial-services` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Financial advisor calling. Off-topic. |
| `/industries/hvac` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | HVAC calling. Off-topic. |
| `/industries/legal` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Law firm intake calling. Off-topic. |
| `/industries/med-spa` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Med spa calling. Off-topic. |
| `/industries/roofing` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Roofing calling. Off-topic. |
| `/industries/solar` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Solar calling. Off-topic. |
| `/industries/staffing` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Staffing agency calling. Off-topic. |
| `/partnerships` | 301 to `/about` (B, head order 2026-11-25 23:20; was 410 gone) | White label and referral program for agencies. The new site has no partner offer. If the owner keeps taking partners, send them to /contact/ instead. |
| `/reactivation/automotive-equity-mining` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Car dealer equity mining. Off-topic. |
| `/reactivation/dental-hygiene` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Dental hygiene recall. Off-topic. |
| `/reactivation/hvac-database` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | HVAC database revival. Off-topic. |
| `/reactivation/med-spa-leads` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Med spa follow-up. Off-topic. |
| `/reactivation/solar-aged-leads` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Aged solar leads. Off-topic. |
| `/revenue-infrastructure` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | A definition page for the old "revenue infrastructure" positioning. The new site speaks about a managed real estate calling team; the term is gone. Owner may want to keep it if the page ranks (needs Search Console). |
| `/revenue-lanes/enterprise` | 301 to `/how-it-works` (B, head order 2026-11-25 23:20; was 410 gone) | Enterprise lane. The new offer has one seat and one rate. |
| `/revenue-lanes/expansion` | 301 to `/how-it-works` (B, head order 2026-11-25 23:20; was 410 gone) | Expansion lane. No equivalent. |
| `/revenue-lanes/multi-market` | 301 to `/how-it-works` (B, head order 2026-11-25 23:20; was 410 gone) | Multi-market lane for franchises and dealer groups. Off-topic. |
| `/revenue-lanes/reactivation` | 301 to `/how-it-works` (B, head order 2026-11-25 23:20; was 410 gone) | Reactivation lane for old customer lists. No equivalent. |
| `/revenue-lanes/validation` | 301 to `/how-it-works` (B, head order 2026-11-25 23:20; was 410 gone) | Validation lane. No equivalent. |
| `/revenue-lanes/white-label` | 301 to `/how-it-works` (B, head order 2026-11-25 23:20; was 410 gone) | White label lane for agencies. No equivalent. |
| `/speed-to-lead` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Evidence on response speed by industry (inbound). Off-topic. |
| `/vs/ai-answering-service-vs-outbound-engine` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Compares AI answering (inbound). Off-topic. |
| `/vs/in-house-bdc-vs-outsourced-bdc` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Car dealership BDC math. Off-topic. |
| `/vs/lead-gen-agency-vs-owned-outbound` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | Generic lead agency comparison for the old "owned infrastructure" pitch. No equivalent. |
| `/vs/outsourced-sdr-vs-in-house` | 301 to `/solutions` (B, head order 2026-11-25 23:20; was 410 gone) | B2B sales development comparison. Off-topic for real estate sellers. |

## Extra old addresses (not in the 60-path inventory)

| Old URL | Decision | Reason |
|---|---|---|
| `/industries/insurance` | 410 gone | The old site 301s this to /industries/financial-services, a page that goes 410 under this map. Following that chain would end at a dead page, so it is gone as well. Nothing is written to _redirects. |
| `/riserealestatesolutions` | 301 to `/real-estate-investors/` | UNSURE: The old site 301s this to /realestaterell. Collapsed to one hop: it goes straight to the same target as /realestaterell. |
| `/alternatives/shared-lead-marketplaces` | 410 gone | The page exists in the old source repo but is not in the live inventory (urls.txt, 60 paths). Whether it is live is unconfirmed. About lead marketplaces for contractors: off-topic. |

## Go-live: what is BLOCKED and the exact command

PEWP `migrate.mjs` stages `inventory` and `map` were NOT run. They need an old-site snapshot from `live-target.mjs` (a polite crawl of the live site, an external call the owner deferred to go-live), `--fetch-sitemap`, a Search Console export, and a built new site folder with its `_redirects`. None of those exist yet (`site/dist` is not built; `migration/live-2026-11-23` is a hand capture, not a PEWP snapshot). BLOCKED: no local-only path exists. To unblock, in PowerShell with the owner's go:

```
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\live-target.mjs" https://omnikom.io --cwd "E:\omnikom.io new website"
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\migrate.mjs" https://omnikom.io "E:\omnikom.io new website\site\dist" --stage inventory --fetch-sitemap --gsc-file <search-console-export.json> --links-csv <links-export.csv> --cwd "E:\omnikom.io new website"
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\migrate.mjs" https://omnikom.io "E:\omnikom.io new website\site\dist" --stage map --overrides <this map as from,to CSV> --cwd "E:\omnikom.io new website"
```

Then reconcile the PEWP result against this file: every old path with clicks or links must be a 301 or a keep here. The `site/dist` path is a guess at the build folder; use the real one.

Signed by: ______________________  Date: ____________


## Version B go-live (2026-11-25)

The live site is version B (the Lovable build), which has 10 pages: / /solutions /how-it-works /pricing /about /faq /get-started /privacy
/terms /cookies. The rules are in the worktree file `lovable-app/deploy/_redirects` (44 rules), and every one of the 60 URLs the old omnikom.io
answered on 2026-11-25 has a decision there:
- **6 keep the same path:** / /about /how-it-works /privacy /terms /cookies.
- **21 get a 301 to the closest B page.** The B-specific decisions are /contact and /consultation to /get-started, /case-studies to /about
  (B has no case studies, and claims C-12/C-13 have no assets), and /compliance to /privacy (the B page that covers call, text and email consent).
- **33 are not redirected:** the industry, reactivation, revenue-lane and AI pages, for businesses B does not serve. They answer B's
  "Page not found" page with status 404. This map marks them 410; a Pages Function can answer 410 later. A real-estate redirect would be a soft 404.

## Head order 2026-11-25 23:20: the 33 "gone" pages now 301 in version B

Search Console (16 months) still shows 48 old URLs (both slash forms) that answered 404 on live B. The head ordered each one to a one-hop 301 to
the closest live page, never to `/`, never over a live page. This replaces the 410 / 404 choice above for version B (the soft-404 risk stays:
Google may treat a trade page sent to /solutions as a soft 404, which still keeps the visitor on the site instead of a dead end).

| Old path (both slash forms) | B page | Why this page |
|---|---|---|
| `/industries` and all 12 trade pages (automotive, b2b, commercial-services, dental, education, financial-services, hvac, legal, med-spa, roofing, solar, staffing) | `/solutions` | B has no trade pages; Solutions says what the service is |
| `/ai-automation`, `/alternatives/ai-answering-services` | `/solutions` | same as the other alternatives pages |
| `/vs/ai-answering-service-vs-outbound-engine`, `/vs/lead-gen-agency-vs-owned-outbound`, `/vs/outsourced-sdr-vs-in-house`, `/vs/in-house-bdc-vs-outsourced-bdc` | `/solutions` | same as the other `/vs/` pages |
| `/revenue-infrastructure`, `/speed-to-lead` | `/solutions` | the old positioning and the response-speed page: closest is what the service is |
| `/reactivation/*` (automotive-equity-mining, dental-hygiene, hvac-database, med-spa-leads, solar-aged-leads) | `/solutions` | closest solution |
| `/revenue-lanes/*` (enterprise, expansion, multi-market, reactivation, validation, white-label) | `/how-it-works` | as their hub `/revenue-lanes` already does |
| `/partnerships` | `/about` | head's pick; B has no partner page |

Gates: `lovable-app/src/test/old-urls.test.ts` (103 Search Console URLs in `deploy/old-urls-gsc.txt` + the 60 old-sitemap addresses in
`deploy/old-urls-sitemap.txt`; red before the rules "63 failed", green after "122 passed"), and against a deployed site
`node deploy/check-old-urls.mjs [base]` (live before: 48 of 103 and 33 of 60 fail; preview old-urls: 0 and 0).
Not in either list and still 404 on B: `/industries/insurance`, `/alternatives/shared-lead-marketplaces` (no search history found).
