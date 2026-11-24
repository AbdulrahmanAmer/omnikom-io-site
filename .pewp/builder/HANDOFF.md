# Builder handoff: Omnikom

You are the builder. This file and the files it names are your whole spec. Build the site into `E:/omnikom.io new website/site/dist` and nowhere else. Generated: 2026-11-23.

## The business (from .pewp/business.json)
- Name / domain: Omnikom / omnikom.io
- Offer: Fully managed, dedicated, human-led real estate cold calling that identifies potential off-market seller opportunities for agents, teams, brokerages, wholesalers, investors, and acquisition teams. $1,299 per dedicated full-time caller per month.; audience: US real estate agents and teams, brokerages, wholesalers, and investors / acquisition teams (businesses, B2B)
- Market: US, en; goals: leads
- Launch state: planned (a preview or planned site is NOT indexable by design: every page carries noindex until the owner launches it)
- Brand constraints: No guaranteed leads, seller motivation, closed contracts or profitability (brief 16); Never state '100% TCPA compliant' or 'we can cold call any homeowner' (brief 16); Do not name a competitor in public copy without a legally reviewed, dated comparison (brief 17); Real humans make the calls: never position as AI robocalling or as a licensed brokerage (brief 1); Do not invent testimonials, logos, numbers, call samples or customer names; unapproved claims render nothing (brief 18, v2 20); Not a CRM replacement, lead list or VA staffing; roadmap roles (ISA, CRM ops) are not for sale yet (v2 01, 04)
- Industry rules file: none selected

## Pages to build (one cluster = one page; do not add, merge or drop pages)

| page path | primary query | title | H1 | schema type(s) | brief |
|---|---|---|---|---|---|
| / | (support page) | Dedicated Real Estate Cold Callers From $1,299/Mo — Omnikom | Your Real Estate Growth Team. Built and Managed for You. | LocalBusiness, WebSite | plan/briefs/home.md |
| /cold-calling/ | cold callers for real estate | Real Estate Cold Calling Services | Dedicated Callers | Omnikom | Real Estate Cold Calling Services | Service | plan/briefs/cold-calling.md |
| /vs/in-house-isa-vs-outsourced-cold-caller-for-real-estate/ | (support page) | In-house ISA vs outsourced cold caller for real estate | In-house ISA vs outsourced cold caller for real estate: Agents growing a team and wondering if now is the time to hire an inside sales agent., Cost of a salaried hire and the time to manage one. | Article | plan/briefs/vs-in-house-isa-vs-outsourced-cold-caller-for-real-estate.md |
| /vs/virtual-assistant-vs-managed-cold-caller-for-real-estate/ | (support page) | Virtual assistant vs managed cold caller for real estate | Virtual assistant vs managed cold caller for real estate: Investors and agents thinking of a virtual assistant to make seller calls., Low cost; worried about call quality and management time. | Article | plan/briefs/vs-virtual-assistant-vs-managed-cold-caller-for-real-estate.md |
| /vs/cold-calling-vs-direct-mail-for-real-estate-seller-leads/ | (support page) | Cold calling vs direct mail for real estate seller leads | Cold calling vs direct mail for real estate seller leads: Investors and agents choosing a first seller-lead channel., Budget and speed to the first conversation. | Article | plan/briefs/vs-cold-calling-vs-direct-mail-for-real-estate-seller-leads.md |
| /situations/wholesalers-who-need-more-motivated-seller-conversations/ | (support page) | Wholesalers who need more motivated seller conversations | Wholesalers who need more motivated seller conversations without a steady flow of them.: Lists, calling, mail and marketplaces as ways to reach sellers., Small team, wants volume of conversations. | Article | plan/briefs/situations-wholesalers-who-need-more-motivated-seller-conversations.md |

## Briefs (read each completely before building its page)
- plan/briefs/cold-calling.md: Brief: Cold Callers for Real Estate
- plan/briefs/home.md: Brief: Omnikom
- plan/briefs/situations-wholesalers-who-need-more-motivated-seller-conversations.md: Brief: Wholesalers who need more motivated seller conversations without a steady flow of them.: Lists, calling, mail and marketplaces as ways to reach sellers., Small team, wants volume of conversations.
- plan/briefs/vs-cold-calling-vs-direct-mail-for-real-estate-seller-leads.md: Brief: Cold calling vs direct mail for real estate seller leads: Investors and agents choosing a first seller-lead channel., Budget and speed to the first conversation.
- plan/briefs/vs-in-house-isa-vs-outsourced-cold-caller-for-real-estate.md: Brief: In-house ISA vs outsourced cold caller for real estate: Agents growing a team and wondering if now is the time to hire an inside sales agent., Cost of a salaried hire and the time to manage one.
- plan/briefs/vs-virtual-assistant-vs-managed-cold-caller-for-real-estate.md: Brief: Virtual assistant vs managed cold caller for real estate: Investors and agents thinking of a virtual assistant to make seller calls., Low cost; worried about call quality and management time.

## Rules
- Each page: the title, H1, meta description, outline, entities, questions, schema type, internal links (with their anchors) and CTA from its brief. The gate checks the output of exactly these.
- Never invent facts: no statistics, reviews, testimonials, licence numbers, prices or addresses that are not in business.json or the briefs. A missing fact is written down in `builder/QUESTIONS.md` and the page uses an obvious placeholder the gate will flag.
- No forms that post to a real endpoint, no tracking IDs, no deploy, no push. This is a front-end build for review.
- Every page reachable from the home page in a few clicks, no orphan pages, no two pages for one query.
- If the site is generated, write its build command (one line, run from `E:/omnikom.io new website/site/dist`) into `E:/omnikom.io new website/.pewp/builder/build-command.txt`: the gate builds twice and fails any date that moves (GT-013). Dates in the output (sitemap lastmod, JSON-LD dateModified/datePublished, article:modified_time) are content dates: a committed ledger seeded from each source's change time, or a post's own date; never the clock at build time. Sitemap lastmod is YYYY-MM-DDThh:mm:ssZ (seconds and timezone).

## Definition of done
1. The gate passes: `node "E:/Omnikom Platform/code/main/skills/programmatic-enterprise-web-performance/scripts/gate.mjs" "E:/omnikom.io new website/.pewp" "E:/omnikom.io new website/site/dist" --out "E:/omnikom.io new website/.pewp/builder/gate"` prints PASS (it checks one page per cluster, query in title/H1/first paragraph, brief sections on the page, planned links and anchors, schema type, no orphans).
2. Then tell the main session, which runs: `node "E:/Omnikom Platform/code/main/skills/programmatic-enterprise-web-performance/scripts/build-site.mjs" "E:/omnikom.io new website" --go --builder-done --site "E:/omnikom.io new website/site/dist"`
3. Report in one message: pages built, gate output pasted, anything you could not do and why.
