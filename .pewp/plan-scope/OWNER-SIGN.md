# Owner sign-off: the search plan (read this first, 5 minutes)

Written 2026-11-23 by wave A3 while you slept. **Nothing is signed.** Only you sign. Nothing was deployed, committed or pushed.

## What the plan is, in plain words

- The research tool (PEWP) made a 13-page plan from what people type into Bing. 11 of those 13 were "how to cold call" guides and job-seeker pages. Your own decision (doc-conflicts row 8) says not to chase those. So that plan was wrong for you.
- PEWP has no switch for "use my page list instead". So I used what it does have: a research file (`.pewp/targets.json`) that names the searches worth a page. I cut it to **one search** that a buyer of the service types: "cold callers for real estate". It gets the page **/cold-calling/** (the flagship page). The old 13-page plan is kept in `.pewp/plan-scope/plan.machine-13-pages/` and the old research in `.pewp/plan-scope/targets.machine.json`.
- The plan now has **6 planned pages**: `/`, `/cold-calling/` and **4 new pages that are not in your 17-page list** (see decision 5). Titles and descriptions come verbatim from the two CEO docs, picked by data (`doc/decisions/search-data.md`).
- Your other 15 pages of the 17-page list are recorded, not invented: 13 sit in `plan/existing-pages.json` (PEWP's own list for pages that are not search targets), and 2 (`/case-studies/`, `/thank-you/`) are noindex and stay out of the search sitemap on purpose. The picture `plan/page-plan.png` shows all 17.
- One script rebuilds all of it: `node ".pewp/plan-scope/apply-owner-scope.mjs" ".pewp" "<skill>/scripts/plan-site.mjs"`. It is mine, not a PEWP feature, and it signs nothing.

## Decide these things first (each takes one line)

1. **The /cold-calling/ headline: RESOLVED by the main session.** The headline is "Real Estate Cold Calling Services" (it carries the search words, so the plan check passes). The CEO line "More Seller Conversations. Without Building a Call Center." can still sit as the sub-headline. Nothing for you to decide unless you want a different headline.
2. **Price in titles and descriptions: RESOLVED.** Claim C-15 ($1,299) is APPROVED in the claims register, so the price may sit in titles and descriptions. The home title now carries it.
3. **One search for /cold-calling/, pinned by hand.** The research called "cold callers for real estate" informational and would put it at /guides/. I set it to commercial and pinned it to /cold-calling/ because the Bing results for the buyer phrase are service pages (doc-conflicts row 3). The other 11 searches are dropped for launch. Signing the targets signs that choice.
4. **Redirect map.** `migration/redirect-map.md` (DRAFT): 9 keep, 18 move (301), 33 gone (410). 8 rows are marked UNSURE. Read that file, change what you disagree with, say "go".
5. **Four new pages the data suggests (beyond your 17).** They answer questions people type when they do not yet know what to buy. Pages: `/vs/in-house-isa-vs-outsourced-cold-caller-for-real-estate/`, `/vs/virtual-assistant-vs-managed-cold-caller-for-real-estate/`, `/vs/cold-calling-vs-direct-mail-for-real-estate-seller-leads/`, `/situations/wholesalers-who-need-more-motivated-seller-conversations/`. Plan briefs only; no copy written. Say yes or no to each before you sign the plan. A comparison page needs sourced facts, so it cannot be built from invention.
6. **No city or state pages.** The location test found no sign that people search for this service by place (rule and numbers in `search-data.md`). National reach comes from the service schema (area served: US) and the content. Say so if you want it tested again.

## How to sign (PowerShell, in this order)

```
# 1. targets (one search, pinned). Without --by it only shows what you would sign and does NOT sign.
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\approve.mjs" "E:\omnikom.io new website" targets
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\approve.mjs" "E:\omnikom.io new website" targets --by "<your name>"

# 2. the plan (6 pages + the lists). Same: first without --by, then with.
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\approve.mjs" "E:\omnikom.io new website" plan
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\approve.mjs" "E:\omnikom.io new website" plan --by "<your name>"

# 3. check the seal is intact
node "C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance\scripts\approve.mjs" "E:\omnikom.io new website" --check
```

Rules of the lock: if `targets.json` or anything in `plan/` changes after you sign, PEWP calls it STALE. Then re-run the script above and sign again. Do not edit `plan/` by hand.

## What was NOT run, and why (BLOCKED, waiting for you)

| Stage | Status | Needs | Unblock |
|---|---|---|---|
| Search data for the 17-page list | DONE for autocomplete (Google and Bing, US exit), Wayback; BLOCKED for Search Console, Common Crawl, Google Trends, forums, AI citations | owner access or an export, see `doc/decisions/search-data.md` | Add our Google account to the Search Console property, or export Performance as JSON |
| Search Console, Bing Webmaster, Keyword Planner CSV, AI citations | BLOCKED (since the first run) | owner accounts and exports | connect them; the plan then gets real volumes |
| Backlink gap / authority (`offsite.json`) | BLOCKED: no authority.json | Common Crawl link graph run | PEWP `authority` stage, external download |
| `migrate.mjs` inventory and map | BLOCKED-pending-owner | a live crawl of omnikom.io, `--fetch-sitemap`, Search Console export, a built `site/dist` | commands are at the bottom of `migration/redirect-map.md` |
| Handoff, builder, gate, measure | not started | signed targets and plan | sign first |

## What the evidence is worth

- The search numbers are Google and Bing US autocomplete suggestions (tier T1): they say people type the phrase, not how many. UNPROVEN as demand. Search Console, Common Crawl and Google Trends are BLOCKED (reasons and unblock steps in `search-data.md`).
- The 4 audience pages (agents, brokerages, wholesalers, investors) and the FAQ rest on the CEO docs only: NOT MEASURED in search.
- Word counts in the plan are 80% of the CEO copy as written (home 830, /cold-calling/ 370). That is not a competitor measure. The flagship page is only 467 words; it may be thin against the pages that rank.
- The outline for the two planned pages leaves out headings whose sections rest on PROPOSED claims (inclusions list, call samples, price), because they are hidden in a production build and the brief check would fail on them. When claims are approved, add them back in `owner-pages.json`.
