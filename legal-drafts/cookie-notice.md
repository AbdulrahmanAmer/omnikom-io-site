> **DRAFT - not legal advice.** Written by the site-legal skill on 2026-11-25 for [MISSING: business.legal_name - What is the exact legal name of the business, as registered with the state?] (public name Omnikom) from the facts in this file's Review notes (no facts.json yet). A licensed lawyer must read and approve it before it is published. Remove this box and the "Review notes" section only after that approval.

# Cookie Notice (version B)

Live on the preview at /cookies (`lovable-app/src/routes/cookies.tsx`, linked in the footer). The page text is the source;
this file holds the decision and the review notes.

## Decision: no cookie banner
No tracker on the build sets non-essential cookies or shares data for advertising, so no banner is needed; a short notice
page is enough [CHECK: lawyer].[^ca-ccpa-cookie-banner] Add a banner (and revisit this decision) before adding analytics,
ad pixels or chat widgets.

## What the build was measured to do
`deploy/e2e-form.mjs` step A7 opens home, Get Started (starts the spam check), Pricing, Privacy and Cookies in a clean browser
and fails if: the site sets a cookie of its own; anything is in localStorage; session storage holds keys other than
`omnikom-utm`, `omnikom-advisor-handoff` and the router's scroll memory `tsr-scroll-restoration-v…` (found by the first scan,
now listed in the notice as "Scroll positions"); or the browser loads a host other than challenges.cloudflare.com,
fonts.googleapis.com and fonts.gstatic.com. Its "SCAN" line lists every cookie seen, including Cloudflare's.

## Review notes (remove before publishing)
- **Facts this page relied on:** trackers_on_build = Google Fonts, Cloudflare Turnstile (from the A7 scan of the local build,
  2026-11-25; the live preview is scanned again after deploy, since Cloudflare's edge can add cookies a local run cannot see).
- **Open questions:** [CHECK: whether to self-host the two typefaces, which would remove Google from the list; no visible change].
  Effective date to be confirmed.
- **Sources:** Google Fonts privacy FAQ, https://developers.google.com/fonts/faq/privacy ("does not set or log cookies"; receives IP,
  URL, user agent, referer) (read 2026-11-25). Cloudflare Cookie Policy, https://www.cloudflare.com/cookie-policy/ (bot and challenge
  cookies such as __cf_bm and cf_clearance, classed as strictly necessary) and Turnstile Privacy Addendum,
  https://www.cloudflare.com/turnstile-privacy-policy/ (read 2026-11-25).

[^ca-ccpa-cookie-banner]: CA-CCPA-COOKIE-BANNER and CA-CALOPPA-CONTENT, site-legal references/rules-california.md (decision D10).
