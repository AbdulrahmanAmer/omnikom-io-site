# Search data: what people type, and what we do about it

Written 2026-11-23 overnight by the search-data analyst session. Plain words for the owner. Nothing here was deployed, committed or pushed. Nothing is signed.

## The short version

1. **Google and Bing, from a US address, agree on the buyer phrase.** The words people type when they look for this service are "cold callers for real estate", "cold calling services real estate", "real estate cold caller" and "real estate cold calling service". These are the words for the home page and for `/cold-calling/`.
2. **Most people do not type the service name.** Most of what is typed is a problem ("real estate leads from cold calling"), a worry ("does real estate cold calling work") or a job search ("real estate cold calling jobs"). Job and how-to phrases are listed separately below and marked low fit.
3. **"In any US location" is not a place-by-place search.** The test found no sign that people type a city or state next to this service. So there are **no city pages and no state pages** in the plan. The whole country is covered by the service page, by the schema that says "area served: United States", and by the content itself.
4. **Four new pages are suggested** that are not in the 17-page list: three comparison pages and one wholesaler page. These are plan briefs only. No copy was written. You say yes or no.
5. **Real search volume is still unknown.** Search Console, Common Crawl and Google Trends were all blocked (reasons and unblock steps at the end). Autocomplete shows what people type. It does not show how many.

## What was searched

- **Engines:** Google and Bing autocomplete, English, USA. The computer is in Egypt, so every request went through the project's US tunnel (exit address in the United States). Requests were slow and polite, with a pause between calls. The two active stop files (intero.com, yelp.com) were not touched.
- **Size:** 540 questions to Google and 546 to Bing, 1,060 answer files used (26 files from badly worded early seeds were thrown out), 12,666 suggestions in all. They collapse to 3,007 distinct phrases.
- **Seed groups:** buyer words, agents, brokerages, wholesalers, investors, ISAs, outsourcing, pricing, plain questions, and all five awareness levels (L1 does not know the problem, L2 knows the problem, L3 knows solutions exist, L4 knows our kind of product, L5 knows the brand), plus place tests.
- **A rule that was bent, and why you should know:** PEWP's research stage says its scripts never call autocomplete themselves. I wrote `.pewp/plan-scope/collect-autocomplete.mjs` and called it directly. That fits your research go-ahead (you said to gather the data), but it is outside what the stage document describes.
- **Where the files are:** `.pewp/captures/autocomplete/*--http.google.json` and `*--http.bing.json`. The scored list is `.pewp/research/search-data.json`. The scorer is `.pewp/plan-scope/search-score.mjs`.

### How the score works (it is only arithmetic)

Score = 100 x (0.375 x how many sources show it, out of 3, + 0.375 x how many different seed lists produced it + 0.25 x how high it sits in the list). Search Console clicks would carry weight too, but that source is blocked, so its weight is 0. A score of 41.9 means "seen once, near the top of one list": **thin evidence**. Many audience, pricing and product phrases sit at exactly 41.9 for that reason.

## The best phrases for the service itself

| Phrase | Score | Seen in |
|---|---|---|
| cold callers for real estate | 87 | 333 lists |
| cold calling services real estate | 86.7 | 320 lists |
| real estate cold caller | 85.5 | 264 lists |
| real estate cold calling service | 76.2 | 61 lists |
| real estate cold calling virtual assistant | 74.1 | 43 lists |
| realtor cold calling service | 73.8 | 302 lists |
| real estate leads from cold calling | 73.3 | 278 lists |
| real estate isa meaning | 70.2 | 23 lists |
| hire cold callers for real estate | 69.7 | 21 lists |
| realtor cold calling leads | 69.5 | 153 lists |
| real estate cold calling services | 65.2 | 10 lists |
| real estate lead generation for new agents | 62.4 | 6 lists |

Note on "lists": the big counts (333, 320, 302) are inflated because the place tests re-typed the same service phrase many times, so one phrase appears in hundreds of lists. Read them as "very often offered", not as a number of people. The thin 41.9 rows are the ones seen in a single list.

Counts: 3007 phrases, 630 marked low fit (506 are how-to or job phrases), 93 foreign noise ("mount isa" and similar, dropped), 505 are place phrases we typed ourselves (not counted as demand).

## The five awareness levels

Each level lists the phrases a person types at that stage. The scores are the same arithmetic as above.

### L1: does not know the problem

| Phrase | Score | Seen in |
|---|---|---|
| real estate leads from cold calling | 73.3 | 278 lists |
| realtor cold calling leads | 69.5 | 153 lists |
| real estate lead generation for new agents | 62.4 | 6 lists |
| cold calls for real estate agents | 58.7 | 27 lists |
| how to find motivated sellers for wholesaling | 57 | 2 lists |
| real estate leads management in cold calling | 53.9 | 93 lists |
| realtor cold call introduction | 51.6 | 244 lists |
| realtor cold call schedule | 51.6 | 241 lists |

### L2: knows the problem, not the fix

| Phrase | Score | Seen in |
|---|---|---|
| real estate cold calling virtual assistant | 74.1 | 43 lists |
| real estate isa meaning | 70.2 | 23 lists |
| virtual assistant cold calling real estate | 60.2 | 4 lists |
| virtual assistant for real estate agents | 58.8 | 3 lists |
| isa in real estate | 54.3 | 13 lists |
| real estate isa | 49.9 | 6 lists |
| real estate isa spector | 44.5 | 2 lists |
| house buying isa explained | 41.9 | 1 list |

### L3: knows solutions exist

| Phrase | Score | Seen in |
|---|---|---|
| cold callers for real estate | 87 | 333 lists |
| cold calling services real estate | 86.7 | 320 lists |
| real estate cold caller | 85.5 | 264 lists |
| real estate cold calling service | 76.2 | 61 lists |
| realtor cold calling service | 73.8 | 302 lists |
| hire cold callers for real estate | 69.7 | 21 lists |
| real estate cold calling services | 65.2 | 10 lists |
| real estate cold callers | 58.9 | 28 lists |

### L4: knows our kind of product (price, best, reviews)

| Phrase | Score | Seen in |
|---|---|---|
| best real estate cold calling services | 50.7 | 7 lists |
| realtor cold calling success rate | 47.6 | 34 lists |
| realtor cold calling best practices | 46.9 | 83 lists |
| best skip tracing service for real estate | 44.5 | 2 lists |
| real estate cold calling cost per call | 44.5 | 2 lists |
| real estate cold caller costs | 41.9 | 1 list |
| real estate cold calling costs | 41.9 | 1 list |
| cold callers for real estate quotes | 41.9 | 1 list |

### L5: knows the brand

| Phrase | Score | Seen in |
|---|---|---|
| omnikom iom | 41.9 | 1 list |
| omnikom cold calling service | 41.9 | 1 list |
| omnikom real estate for sale | 41.9 | 1 list |
| reva global reviews | 40.3 | 2 lists |
| reva global virtual assistant | 40.3 | 2 lists |
| reva global reddit | 38.2 | 2 lists |

Brand rows are mostly a competitor (Reva Global) and our own name. They show people type "omnikom" next to "cold calling service", which supports the About page and a brand title.

### Low fit: people who do their own cold calling (doc-conflicts row 8)

These are the biggest group. They are **not buyers of a managed service**, so they are kept out of the page plan. The top of the list:

| Phrase | Score |
|---|---|
| real estate cold calling jobs | 85 |
| how to cold call for real estate | 83.2 |
| real estate cold caller job description | 78.4 |
| what is cold calling in real estate | 76.9 |
| real estate cold calling scripts for sellers | 75.4 |
| commercial real estate cold calling | 75 |
| real estate cold calling jobs work from home | 74.2 |
| real estate cold calling tips | 73.1 |
| free real estate leads for cold calling | 72.7 |
| cold calling youtube real estate | 72.1 |

Counts by level (buyer fit / low fit): L1 654 / 312, L2 244 / 39, L3 1,070 / 174, L4 381 / 0, L5 28 / 12.

## Each page: phrase, title, description

Rule: titles are up to 60 characters and descriptions up to 160. Every title and description is **a verbatim line from one of the two CEO docs**. When both docs offer one, the pick follows this order: it fits the limit, the price is allowed (claim C-15 is APPROVED), it carries the phrase words, it is closest to the limit, then v2 before v1. Nothing was rewritten. A check script (`check-picks.mjs`) confirms each text sits at the stated line.

| Page | Target phrase (score) | Title (chars, doc, line) | Description (chars, doc, line) |
|---|---|---|---|
| `/` | cold callers for real estate (87) | Dedicated Real Estate Cold Callers From $1,299/Mo — Omnikom (59, v1 line 1056) | Hire a dedicated real estate cold caller for $1,299/month. Omnikom includes prospecting data, multiline dialer, QA, management, and organized seller lead handoff. (162, v1 line 1063) |
| `/cold-calling/` | cold calling services real estate (86.7) | Real Estate Cold Calling Services \| Dedicated Callers \| Omnikom (63, v2 line 371) | Hire full-time dedicated real estate cold callers with prospect data, multiline dialer, QA, management, and lead handoff included. $1,299 per caller/month. (155, v2 line 372) |
| `/real-estate-agents/` | realtor cold calling service (73.8) | Cold Calling for Realtors & Real Estate Agents \| Omnikom (56, v1 line 766) | Dedicated cold callers for real estate agents who want to reach property owners, identify potential sellers and spend more time listing and closing. (148, v2 line 682) |
| `/brokerages-teams/` | brokerage cold calling services (41.9) | Brokerage & Real Estate Team Cold Calling \| Omnikom (51, v2 line 712) | GAP |
| `/wholesalers/` | wholesaling cold calling services (41.9) | Dedicated Cold Callers for Real Estate Wholesalers \| Omnikom (60, v2 line 742) | GAP |
| `/real-estate-investors/` | cold callers for real estate investors (41.9) | Cold Calling for Real Estate Investors \| Omnikom (48, v2 line 772) | GAP |
| `/pricing/` | real estate cold calling cost per call (44.5) | Real Estate Cold Calling Pricing — $1,299/Caller \| Omnikom (58, v2 line 511) | One clear monthly price for dedicated, fully managed real estate cold callers. Explore what's included with each $1,299-per-month Omnikom calling seat. (151, v1 line 490) |
| `/how-it-works/` | outsourced real estate cold calling process (41.9) | How Omnikom Real Estate Cold Calling Works (42, v2 line 449) | See how Omnikom builds a dedicated real estate cold calling operation: market targeting, caller setup, compliant outreach, seller qualification, CRM handoff and QA. (164, v2 line 450) |
| `/case-studies/` | none | Real Estate Cold Calling Results & Call Samples — Omnikom (57, v1 line 1059) | Listen to approved Omnikom real estate caller samples, review how qualified seller opportunities are documented, and explore verified customer stories. (151, v2 line 630) |
| `/contact/` | hire cold callers for real estate (69.7) | Hire a Dedicated Real Estate Cold Caller — Omnikom (50, v1 line 1061) | Tell Omnikom your real estate market and how many dedicated cold callers you need. Get started with a fully managed outbound calling operation. (143, v1 line 702) |
| `/thank-you/` | none | GAP | GAP |
| `/about/` | none | About Omnikom \| Managed Real Estate Prospecting Teams (53, v2 line 804) | Learn why Omnikom makes real estate cold calling simpler: dedicated callers, prospecting data, quality assurance, and structured seller lead handoff under one managed service. (175, v1 line 655) |
| `/faq/` | none | GAP | GAP |
| `/privacy/` | none | GAP | GAP |
| `/terms/` | none | GAP | GAP |
| `/cookies/` | none | GAP | GAP |
| `/compliance/` | tcpa real estate cold calling rules (41.9) | GAP | GAP |

### Flags you should read

- `/`: META OVER 160: 162 chars (closest)
- `/cold-calling/`: TITLE OVER 60: 63 chars (no option fits; this is the closest); meta carries 80% of the phrase words
- `/real-estate-agents/`: title carries 75% of the phrase words; meta carries 50% of the phrase words
- `/brokerages-teams/`: THIN: the phrase appears in 1 autocomplete list(s) only; title carries 75% of the phrase words; GAP meta: neither CEO doc has a meta description for this page
- `/wholesalers/`: THIN: the phrase appears in 1 autocomplete list(s) only; title carries 75% of the phrase words; GAP meta: neither CEO doc has a meta description for this page
- `/real-estate-investors/`: THIN: the phrase appears in 1 autocomplete list(s) only; GAP meta: neither CEO doc has a meta description for this page
- `/pricing/`: THIN: the phrase appears in 2 autocomplete list(s) only; title carries 67% of the phrase words; meta carries 83% of the phrase words
- `/how-it-works/`: THIN: the phrase appears in 1 autocomplete list(s) only; title carries 67% of the phrase words; META OVER 160: 164 chars (closest); meta carries 67% of the phrase words
- `/case-studies/`: no phrase by design: noindex page: it is not meant to be found in search
- `/contact/`: meta carries 80% of the phrase words
- `/thank-you/`: no phrase by design: noindex page; GAP title: neither CEO doc has a title for this page; GAP meta: neither CEO doc has a meta description for this page
- `/about/`: no phrase by design: a company page: no service phrase; brand searches are the only match (see the brand rows in search-data.json); META OVER 160: 175 chars (closest)
- `/faq/`: no phrase by design: many questions, not one phrase: see the question list; GAP title: neither CEO doc has a title for this page; GAP meta: neither CEO doc has a meta description for this page
- `/privacy/`: no phrase by design: legal page: no target phrase; GAP title: neither CEO doc has a title for this page; GAP meta: neither CEO doc has a meta description for this page
- `/terms/`: no phrase by design: legal page: no target phrase; GAP title: neither CEO doc has a title for this page; GAP meta: neither CEO doc has a meta description for this page
- `/cookies/`: no phrase by design: legal page: no target phrase; GAP title: neither CEO doc has a title for this page; GAP meta: neither CEO doc has a meta description for this page
- `/compliance/`: THIN: the phrase appears in 1 autocomplete list(s) only; GAP title: neither CEO doc has a title for this page; GAP meta: neither CEO doc has a meta description for this page

### Two honest notes on these picks

- **The home page title differs from doc-conflicts row 7.** Row 7 says to use v2's home title. v2's home title is 66 characters, over the 60 limit. v1's table title "Dedicated Real Estate Cold Callers From $1,299/Mo — Omnikom" is 59 and carries the price, so the data pick is v1's. I did not edit `doc-conflicts.md`. The main session decides whether to log this as a new row.
- **Nothing fits for `/cold-calling/` title** (63 characters, 3 over; it is the only option) and the home description is 2 over (162). Either the CEO shortens them or you accept a slightly cut title in results. Not changed by me.
- **Six pages have no title or description in either doc:** `/thank-you/`, `/faq/`, `/privacy/`, `/terms/`, `/cookies/`, `/compliance/`. Three audience pages (`/brokerages-teams/`, `/wholesalers/`, `/real-estate-investors/`) have a title but no description. These need wording from the CEO or from you. I did not invent any.
- **`/cold-calling/` headline.** Following the main session's ruling the H1 is "Real Estate Cold Calling Services", set in `apply-owner-scope.mjs`.

## FAQ: what people ask against what the CEO answers

The v2 FAQ (section 14) has 26 questions. The data has 256 question phrases at buyer fit. Only **3 of the 26** v2 questions match a question people type (by shared words); the other 23 are the CEO's own questions with **no measured search behind them**. That does not make them wrong. A buyer who is already at your site asks them.

Questions people type that the v2 FAQ does **not** answer:

| What people type | Score | Where the plan puts it |
|---|---|---|
| how much does real estate cold calling cost | 41.9 | `/cold-calling/` (flat-price answer), `/pricing/`. The v2 question "What exactly do I get for $1,299/month?" is the nearest |
| does real estate cold calling work | 50.7 | `/cold-calling/`, a plain answer (no invented numbers) |
| is cold calling worth it for real estate agents | 41.9 | `/` (home) |
| how to outsource real estate prospecting services | 41.9 | `/cold-calling/`, a short how-to section |
| who should do cold calling for my real estate teams | 41.9 | `/` (home): the three options in plain words |
| is cold calling legal for real estate agents | thin | `/cold-calling/` links to `/compliance/`. The v2 question "How do you handle compliance and Do Not Call requirements?" answers it |
| what is an ISA in real estate / when to hire an ISA | 41.9 to 70.2 | New page: in-house ISA vs outsourced caller |
| how to find motivated sellers for wholesaling | 57 | New page for wholesalers |
| how to find off market properties for sale | 44.5 | One short section on `/cold-calling/` |

Questions the CEO answers with **no sign in the search data** (not wrong, just unmeasured): the dialer, CRM, supervision, reports, contract, setup fee, AI voice, calling your own lists, guarantees. These stay in the FAQ for the buyer who has already arrived.

## The "any location in the US" test

You asked to be found by people anywhere in the US. The question is whether people type a place next to this service. I fixed the rule **before** looking at the numbers: place demand only counts if both engines offer a place in an open slot at least half the time, and at least 10 percent of what follows a typed place is buyer words.

| Measure | Result | Needed |
|---|---|---|
| Google offered a place in an open slot | 48 percent | 50 percent or more |
| Bing offered a place in an open slot | 0 percent | 50 percent or more |
| Buyer words after a typed place, Google | 0.9 percent (2 of 225) | 10 percent or more |
| Buyer words after a typed place, Bing | Bing returned nothing | 10 percent or more |

What Google did offer for the service seeds was the same list it offers for any "something in" phrase: California, Florida, Georgia, Los Angeles, Memphis, New Jersey, New York, North Carolina, NYC, Texas. It also produced nonsense ("in the square dance", "in angular"). Bing offered no places at all for the service. The control phrases ("realtor in", "hard money lender in", "real estate agent near") got many places on both engines, so the test could see places when they exist.

After a typed place, most of what Google added was rules, laws, scripts and requirements (62 of 225): people checking whether they may cold call, not people hiring.

**Verdict: no place demand for this service.** The programmatic gate (at least 1,000 words, at least 5 sourced local facts per page, at most 40 percent similarity) was not attempted, because there is no demand to build for and the local facts would have to be invented. **No city or state pages are in the plan.** The plan still reaches the whole country: the service schema says the area served is the United States, and the pages never limit themselves to one market.

## The prompt map and the plan

PEWP's prompt map has 14 rows. Every prompt was found again word for word in a capture file. The file is `.pewp/research/prompt-map.json`; the evidence is `.pewp/plan-scope/prompt-map-evidence.json`. Rows are written by `.pewp/plan-scope/build-prompt-map.mjs`.

- **7 improve a page:** all point at `/` or `/cold-calling/` (cost, does it work, is it worth it, how to outsource, who should call, off-market properties, is it legal).
- **4 new pages** (not in the 17-page list; plan briefs only):
  - `/vs/in-house-isa-vs-outsourced-cold-caller-for-real-estate/`
  - `/vs/virtual-assistant-vs-managed-cold-caller-for-real-estate/`
  - `/vs/cold-calling-vs-direct-mail-for-real-estate-seller-leads/`
  - `/situations/wholesalers-who-need-more-motivated-seller-conversations/`
- **3 earn a mention elsewhere:** "best real estate cold calling services", "top real estate cold calling companies" and "real estate cold calling service reviews". A page cannot win these alone. They need third-party lists and real customer reviews. Reviews cannot be written by us.

Disclosure: PEWP's prompt map has no source kind for autocomplete. I filed each prompt as kind "existing" with the capture file as the reference and the quote "Autocomplete suggestion (engine, US): text". No ChatGPT, Perplexity or Gemini capture exists, so the engine field is left out. The slugs and titles of the new pages come from the `comparison` and `scenario` text in the rows. I rewrote those texts once so the page names read well.

The plan summary (`.pewp/plan/summary.md`): 6 pages, 10 planned internal links, 0 programmatic pages. The 17-page owner list stays recorded around it.

## The redirect check

See `migration/redirect-map.md`, section "Data check (2026-11-23)". Decisions are unchanged (9 keep, 18 moved with 301, 33 gone with 410, plus 3 extras). With no Search Console data, the 33 gone pages and 8 UNSURE rows are marked DATA-PENDING. The Wayback Machine holds 270 captures; only `/` has real page captures (7, from 2024-03-24 to 2025-01-26) plus WordPress and Elementor files. None of the other old paths was ever captured. That is a weak signal: it says the old inventory pages were hardly ever captured, not that nobody visited them. Two rows should be revisited if you approve the new comparison pages (details in the map). `redirect-by-data.mjs` will list any 410 or UNSURE row that has clicks once a Search Console export exists.

## What the data could not tell us

| Source | Status | Why | What unblocks it |
|---|---|---|---|
| Google Search Console | BLOCKED | The saved token expired on 2026-10-26 and has no refresh token. The only login that could renew it belongs to another business, so I did not use it. | Add our Google account (or a service account) as a user on the omnikom.io property, or export Performance as JSON `[{page,clicks,impressions}]` for `migrate.mjs --gsc-file` |
| Common Crawl | BLOCKED | HTTP 504 on two crawls in a row (8 tries) | Retry later, or run the PEWP authority stage on another day |
| Google Trends | BLOCKED | HTTP 429 on the cookie page, twice (through the US tunnel and without it) | The main session reads trends.google.com in your browser (import-trends format), or you export the compare page. 8 phrasings are ready in `collect-trends.mjs` |
| Reddit and forums | BLOCKED | 403 | Do not retry |
| AI answers (ChatGPT, Perplexity, Gemini) | BLOCKED | No captures exist | A browser run of the 14 prompts |
| Bing Webmaster, Keyword Planner | BLOCKED | Owner accounts | Connect them or export CSVs |
| People Also Ask | none | The 8 Bing SERP captures held related searches only | A browser capture of Google results |
| Search volume | UNPROVEN | Autocomplete is not volume | Keyword Planner or Search Console |
| Wayback | DONE, weak | See the redirect section | n/a |

Also UNPROVEN: that the "thin" phrases (score 41.9) are searched more than a handful of times a month. Audience, pricing and compliance phrases are mostly thin. The target phrase for `/brokerages-teams/`, `/wholesalers/`, `/real-estate-investors/`, `/pricing/`, `/how-it-works/` and `/compliance/` rests on one or two lists. Treat those as a best guess until Search Console is connected.

## Gate output (re-run by me, 2026-11-23)

```
PASS plan 6 pages (1 clusters, no hub), 10 links, 0 programmatic, wrote E:\omnikom.io new website\.pewp\plan, prompt map 14 prompt(s): 7 improve a page, 4 new page(s), 3 off-site mention(s)
page plan picture: 21 pages, 20 new
PASS apply-owner-scope: 6 planned page(s), 13 existing-pages entries, 17-page list recorded, 19 title/meta picks applied

PASS GT-001 1 clusters, 6 pages, 10 planned links consistent
  WARN not approved yet (targets and plan): the gate ran on the working files
  WARN /: planned meta description is 162 characters (over 160)
  WARN /cold-calling/: planned title is 63 characters (over 60)

PASS prompt-map 14 row(s) valid (E:\omnikom.io new website\.pewp\research\prompt-map.json)
lead wording not checked: no private candidates

PASS check-redirects: 9 checks
PASS check-picks: 19 title/meta values are verbatim at their lines, lengths and flags agree, phrases exist in the data
```

GT-001 passes with 3 warnings. The warnings are the over-limit home description and `/cold-calling/` title (both are CEO text, flagged above) and "not approved yet". GT-014 (the prompt-coverage gate) reports red until the pages exist: it needs built pages. This is not a defect: `gate-prompt-coverage.mjs ".pewp" "site/dist"` prints "covered by /vs/..., but no page is built there" for the 4 new pages.

## How to rerun everything

`node .pewp/plan-scope/search-score.mjs .pewp` rescores the data. `node .pewp/plan-scope/page-picks.mjs .` rebuilds the picks. `node .pewp/plan-scope/check-picks.mjs .`, `check-redirects.mjs .` check them. `node .pewp/plan-scope/build-prompt-map.mjs .` rebuilds the prompt map. `apply-owner-scope.mjs` rebuilds the plan. Each check was broken on purpose to see it go red before it was trusted.
