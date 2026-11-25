# Version B: every wording change from the CEO's Lovable build (for the owner)

Compared: the imported Lovable code (worktree commit 3c8a037) with the production-ready version (e1eed04).
Live preview: https://lovable.omnikom-relaunch.pages.dev (also lovable-review). Headlines and page copy are the CEO's, unchanged.

## 1. Demo and preview wording removed (the form and the Advisor really work now)
| Where | Was | Now |
|---|---|---|
| Get Started, form note | "Demo only. Your entries stay in this page and are not sent or saved. Approved privacy and contact details must be connected before launch." | removed |
| Get Started, after sending | "Preview complete. No request was sent or saved." | "Thank you. Your request is in." plus the "What happens next" line and "Send another request" |
| Get Started, side note | "A note about this preview: The inquiry form is a demo. No inquiry is delivered or saved; Advisor questions are sent for processing." | "What happens next: We'll review your market, goals and desired calling capacity, then contact you to discuss the campaign scope, onboarding, and commercial terms before activation." (the CEO's own line from the success panel) |
| Get Started, Advisor intro | "Ask about pricing and services, or continue with the scripted enquiry assistant." | "Ask about pricing and services, or answer a few questions and the Advisor fills in the form for you." |
| Get Started, Advisor card | "... The Advisor answers pricing and service questions; the enquiry assistant remains a temporary demo." | "Tell Omnikom Advisor about your business and explore which support may fit." |
| Get Started, page description (search results) | "... Preview the inquiry form and demo assistant." | "... and we'll help you map out the right starting point." |
| Buttons | "Preview the inquiry form" | "Request my team plan" |
| Advisor, small print | "AI questions are processed · enquiries stay demo-only" | "Answers come from our published pricing and services." |
| Advisor, hand-over | "Over to the enquiry assistant. This is a scripted demo: no enquiry is sent or saved. What would you like help with?" | "Let's plan your team. What would you like help with?" |
| Advisor, error | "Omnikom Advisor is unavailable. You can still start a demo enquiry." | "Omnikom Advisor is unavailable right now. You can still use the Get Started form." |
| Footer | "Privacy and terms pages require approved copy before launch." and plain-text "Privacy Policy", "Terms" | removed; real links to Privacy Policy, Terms and the new Cookie Notice |

## 2. New wording (DRAFT: owner yes + lawyer read before omnikom.io)
- Consent box under the form (one box, unticked, optional): "Yes, Omnikom may contact me about my request and its services by phone call, text message and email, at the phone number and email I entered, including with automated technology. Agreeing is not a condition of buying anything. Message and data rates may apply. Reply STOP to stop texts, or unsubscribe from any email. See our Privacy Policy and Terms."
- Line under the button: "By submitting, you agree to be contacted about your request through the information you provided. See our Privacy Policy."
- Form messages: "Some details are missing or not valid. Please check the form and try again." · "We couldn't confirm this request came from a person. Please try again." · "Too many tries in a short time. Please wait a minute and try again." · "Your request was not sent. Please try again in a minute." · "Choose at least one support area." · button shows "Sending…" while it sends.
- New pages: Privacy Policy, Terms, Cookie Notice (each with a "Details to Be Confirmed" box: effective date, legal name, postal address).
- Advisor: its scripted replies (pricing, cold calling, production team, support, CRM, guarantee, talk to someone) are written from the site's own pricing and service wording; when nothing matches: "I can answer questions about pricing, what is included, our services, how setup works, and who we work with. For anything else, our team can help directly: Get started."

## 3. Small clean-ups (same words, AI-looking punctuation removed)
- 5 lines had a long dash (—) replaced with a comma or full stop, e.g. "Start with one function or connect several — let's build..." → "Start with one function or connect several. Let's build...".
- "Larger teams and a managed Production Team is quoted" → "are quoted" (grammar). "Start an enquiry" → "Start an inquiry" (US spelling; site is USA only).

## 4. Questions for the owner (and the lawyer)
1. Which calling/texting tool will reach these leads (does it dial automatically)? The consent line says "automated technology"; keep it only if true.
2. Will you text leads? From which number? Who handles STOP and HELP replies?
3. The company's legal name and postal address for the Privacy Policy and Terms.
4. Effective date of the legal pages.
5. The client logos ("Trusted by") and numbers need your approval in the claims register before omnikom.io.


## 2026-11-25 08:10 · Owner 06:36 work (hello@ contact, search tags, Advisor privacy lines)

All of these are proposals for the owner to approve. Visible headlines and body copy are unchanged; headline ideas are in `b-headline-proposals.md` and NOT applied.

### Contact email added (owner asked for it)
1. Footer, "Start a conversation" column: new link `hello@omnikom.io`.
2. Get Started, "What happens next" aside: new line "Prefer email? Write to hello@omnikom.io."
3. Privacy, Terms and Cookie Notice, "Questions About This Page?" box: "Tell us what you need through the Get Started form and our team will follow up." -> "Tell us what you need through the Get Started form, or email hello@omnikom.io, and our team will follow up."
4. Privacy, "Your Choices and Rights": "Send your request through the Get Started form, say what you need in the notes box, and we will respond." -> "Send your request through the Get Started form (say what you need in the notes box) or email hello@omnikom.io, and we will respond."

### Advisor privacy lines (made true again: the Advisor now answers in the browser, nothing is sent to an AI service)
5. Privacy, what we collect: "Questions to Omnikom Advisor. What you type into the Advisor is sent to our AI service provider to write the answer. We do not save the conversation, so please do not type personal or sensitive details into it." -> "Questions to Omnikom Advisor. The Advisor answers inside your browser from the information on this site. What you type is not sent to us or to anyone else and is not saved. If you choose to continue from the Advisor to the Get Started form, the details you gave it (such as your business type, markets or number of callers) fill in the form for you, and they reach us only if you send the form."
6. Privacy, how we use it: "We use Advisor questions only to answer them." -> "Advisor questions stay in your browser and are used only to answer you."
7. Privacy, who we share with: removed ", and the AI service that writes Advisor answers" (now ends "...and our email and spreadsheet tools that store and deliver your request.").
8. Cookie Notice, what the site keeps: "Omnikom Advisor answers. If you answer the Advisor's guided questions, your answers are kept so they can fill in the Get Started form for you." -> "Omnikom Advisor answers. When you continue from the Advisor to the Get Started form, the details you gave it (such as your business type, markets or number of callers) are kept in this browser tab so they can fill in the form for you."
9. Cookie Notice, outside services: "Omnikom Advisor. Questions you type go through our own server to the AI service that writes the answer. Your browser does not load anything from that service." -> "Omnikom Advisor. The Advisor answers inside your browser. It loads nothing from outside services, and what you type is not sent anywhere."
(Legal wording stays DRAFT for the lawyer's read.)

### Structure only, no wording change
- FAQ page: "Questions? Answered." is now the page's main heading (h1) instead of a sub-heading; it looks the same.
- FAQ answers are now in the page HTML while closed, so Google can read them. Closing an answer is unchanged to the eye.

### New search titles and descriptions (not visible on the page; shown in the browser tab and on Google)
| Page | Title (browser tab and Google) | Description (Google snippet) |
|---|---|---|
| / | Dedicated Real Estate Cold Callers From $1,299/Mo | Omnikom | Hire a dedicated real estate cold caller from $1,299 a month, or build a managed team with ISA follow-up, marketing, and transaction support. |
| /solutions | Real Estate Cold Calling, ISA & Marketing Services | Omnikom | Managed real estate cold calling, ISA lead follow-up, marketing, and transaction coordination, run beside your CRM and your team. |
| /how-it-works | How Managed Real Estate Production Teams Work | Omnikom | See how Omnikom learns your workflow, sets responsibilities and scope, connects your CRM, and manages the work with you in five steps. |
| /pricing | Real Estate Cold Calling Pricing: $1,299/Caller | Omnikom | A dedicated real estate cold caller starts at $1,299 a month. Managed Production Teams are priced from a proposal built around your roles and markets. |
| /about | About Our Managed Real Estate Production Teams | Omnikom | Omnikom runs prospecting, lead follow-up, marketing, and transaction support for real estate teams, with management and quality oversight. |
| /faq | Real Estate Cold Calling & ISA Support FAQ | Omnikom | Answers about managed cold calling, ISA follow-up, marketing, transaction support, pricing, and how Omnikom works with your team and CRM. |
| /get-started | Hire a Real Estate Cold Caller or Production Team | Omnikom | Tell Omnikom whether you need a dedicated caller or a coordinated production team, and we will help you map out the right starting point. |
| /privacy | Privacy Policy | Omnikom | How Omnikom collects, uses and protects information from visitors and people who contact us, and the choices you have. |
| /terms | Terms of Use | Omnikom | The terms that cover your use of omnikom.io, the Get Started form and Omnikom Advisor. |
| /cookies | Cookie Notice | Omnikom | What Omnikom's website keeps in your browser, which outside services it loads, and the choices you have. |


## 2026-11-25 09:50 · Go-live: unapproved claims hidden (owner decision via the head, 09:40)

The owner decided (relayed by HEAD-OF-OPERATIONS at 09:40): client logos and the "10,000 records" line stay hidden until he approves them.
They are switched off in `lovable-app/src/lib/claims.ts`; flipping a switch to `true` brings the CEO's original back unchanged.

| # | Where | Before | Now |
|---|---|---|---|
| 1 | Home hero | "Trusted by" + 7 client logos (Compass, eXp Realty, CK Capital, Valley to Valley Realty, Intero, Sac Platinum Realty, Elev8) | not shown |
| 2 | /pricing, list "What's included" | "Up to 10,000 skip-traced records per caller monthly, within agreed criteria and lawful use." | not shown (claim C-20, NEEDS-PROOF) |
| 3 | Advisor, "how many records" answer | "The standard allowance is up to 10,000 skip-traced records per caller each month, within agreed criteria and lawful use. Scope and eligibility are confirmed before you start." | "Data scope and eligibility are confirmed with you before you start." |
| 4 | Advisor, price for N callers | "For 3 callers that's $3,897 per month, at $1,299 for each dedicated caller." | quotes $1,299 per caller, no total (claim C-26, PROPOSED) |

## 2026-11-25 10:48 · Cloudflare Web Analytics named in the Cookie Notice and Privacy Policy (owner KEEP via the head, 10:44)

The omnikom.io zone adds Cloudflare Web Analytics (static.cloudflareinsights.com) to every page; the pages said "no analytics", which was no longer true.
Facts only from Cloudflare's own pages (read 2026-11-25): "does not use any client-side state, such as cookies or localStorage, to collect usage
metrics" (https://www.cloudflare.com/web-analytics/); "does not collect or use your visitors' personal data" and "page views and visitors"
(https://developers.cloudflare.com/web-analytics/about/). Measured on omnikom.io: the script stores nothing in local or session storage.

| Page | Before | After |
|---|---|---|
| Cookie Notice, The Short Version | "sets no cookies of its own and uses no analytics or advertising trackers." | "sets no cookies of its own and uses no advertising trackers." |
| Cookie Notice, Outside Services (new) | (none) | "Cloudflare Web Analytics. To count page views and visitors, the site loads a script from Cloudflare, which says Web Analytics uses no cookies or local storage to collect these counts and does not collect or use visitors' personal data." |
| Privacy Policy, Cookies and Similar Technology | "sets no cookies of its own and uses no analytics or advertising trackers." | "sets no cookies of its own and uses no advertising trackers." and, before "Our Cookie Notice lists each of these.": "Cloudflare Web Analytics counts page views and visitors without cookies." |

Both pages stay DRAFT for the lawyer's read.

## 2026-11-25 12:20 · Advisor CHECKPOINT 1: H12, H5, H4, H3 (head's HAND-OVER, test-2026-11-25/REPORT.md)

Every new line uses words the site already publishes: /pricing "From $1,299 / month for one dedicated caller" and "Documented seller
conversations"; / "final scope … defined in the agreement"; /faq "Approved calling, text, and email depend on agreed scope, consent,
opt-outs, and applicable rules". The seat-total filter now drops any sentence with a dollar amount other than $1,299 while claim C-26
(seatTotals) is off; before, it dropped only $2,598, $3,897 and $5,196, so "5 callers" showed $6,495 and "6 callers" $7,794 on omnikom.io.

| # | Advisor reply | Before | After |
|---|---|---|---|
| 1 | price.base (and the engine's fallback line) | "Dedicated cold calling is $1,299 per caller, per month." | "Dedicated cold calling starts from $1,299 a month for one dedicated caller. Final scope, hours and data allowance are set in your agreement." |
| 2 | price.calc, price.multiple, price.more_callers (+ Get Started link) | "It's $1,299 for each dedicated caller per month, so multiply by the number of callers you need. How many callers are you thinking about?" / "Two callers are $2,598 … Each added caller is the same monthly rate." / "Yes. Need more? Add another caller at the same monthly rate, subject to onboarding and staffing availability." | "Cold calling starts from $1,299 a month for one dedicated caller. Pricing for more callers is scoped with you; the Get Started form puts your numbers in front of the team." |
| 3 | slot.callers (+ link) | "Got it, N callers. That's $X per month at $1,299 for each dedicated caller. Want me to go through what's included?" | "Got it, N callers. Cold calling starts from $1,299 a month for one dedicated caller, and the team scopes N callers with you." |
| 4 | price.monthly | "Yes, $1,299 is the monthly price per dedicated caller. Billing, …" | "Yes. Cold calling starts from $1,299 a month for one dedicated caller. Billing, …" |
| 5 | price.currency | "Prices are shown in US dollars: $1,299 per dedicated caller, per month." | "Prices are shown in US dollars: cold calling starts from $1,299 a month for one dedicated caller." |
| 6 | price.team_size (both lines) | "… at $1,299 per caller per month." / "… not headcount: $1,299 per caller per month." | "… Cold calling starts from $1,299 a month for one dedicated caller." (same defect as H3; not named in the hand-over) |
| 7 | price.discount | "… backed by the same operating model at the same per-caller rate." | "… backed by the same operating model." |
| 8 | price.expensive | "… QA, and CRM handoff.- that's too expensive" | "… QA, and CRM handoff." |
| 9 | comp.recording (+ link) | "Campaigns are subject to applicable recording and consent rules, and callers record conversations …" | "Our pages do not mention call recording. Callers document seller conversations, and approved calling depends on agreed scope, consent, opt-outs, and applicable rules. For a legal question, a qualified professional is the right person." The head's first sentence was "Our pages do not say that calls are recorded."; its own grader rule M3 matches "calls are recorded" in any sentence, so the first sentence says the same thing in other words. |
| 10 | svc.cold_how, who.investors, slot.biz (investor) | "records conversations" / "records useful conversations" | "documents seller conversations" |

Still shown only when the owner approves claim C-26: the per-caller total lines (">n>" variants), unchanged.

## 2026-11-25 12:50 · Advisor CHECKPOINT 2: H6, H8, H15 (head hand-over)

| Where | Before | After | Why / source |
|---|---|---|---|
| start.begin reply | The quickest way to start is the Get Started form. Tell us about your market and team, and our team will contact you to discuss scope and next steps. | Great. Share a few details on the Get Started form and our team will contact you to scope your campaign. Anything you've told me here is already filled in. | Head H8 (the card's own scripted line) |
| price.quote reply | The Get Started form is the way to ask for a quote or plan. The team reviews your market, goals, and desired capacity, then contacts you to discuss scope, onboarding, and commercial terms. | (same line as start.begin above) | Head H8 |
| start.urgent reply | …so I can't promise a fast start. The Get Started form puts your timing in front of the team. | …so I can't promise a fast start. Share a few details on the Get Started form and our team will contact you to scope your campaign. Anything you've told me here is already filled in. | Head H8; the "can't promise a fast start" sentence kept so an urgent buyer is not told a fast start is possible |
| how.after_form | (no link) | Same words, now with the Get Started link | Head H8 |
| how.contact_team reply | You'll have an Omnikom contact for concerns and reviews, and the operation is overseen with campaign management and quality review. I don't have named people to share here. | After the form, our team contacts you to discuss scope, onboarding, and terms. You can also email hello@omnikom.io. | Head H2 text (M14, "not on any page"), applied early: the H6 router now sends "who do I talk to once we start" here |
| "which do you mean?" menus | no link | the Get Started link shows when one of the offered answers is a Get Started answer | Head H8 (buyers reach the form at once) |
| Advisor error line | Omnikom Advisor is unavailable right now. You can still use the Get Started form. | Same words; "Get Started form" is now an underlined link to /get-started?interest=production-team | Head H15.2 |
| start.begin / start.urgent phrasings | — | added: where do i pay, how do i register, i want to sign up, can i sign up today, i want to start next month, we'd like to start on the first; can we begin this week, we need callers by friday, i want callers starting tomorrow | Head H8 ("how do i sign up" is an eval message, so it was not added as a phrasing) |

## 2026-11-25 13:40 · Advisor CHECKPOINT 3: H2, H7, the 7 buyer rows (head hand-over)

Worktree commit b3ed5fe (branch design-lovable). Preview https://advisor-cp3.omnikom-live.pages.dev (deploy 251dca2d).

| Where | Before | After | Why / source |
|---|---|---|---|
| price.records link | (no link) | Same words, now with the Get Started link | Head H7 rows (858 "how many records do I get exactly" had no link); not in the H7 list, added by me |
| price.dialer reply | Yes. The standard calling technology required for the agreed campaign is included. Usage or workflow exceptions are documented before activation. | Yes. Appropriate calling technology and scripts are part of the service. The final scope is set in your agreement. | Head H2 text verbatim |
| price.hidden reply | The standard managed calling setup is included in the cold-calling offer, and usage or workflow exceptions are documented before activation. The monthly record allowance and scope are defined by the agreement. | Appropriate calling technology and scripts are part of the service. The final scope is set in your agreement. | Head H2 text without its first word "Yes." (the intent also answers "anything extra I'd get charged for", where "Yes." reads as "yes, there are extras") |
| price.setup_fee reply | Your team will confirm the current setup policy and any approved exceptions before you activate. | No setup fee is published on our pages. Scope, start dates and commercial terms are confirmed with you before activation. | Head H2 text verbatim (M7) |
| price.team_size reply | Pricing follows the number of dedicated callers, not the size of your team. Cold calling starts from $1,299 a month for one dedicated caller. One caller is the standard starting point. / [team] With a team of {team}, pricing still follows the number of dedicated callers, not headcount. Cold calling starts from $1,299 a month for one dedicated caller. One caller is the standard starting point. | Cold calling is from $1,299 a month for one dedicated caller. A Managed Production Team has no flat price: the proposal defines roles and scope. | Head H2 text verbatim; the old {team} variant was removed (it repeated the M17 claim) |
| how.what_i_provide reply | You share your market focus, qualification criteria, approved business contact details, your CRM preference, and a team member who can receive leads. | Share your markets, team structure, current bottlenecks, and the work you want off your plate. | Head H2 text verbatim (M11) |
| how.timeline reply | Activation depends on market readiness, campaign approval, data availability, staffing, technical setup, and applicable compliance checks. We'll give you a realistic launch plan during onboarding rather than promising an unverified start time. | After the form, the team reviews your market, goals, and calling capacity. Scope, start dates and commercial terms are confirmed with you before activation. | Head H2 text verbatim (M13) |
| crm.integrate reply | We can discuss handoff methods for your existing CRM. Standard exports, manual handoff, or supported connections can be considered during onboarding, and complex custom integrations require a separate technical scope. / [crm] We can discuss handoff methods for {crm}. Standard exports, manual handoff, or supported connections can be considered during onboarding, and complex custom integrations require a separate technical scope. | Your existing CRM stays your system of record, and your customer records remain yours. We agree on supported integrations, permissions, and handoffs before launch. / [crm] Your existing CRM ({crm}) stays your system of record, and your customer records remain yours. We agree on supported integrations, permissions, and handoffs before launch. | Head H2 text verbatim; the {crm} variant (names the CRM the visitor typed) is mine |
| crm.handoff reply | The lead record and follow-up notes are delivered to your existing workflow through the agreed handoff. A custom integration beyond the standard setup is scoped before activation. | Your existing CRM stays your system of record, and your customer records remain yours. We agree on supported integrations, permissions, and handoffs before launch. | Head H2 text verbatim (M5) |
| crm.data reply | Your CRM remains your system of record, and your customer records remain yours. | Your customer records remain yours, and your existing CRM remains your system of record. | Head H2 text without its first word "Yes." (the intent also answers "who owns the data", where "Yes." does not fit) |
| crm.tools link | (no link) | Same words, now with the Get Started link | Head H7 rows (865 "what dialer do you use" had no link); not in the H7 list, added by me |
| svc.cold_leadinfo reply | Available property context, owner responses, expressed motivation or timing where provided, contact preferences, disposition, and next-step notes, delivered under the campaign's agreed workflow. | Callers document selling interest and hand off useful next steps to your team: documented seller conversations, CRM handoff, and reporting. | Head H2 text verbatim (M4) |
| svc.cold_lists reply + link | Yes, subject to a data review, campaign fit, lawful sourcing, and outreach restrictions. We'll align the qualification criteria and handling rules before dialing. | Every list must satisfy the applicable consent, privacy, suppression, and outreach policies before use. List eligibility is set in your agreement, so the team confirms whether your own list fits. (+ form link) | Head H2 text verbatim (M10) |
| svc.cold_experience reply | Callers are experienced and trained for real estate, with a focus on property-owner outreach, communication, objection handling, and useful lead documentation. Specific tenure requirements are confirmed before assignment. | Callers are dedicated and real estate-trained. The service is for US markets, in English. | Head H2 text verbatim |
| svc.cold_english reply | Callers are hired and trained for professional communication with property owners. Specific language and tenure standards are confirmed with you before assignment. | Callers are dedicated and real estate-trained. The service is for US markets, in English. | Head H2 text verbatim (M12) |
| svc.cold_ai reply | The dedicated cold-calling offer is human-led. We may use software to support approved research, organization, QA, or reporting, but we don't represent this service as autonomous AI voice outreach. | The dedicated cold-calling service is a dedicated full-time real estate caller, not an AI voice. We combine people, workflows, and technology. | Head H2 text verbatim (M15) |
| comp.security link | (no link) | Same words, now with the Get Started link | Head H7 list |
| mkt.multi reply + link | Set up campaigns around territories, property criteria, agent groups, or acquisition priorities. Multiple markets can be covered by adding dedicated callers, subject to onboarding and staffing availability. | We can design schedules for Eastern, Central, Mountain, and Pacific markets, subject to campaign setup, available data, and applicable rules. The team scopes more than one market with you. (+ form link) | Head H2 text verbatim (M9) |
| slot.team reply | Thanks, a team of {team}. Pricing follows the number of dedicated callers rather than headcount, so a good place to start is how many callers you'd want. | Thanks, a team of {team}. Cold calling is from $1,299 a month for one dedicated caller. A Managed Production Team has no flat price: the proposal defines roles and scope. | MINE: "Thanks, a team of {team}." + the head's price.team_size text (the old line said pricing follows callers, the M17 claim) |
| trust.samples reply + link | Ask our team for approved caller audio or sample workflows where available. Any real call recordings are shared only where legally permissible and appropriately authorized. | Our pages do not offer call samples. The Get Started form puts that request in front of the team. (+ form link) | Head H2 text verbatim (M8) |
| info.unpublished (new intent) | — | That is not on our pages. The Get Started form puts your question in front of the team. (+ form link) | Head H7 text verbatim (new intent for caller pay) |
| crm.data phrasings | — | added: who owns the leads you find, are the leads ours, do we keep the leads, do the leads belong to me, will the leads be mine, whose leads are they | CP3 rows; none equals a harness or eval input |
| start.begin phrasings | — | added: let's get this started, let's get the ball rolling, let's do this, count me in, i'm in, we're ready to move forward, ready to proceed, let's move forward | CP3 rows; none equals a harness or eval input |
| start.urgent phrasings | — | added: can we start on monday, we want to begin next monday, could we start this friday, we have to get started this week | CP3 rows; none equals a harness or eval input |
| human.talk phrasings | — | added: speak with your sales team, reach your sales department, sales team contact | CP3 rows; none equals a harness or eval input |
| info.unpublished phrasings | — | added: how much do you pay your callers, what do your callers earn, what is the hourly wage of a caller, how much does a caller make per hour, what are your reps paid, what's the pay for your callers, caller wages, what do your reps make | CP3 rows; none equals a harness or eval input |
| cues.ts (not words) | — | 7 keyword cues: a go-ahead ("let's do it", "ready to move forward", "like to hire a caller") lifts start.begin; a start date (Monday … this week) lifts start.urgent over how.timeline; "do I/we own … leads" lifts crm.data over svc.cold_lists; caller pay words lift info.unpublished; "let's get this going" is not small talk | Head CP3 rows; written with those rows in view, so rows 291 and 271 (held-out) passing is not held-out evidence |
| /api/public/site-helper | the old AI Advisor endpoint (unused since the browser engine) | removed (function, lib, knowledge build, tests); the path now answers 405 to POST, 404 to GET | Head CP3 ("an unused public endpoint is only risk"); nothing in the built site called it |
| get-started form after sending | scrollIntoView followed the page's smooth scroll, so the thank-you panel was sometimes still above the screen when measured (e2e A1 failed 2 of 2 on the first CP3 build, 1 of 3 on CP2) | scrollIntoView behavior "instant" (the code's own comment already said "no smooth scroll") | e2e A1; panel now lands at the same spot every run |

## 2026-11-25 16:15 · Advisor CHECKPOINT 4: SDK removal, links follow the service, pay questions, H1, H11, H9, H13, H14 (head hand-over)

Worktree commit 6638185 (branch design-lovable). Preview https://advisor-cp4.omnikom-live.pages.dev (deploy 09d0a956).

| Where | Before | After | Why / source |
|---|---|---|---|
| cmp.competitor reply | I can't compare named providers. I can tell you what Omnikom includes and how it's set up, so you can compare it yourself. | I can't compare us with other companies here. Our service is a dedicated full-time real estate caller from $1,299 a month, with calling technology, supervision and quality reviews, documented seller conversations, CRM handoff, and reporting. | Head H11 text verbatim |
| obj.tried_before (new intent, "Tried this before") | — | Fair concern. We don't guarantee leads, appointments or deals. What you get is a dedicated full-time caller with supervision and quality reviews, documented seller conversations, CRM handoff, and reporting. | Head H11 text verbatim; 8 own phrasings |
| Advisor's Get Started links | always /get-started?interest=production-team | follow the service the visitor named (cold calling -> ?interest=cold-calling); production-team only when no service is known | Head CP4 step 2 (test shown red first; e2e A8) |
| "To repeat:" prefix | added whenever the same answer came out twice | only when the visitor sends the same message again | Head H9 (tone rule T3) |
| "how much?" right after a service topic | base cold-calling price | that service's price reply (price.team or price.other_services, existing texts) | Head H9 |
| a bare number after "how many callers?" | asked again | fills the count (slot.callers, existing text) | Head H9 |
| a consent question after a recording question | other intents | the recording answer (comp.recording, existing text) | Head H9 |
| a message in Spanish | fallback or a wrong English intent | Omnikom works with US real estate markets, in English. For anything outside that, the team can answer at hello@omnikom.io. (who.international, existing text) + form link | Head H13 |
| long messages | matched on the first 300 characters | matched on the question sentences; past 300 characters the end is kept; team, market and CRM still read from the whole message | Head H14; no words changed |
| "is the dialer extra?" | price.hidden reply | price.dialer reply (CP3 text) | Head H14 (two-question rows) |
| caller pay in other words (compensation, pay level, income) | other intents | info.unpublished (CP3 text) | Head CP4 step 3 |
| phrasings | — | 115 added in our own words (106 H1, 8 obj.tried_before, 1 transaction-coordination holding phrasing); list in doc/decisions/advisor-cp4-phrasings.md; none equals a harness input; one is one word away: chat.confused "you lost me" ~ "you misunderstood me" | Head H1 (13:53 ruling: target, never training text) |
| cues.ts (not words) | — | pay words; H1 general rules (greeting, caller location, stage/phase); competitor names; tried-before; "hire myself" -> cmp.inhouse; "connect/integrate with <tool>" is not a comparison; "what do you need from me/us"; dialer extra cost | Written with the head's rows in view: those rows passing is not held-out evidence |
| @anthropic-ai/sdk | dependency | removed (package.json, bun.lock -15 lines, 0 added) | Head CP4 step 1; not wording |

## 2026-11-25 18:00 · Advisor CHECKPOINT 5: pay questions, per-caller price, tried-before, "you lost me", H1 rules (head CP5)

Worktree commits cd60e8d, 355ecc3, 57b4f6f, 18329bf (Advisor) and 1319c92 (form test only; branch design-lovable). Preview https://advisor-cp5.omnikom-live.pages.dev (deploy d8c429ac).

| Where | Before | After | Why / source |
|---|---|---|---|
| price.per_caller reply (visible) | The price is per dedicated caller per month. | The price is per dedicated caller per month, from $1,299 a month for one dedicated caller. | Head CP5 (b); $1,299 is C-15 APPROVED; "from $1,299 a month for one dedicated caller" is the form the H12 test allows. A second sentence with the two- and three-caller totals is in the library but the page drops it while seat totals (C-26) are PROPOSED. |
| price.base reply | already "Dedicated cold calling starts from $1,299 a month for one dedicated caller. Final scope, hours and data allowance are set in your agreement." | unchanged | Head CP5 (b): checked, now covered by a test |
| chat.confused example phrasing (never shown) | you lost me | that went over my head | Head CP5 (d): the old one was one word from a harness input |
| a pay-like question that falls to a choice menu | up to 3 options | the menu also offers "Not on our pages" (info.unpublished, CP3 text) | Head CP5 (a) |
| cues.ts (not words) | — | pay in verb and adjective forms (paying, underpaid, salaried, make good money, well-paid…); tried-before = any past vendor + any disappointment word; general rules for an exclusive area, what you won't take on, an existing client | Head CP5 (a)(c)(e) |

## 2026-11-25 18:30 · Advisor CHECKPOINT 6: services you do not provide or turn down; other agents nearby (head CP6)

Worktree commit c985253 (branch design-lovable). Preview https://advisor-cp6.omnikom-live.pages.dev (deploy 3b16beb1). No wording a visitor sees changed and no library phrasing was added. Only which existing answer a question reaches changed.

| Where | Before | After | Why / source |
|---|---|---|---|
| "which services do you not provide" and other negated provide/offer/handle forms | svc.overview (the list of services) | svc.not_offered (existing text) | Head CP6 |
| "what jobs would you turn down" and other turn down/decline/pass on forms | jobs.apply ("I don't have information on job openings…") | svc.not_offered (existing text) | Head CP6 |
| "other agents in my town get your callers too" and similar | a choice menu or svc.cold_dedicated | mkt.exclusive (existing text) | Head CP6 |

## 2026-11-25 19:10 · Advisor CHECKPOINT 7: exclusivity by structure, idioms for what we do not do, "what if you don't deliver" (head CP7)

Worktree commits bb1226c + 45bcf77 (branch design-lovable). Preview https://advisor-cp7.omnikom-live.pages.dev (deploy b8db22ac). No wording a visitor sees changed and no library phrasing was added. Only which existing answer a question reaches changed.

| Where | Before | After | Why / source |
|---|---|---|---|
| A rival or other agent/team/brokerage (any place or none: a 5-digit code, "two blocks over", "up the road") plus hire/get/use/sign up/sell to/serve aimed at you or your callers | a choice menu, or cmp.inhouse | mkt.exclusive (existing text) | Head CP7 (1) |
| "off the table", "out of bounds", "off-limits", "draw the line", "outside your wheelhouse" about what Omnikom does | a choice menu, how.omnikom_vs_you or trust.phone | svc.not_offered (existing text) | Head CP7 (2) |
| "what if you don't deliver / can't do the work / fail to produce / underdeliver / it doesn't work" | crm.handoff, svc.not_offered, trust.what, a menu or the fallback | res.guarantee (existing text, "No. Results depend on…") | Head CP7 (3) |

## 2026-11-25 19:58 · Advisor CHECKPOINT 8 (preview advisor-cp8, deploy 4e2f3461; worktree 679432b)

| What | Before (CP7) | After (CP8) |
|---|---|---|
| Visible answer wording | — | unchanged (no library text, no new phrasing; three rule changes in cues.ts only) |
| "will other agents in my zip code get your callers too" class | clarify menu (exclusivity tied with off-topic, both 1.00) | exclusivity answer |
| "do you cover my zip code" | off-topic reply ("That's outside what I can help with") | the markets answer (mkt.coverage) |

Details: doc/decisions/advisor-cp8-rules.md.

## 2026-11-25 21:39 · Advisor CHECKPOINT 9 (preview advisor-cp9, deploy acaedd30; worktree 7444483)

| What | Before (CP8) | After (CP9) |
|---|---|---|
| Advisor guarantee answer (res.guarantee), first sentence | "No. Results depend on market conditions, …" | "No fixed outcome is guaranteed. Results depend on market conditions, …" |
| Rest of that answer | — | unchanged |
| Site FAQ page answer to "Do you guarantee…" (src/lib/site-faqs.ts:106) | "No. Results depend…" | unchanged (it answers a yes/no question) |

Why: head 20:08, a bare "No." does not fit "what if you can't do the work". Source of the new sentence: CEO doc v2 line 315 (pricing small print, "No fixed outcome is guaranteed."), claims register C-33 (no-guarantee statements; PROPOSED, never tagged so never hidden; the same row as the old "No." sentence). Details: doc/decisions/advisor-cp9-rules.md.

## 2026-11-25 22:04 · Advisor CHECKPOINT 10 (preview advisor-cp10, deploy 6e45a1c0; worktree ed8f46a)

| What | Before (CP9) | After (CP10) |
|---|---|---|
| Visible answer wording | — | unchanged (three rule changes in cues.ts only) |
| "what if your callers can't get the job done" class | the job-openings answer | the guarantee answer (existing text) |
| "what if the callers don't perform", "what if your team can't get us any results", "what if nothing comes of it" | clarify menu | the guarantee answer (existing text) |
| "great job" / "nice job" | the job-openings answer | not the job-openings answer |

Details: doc/decisions/advisor-cp10-rules.md.

## 2026-11-25 22:36 · Advisor CHECKPOINT 11 (preview advisor-cp11, deploy fdf30be9; worktree 5ae7e09)

| What | Before (CP10) | After (CP11) |
|---|---|---|
| Visible answer wording | — | unchanged (rule changes in cues.ts and text.ts only) |
| "like what" | fallback | the example answer (existing text) |
| "what can I ask you" | fallback | the "I can answer questions about..." answer (existing text) |
| "wut" / "sorry, what?" | fallback / menu | the "Let me make it simpler" answer (existing text) |
| "what happens if the caller performs badly", "what if our rep does a poor job" | menu / how-it-works answer | the caller-quality answer (existing text) |
| "doing a lousy job" | the job-openings answer | not the job-openings answer |

Details: doc/decisions/advisor-cp11-rules.md.
