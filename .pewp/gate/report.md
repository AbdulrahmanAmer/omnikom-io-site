# Site gate: the built site does not match the plan (5 checks failed)

Checked E:\omnikom.io new website\site\dist against the plan in E:\omnikom.io new website\.pewp on 2026-11-23.
Plan inputs: the approved copy, signed by AbdulrahmanAmer (delegated to Claude in chat 2026-11-23 16:12: "put my signature on the plan if its sound") on 2026-11-23.

| Check | What it asks | Result |
|---|---|---|
| GT-001 targets-and-plan | The research file is valid, and the plan covers every target with one page, one brief and sensible links | passes: 1 clusters, 6 pages, 10 planned links consistent (approved copy, lock ok) |
| GT-002 clusters-have-pages | Every page in the plan exists on the site and can be indexed | passes: all 6 planned pages exist |
| GT-003 no-cannibalisation | No two pages compete for the same search | FAILS: 1 cannibalisation problem(s) |
| GT-004 query-in-title-h1-first-paragraph | Each page says what it is about in its title, heading, description and first paragraph | FAILS: 2 problem(s) on 1 page(s) |
| GT-005 brief-covered | Each page contains the sections, names and questions its brief asked for | FAILS: 2 brief item(s) missing on 6 page(s) |
| GT-006 internal-links | The links the plan asked for are on the pages, with words that describe where they go | FAILS: 1 link problem(s), 10 planned link(s) checked |
| GT-007 no-orphans | Every page can be reached by clicking from the home page | passes: 22 pages, all linked and reachable from / |
| GT-008 schema-present | Each page carries the structured data (schema) the plan named, filled in | FAILS: 5 schema problem(s) on 6 page(s) |
| GT-009 programmatic-quality | Pages built from a template are real local pages, not the same page with the town swapped | passes: no programmatic pages planned |
| GT-010 industry-rules | The legal and trust items for this kind of business are on every page | passes: no industry rules selected in business.json |
| GT-011 priority-demand-covered | The searches worth the most each have a page on the site | passes: the top 1 priority cluster(s) all have a built page |
| GT-012 intent-fit | Each page is the kind of page people searching for it expect | passes: 1 page(s) fit their cluster's intent |
| GT-013 rebuild-stable | Building the site twice gives the same dates: sitemap and page dates are content dates, not the time of the build | passes: two builds give the same dates |
| GT-014 prompt-rows-covered | Every question buyers ask has a page that answers it, or a written reason why not | passes: 14 prompt row(s) covered: 11 by a built page, 3 with a written reason |

## What to fix, check by check

### GT-003 no-cannibalisation

- "cold callers for real estate" (c-cold-callers-for-real-estate, commercial) is planned for /cold-calling/ but 6 other page(s) have its head term [cold caller real estat] in the title or H1 with a fitting page type: /contact/ (page), / (page), /pricing/ (page), /vs/in-house-isa-vs-outsourced-cold-caller-for-real-estate/ (article), /vs/virtual-assistant-vs-managed-cold-caller-for-real-estate/ (article), /wholesalers/ (page)

### GT-004 query-in-title-h1-first-paragraph

- /cold-calling/: meta description does not contain the head term of "cold callers for real estate" or any of the cluster's queries: "Every real estate business needs opportunities. Not every real estate profession"
- /cold-calling/: first paragraph does not contain the head term of "cold callers for real estate" or any of the cluster's queries: "More Seller Conversations. Without Building a Call Center."

### GT-005 brief-covered

- /: 519 words, the brief needs at least 830
- /cold-calling/: 306 words, the brief needs at least 370

### GT-006 internal-links

- / -> /cold-calling/: anchor "Explore What's Included" shares no content word with "cold callers for real estate"

### GT-008 schema-present

- /: schema type LocalBusiness is missing (page has: Organization, WebSite, Service)
- /vs/in-house-isa-vs-outsourced-cold-caller-for-real-estate/: Article has no datePublished
- /vs/virtual-assistant-vs-managed-cold-caller-for-real-estate/: Article has no datePublished
- /vs/cold-calling-vs-direct-mail-for-real-estate-seller-leads/: Article has no datePublished
- /situations/wholesalers-who-need-more-motivated-seller-conversations/: Article has no datePublished

## Warnings (not failures)

- GT-001 WARN /: planned meta description is 162 characters (over 160)
- GT-001 WARN /cold-calling/: planned title is 63 characters (over 60)
- GT-004 WARN /cold-calling/: title is 63 characters (over 60)

## Words used

- cannibalisation: two pages of one site competing for the same search, so neither ranks well.
- schema: structured data in the page that tells search engines and AI answers what the page is.
- programmatic page: a page generated from a template and a data table, such as one page per town.
