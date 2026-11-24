# Research: Omnikom (omnikom.io), 2026-11-23

**Short answer:** 12 search topics (clusters) found for Omnikom in US; 5 have a captured results page, 0 have a measured demand number and 12 rest on a free demand-tier estimate (no count), 4 of 15 research steps are BLOCKED. Nothing blocked was filled in from memory.

Words used: a **cluster** is a group of searches that one page should answer (they get mostly the same results). **SERP** means the search results page. **Volume** is how often a search happens in a month; where it is marked an estimate it is a range or a stand-in (Keyword Planner ranges, Bing impressions, our own Search Console impressions), never an exact count. **Captured in browser** means a person looked at the real results page in a browser, at human pace, and saved it.

## What ran, and what is blocked

| Step | Result | What it needs |
|---|---|---|
| existing research | SKIPPED: nothing to reuse |  |
| seeds | SKIPPED: 24 seed queries from research/seeds.json |  |
| Search Console | BLOCKED | the token has expired and has no refresh_token/client_id/client_secret; the site owner adds our Google account (or the service-account email) as a user of the Search Console property, then we either set GSC_SERVICE_ACCOUNT_FILE (path to the service-account JSON) or GSC_SERVICE_ACCOUNT_JSON_B64 (the same JSON, base64), or save an OAuth token at ~/.config/pewp/gsc-token.json (or set GSC_TOKEN_FILE); see scripts/doctor.mjs |
| Bing Webmaster | BLOCKED | verify the site in Bing Webmaster Tools, create an API key (Settings > API access), set BING_WEBMASTER_KEY |
| Keyword Planner CSV | BLOCKED | in Google Ads > Tools > Keyword Planner > Discover new keywords, enter the seeds, set the location to the business market, download 'Keyword ideas' as CSV, and give its path (--file) or drop it in <pewp>/inputs/keyword-planner/ |
| Wikipedia pageviews | SKIPPED: no --wiki-title given |  |
| forum questions | SKIPPED: not requested (--forums) |  |
| SERP captures | OK: 8 captures, 0 rejected, 0 stale |  |
| autocomplete suggestions | OK: 21 suggestions for 6 seeds, 0 rejected |  |
| clusters | OK: 15 clusters from 45 queries |  |
| competitor audit | OK: 2 sites; authority blocked |  |
| winner pages | OK: 0 page(s) fetched, 0 of 10 clusters with a word range |  |
| AI citations | BLOCKED | Gemini not run (pass --gemini with GEMINI_API_KEY set); or the main session captures ChatGPT/Perplexity answers in the owner's browser (human pace, no sign-in by agents) into <pewp>/captures/ai/*.json (format in stages/research.md) |
| linkable-asset ideas | OK: 0 ideas |  |
| local citation sources | OK: 1 candidates |  |

## 1. Demand: what people search (top clusters first)

| # | Primary search | Intent | Place | Volume (source) | Page to target | Priority |
|---|---|---|---|---|---|---|
| 1 | ai cold calling for realtors (+0 variants) | local | United States | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 7.5 |
| 2 | best skip tracing service for real estate (+3 variants) | commercial | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 5 |
| 3 | cold calling for realtors success rate (+1 variants) | commercial | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 5 |
| 4 | cold callers for real estate (+12 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 5 | cold calling for realtors scripts (+0 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 6 | cold calling for realtors strategies (+1 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 7 | cold calling for realtors techniques (+0 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 8 | cold calling for realtors tips (+1 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 9 | cold calling scripts for real estate agents (+10 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 10 | new agents real estate broker call center (+0 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 11 | real estate call center jobs (+1 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |
| 12 | virtual assistant cold calling real estate (+1 variants) | informational | - | T1 (autocomplete suggestion), an estimate (bing autocomplete captured in the browser (work browser (US exit 34.42) | new | 2.5 |

**Clusters resting on a tier estimate, not a measured volume (12):** ai cold calling for realtors (T1); best skip tracing service for real estate (T1); cold calling for realtors success rate (T1); cold callers for real estate (T1); cold calling for realtors scripts (T1); cold calling for realtors strategies (T1); cold calling for realtors techniques (T1); cold calling for realtors tips (T1); cold calling scripts for real estate agents (T1); new agents real estate broker call center (T1); real estate call center jobs (T1); virtual assistant cold calling real estate (T1). The tier is the Bing autocomplete signal recorded in cold-calling-for-realtors.bing.json, real-estate-skip-tracing-service.bing.json, cold-calling-for-real-estate-agents.bing.json, real-estate-call-center.bing.json, real-estate-virtual-assistant-cold-calling.bing.json (dated 2026-11-23): T1 = people type this phrase, T2 = only related phrases appear, T0 = not tested, so only the results page shows interest. It orders the work; it is not a search count. A measured volume (Search Console, Bing, Keyword Planner) replaces it as soon as one exists.

Priority is computed (demand x intent weight x ease), not measured: transactional and local searches weigh 3, commercial 2, informational 1; ease is 3 when we already rank in the top 20, 2 when a page exists, 1 when it must be built. Use it to order work, not to forecast traffic.

## 2. What the results pages look like

8 captures (0 Google, 8 Bing); 8 are NOT LOCALIZED (the page footer did not show the searched city, so they show what a searcher at the capture machine sees, not in the city). 0 of 0 Google captures show an AI Overview; 0 show a map pack. Portals that fill many results pages: none detected (needs 4+ captures).

| Search | Winning format | Top 3 (competitors) | Features |
|---|---|---|---|
| best skip tracing service for real estate | home page | reiskip.com, debtorinspector.com, tracerfy.com | none |
| cold callers for real estate | service or city landing page | upwork.com, getcallers.com, fiverr.com | none |
| cold calling scripts for real estate agents | service or city landing page | indeed.com, realestateskills.com, leadsquared.com | none |
| real estate call center jobs | home page | therealestatecallcenter.com, crescendo.ai, expertcallers.com | none |
| virtual assistant cold calling real estate | service or city landing page | upwork.com, fiverr.com, rapidassistants.com | none |

Captures taken on desktop while rankTracking.devices is mobile: baseline only, no device claim (8 captures).

## 3. Competitors and authority

| Site | Platform | Schema | FAQ items | City pages | Sitemap URLs | AI search bots blocked |
|---|---|---|---|---|---|---|
| assistantly.com | unknown |  | 0 | 0 | 349 | none |
| akcallers.com | unknown |  | 0 | 0 | 19 | none |

Authority: blocked (no complete Common Crawl release in the cache (D:/seo-kit-cache): run authority.mjs --release <id> once (about 11 GB), see doctor.mjs).

## 4. Adjacent demand: questions and entities

No question data yet (needs captures with People Also Ask, or forum access).

## 5. AI answers

BLOCKED: no AI answer data yet (Gemini key, or owner-captured ChatGPT/Perplexity answers).

## 6. Linkable asset ideas (each with the evidence behind it)

None yet: an idea needs evidence (2+ winning pages offering a tool, 3+ real questions about prices, 2+ about living there, a competitor publishing situation pages, or a link gap of 3+ sites).

## 7. Local citation sources (directories to be listed on)

| Site | Why | Searches it appears in | Competitors it links to | Is the business listed? |
|---|---|---|---|---|
| upwork.com | its pages read like a directory or list in several captured searches | 2 | 0 | unknown: look it up by hand |

Winner pages: 0 of 10 top clusters have a word range from audited winners; 0 page(s) were fetched this run; the rest came from competitor audits already cached (see research/winners.json for each cluster's basis).

## 8. Still to do

- Capture 30 results pages in the owner's browser (about 23 minutes at 45 s apart); list in research/capture-requests.json.
- Capture autocomplete for 29 seed x engine pairs (type the seed, do not press Enter, save the list); list in research/capture-requests.json.
- Ask 16 questions in ChatGPT and Perplexity (the owner's browser, 3 fresh runs each); list in research/capture-requests.json.
- 3 searches have no demand number from any free source, so they are NOT in targets.json (list: research/unmeasured.json): outsourced real estate lead generation; cold calling for realtors; off market real estate leads cold calling. A Keyword Planner export, a Bing key or Search Console would give them a number.
- Search Console: the token has expired and has no refresh_token/client_id/client_secret; the site owner adds our Google account (or the service-account email) as a user of the Search Console property, then we either set GSC_SERVICE_ACCOUNT_FILE (path to the service-account JSON) or GSC_SERVICE_ACCOUNT_JSON_B64 (the same JSON, base64), or save an OAuth token at ~/.config/pewp/gsc-token.json (or set GSC_TOKEN_FILE); see scripts/doctor.mjs
- Bing Webmaster: verify the site in Bing Webmaster Tools, create an API key (Settings > API access), set BING_WEBMASTER_KEY
- Keyword Planner CSV: in Google Ads > Tools > Keyword Planner > Discover new keywords, enter the seeds, set the location to the business market, download 'Keyword ideas' as CSV, and give its path (--file) or drop it in <pewp>/inputs/keyword-planner/
- AI citations: Gemini not run (pass --gemini with GEMINI_API_KEY set); or the main session captures ChatGPT/Perplexity answers in the owner's browser (human pace, no sign-in by agents) into <pewp>/captures/ai/*.json (format in stages/research.md)

Every number in targets.json carries its source, date and file. Numbers marked 'not measured' were not available from a free source; they are blank on purpose.
