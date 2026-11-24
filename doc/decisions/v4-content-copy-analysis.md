# Analysis: "Omnikom Website Content Copy" v4.0 (email, 2026-11-24)

Source: `doc/Omnikom Website Content Copy.eml`. From Dave Hany to amer@omnikom.io, Tue 24 Nov 2026 04:20 +0200, subject "Re: Omnikom Website Content Copy".
Title inside: "Version 4.0 — Managed Real Estate Production Teams". The owner says it is AI-generated: a wording direction, not finished copy.
**The email is cut off.** Both the text and the HTML parts end mid-checklist at "Approve historic". The rest of the publishing checklist is missing.

Status: the owner has not ruled. Nothing on the site has been changed from this email yet. The two CEO docs stay the copy source until the owner says otherwise (CLAUDE.md).

## The one big thing it changes

v4 turns Omnikom from **a cold-calling service** into **a "production department" with four services**: cold calling, ISA follow-up, marketing execution and transaction administration.
- New H1: "Your Real Estate Production Department. Fully Managed."
- Cold calling becomes the "secondary entry product".
- It brings a new URL tree (`/solutions/*`, `/who-we-help/*`, `/results`, `/get-started`) and a "Managed Production Team" with no price.

This is a business decision, not a wording one. Two facts decide it:

1. **Does Omnikom sell ISA, marketing and transaction support today,** with real staff and process? If not, publishing them advertises services we cannot deliver. That breaks v4's own rule 5 and our "never invent" rule. UNKNOWN: owner question.
2. **What people search for (PEWP research, `doc/decisions/search-data.md`).**
   - The buyer phrases are "cold callers for real estate" (score 87, in 333 suggestion lists), "cold calling services real estate" (86.7, 320) and "real estate cold caller" (85.5, 264).
   - ISA phrases are mostly people asking what an ISA is ("real estate isa meaning", 70.2, 23 lists), not people hiring one.
   - "Production department" and "production team" have no captured demand.
   - Marketing support and transaction coordination were not researched. Their demand is UNPROVEN. A PEWP research run can measure it if expansion is approved.

**Recommendation:** keep cold calling as the front door: the H1, home title and URLs we have now carry the main search phrase. Use v4's own Section 5 ("Start With One Dedicated Caller. Grow Into a Full Team.") as the bridge. If the owner confirms the other three services are real, add them as a second layer:
- one Production Team page plus three service pages under `/solutions/`;
- researched first, then built in the same design.

Do not swap the whole site to the production-department message: the search data does not support it, and it would push the one proven offer ($1,299 caller) into second place.

## Part by part

| v4 part | Verdict | Why |
|---|---|---|
| A. Seven copy boundaries (no brokerage claims, no CRM claims, no guaranteed counts, no exclusivity, no unapproved proof, no unrestricted automated calling/SMS, no internal economics) | ADOPT as rules | They match the claims register and brief §16. Checked our 21 pages: no "no setup fee", "cancel anytime", "no minimum", "24/7" or exclusivity promise; every "guarantee" mention is a "we do not guarantee" answer. The setup-fee FAQ is neutral and claim-gated (C-08). |
| A. Positioning "Production Department", four services | HOLD (owner) | See above. Needs a yes or no on whether the services exist, then research. |
| A. CTAs "Build My Team" / "See How It Works" | Already in place | Same as the built site. |
| A. "Hire a Caller", "Book a Production Call" | ADAPT / HOLD | "Hire a Caller" fits the cold-calling pages. "Book a Production Call" needs a booking tool, which we do not have (it ties to the future auto-booking). |
| B. New URL tree (`/solutions/...`, `/who-we-help/...`, `/results`, `/get-started`) | REJECT for existing pages | Our URLs match the searched phrases, and the redirect map is built on them. Renaming adds redirect hops for no gain. New service pages, if approved, can live under `/solutions/`. |
| C. Home sections 2, 6, 8, 9 (problem, "Not Just People. A Managed Operation.", 4 steps, "Know What's Happening Across Your Pipeline") | ADAPT (wording ideas) | Strong lines that fit cold calling once the ISA, marketing and TC words are removed. They overlap with what the CEO docs already gave us, so treat them as proposals, not replacements. |
| C. Section 10 proof rule ("if no approved proof, short section without cards") | ADOPT | This is exactly our production behaviour: unapproved proof is hidden. |
| F. Cold Calling page bullets and "Client note" | ADOPT (small) | Same list as ours. The note "No fixed lead or closing count is guaranteed. Owner outreach is subject to applicable telemarketing, privacy, and contact restrictions." is a good safety line. |
| G–I. ISA, Marketing, Transaction pages | HOLD (owner) | Only if the services are real. Transaction support also needs its licence boundary line (v4 has a good one). |
| J. How It Works "What Your Team Owns vs. What Omnikom Owns" | Already in place | Our "Who Does What?" table covers it. |
| K. Who We Help pages | ADAPT | Our four audience pages exist. A few lines are better than ours, e.g. "Keep Your Acquisitions Team Focused on Deals, Not Dialing." and the brokerage "Keep control over / Let us help with" split. |
| L. Pricing: Option 1 $1,299 | Already in place | Same offer, and claim-gated until approved. |
| L. Pricing: Option 2 Production Team, "tailored", no price | HOLD (owner) | Only with the four-service decision. v4 itself says never invent a price for it. |
| M. Results fallback "Want to See How Our Team Would Work With Yours?" | ADOPT (proposed) | Better than an empty proof page in production. Use it on `/case-studies/` while proof is unapproved, with the CTA pointing to the contact form (no booking tool yet). |
| N. About | ADAPT | "We started with hands-on outbound operations and seller prospecting" is a good honest origin line. The proof strip (4 years / 100+) is already claim-gated. |
| O. Form | Mostly KEEP ours | v4 makes company and a consent box required. A required consent box conflicts with "consent is not a condition of purchase", so keep the four optional boxes. A required company field adds friction. The service multi-select only makes sense if the four services exist. Worth taking: the market label "including state and counties". |
| O. "No invented TCPA or SMS consent language" | Already handled | Our consent wording was drafted at the owner's request and is labelled for lawyer approval before launch. Production must not go live without that review either way. |
| O. Success state "Thanks—Your Request Is In." | Already in place | Our /thank-you/ H1 is "Your Request Is In." |
| P. FAQ | ADOPT (proposed), several answers | Add or merge: "Will your callers work only in our counties?" (exclusivity: important), "Do you handle contracts and real estate negotiations?", "How quickly can we get started?", "What about privacy and compliance?". "Do you cover the entire United States?" (four time zones) is a new claim and goes in the claims register as PROPOSED. |
| Q. Hero options and banners | ADAPT | Option B "Your Team Closes Deals. We Help Keep the Pipeline Moving." fits cold calling and could be tested against the current hero. Banners are good small-surface lines. |
| R. Design notes ("premium", "clean", white space) | IGNORE | The design is locked in the design farm. Its imagery rule (no robots, fake dashboards or AI graphics; real staff photos only with permission) already matches ours. |
| R. CMS and admin pricing toggle | OUT OF SCOPE now | Static site. The claims register plus a rebuild does the same job (that is the go-live switch). |
| R. SEO requirements, no mass redirect to Home | Already in place | Matches brief §5 and `migration/redirect-map.md`. |
| R. Footer disclaimer "Omnikom provides operational support services. Licensed real estate activities, legal services, and transactions remain the responsibility of the appropriate licensed or authorized professionals." | ADOPT (proposed) | A good legal safety line. The footer contact slots (verified email, phone, address) match our open legal fill-ins. |
| S. Publishing checklist | ADOPT as checklist, but INCOMPLETE | Cut off at "Approve historic". Ask Dave for the rest. |

## What I need from the owner

1. Are ISA follow-up, marketing support and transaction administration real services today, or a future plan?
2. Approve the small safe adds marked ADOPT (proposed): footer disclaimer, results fallback, 4–5 FAQs, cold-calling client note, form market label.
3. Ask Dave for the end of the publishing checklist.
