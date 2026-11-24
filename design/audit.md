# Design audit: omnikom.io relaunch (review build)

Written by the main session, 2026-11-24 07:20 (+02:00). Build: preview build deployed to Pages project `omnikom-relaunch`
(https://omnikom-relaunch.pages.dev, alias https://review.omnikom-relaunch.pages.dev), deployment fe60c3c4 / 8ed42daa.
Reference: the approved design page `localhost:5191/?recipe=omnikom-signal&hero=c3#assistantly` (desktop 1440 + phone 390).

## sections

Scores are 1-10 against the same section of the design page, judged from side-by-side shots (`pair.mjs`, ours left, design right).
A score under 7 is redone. Only the home page and the /pricing/ price block were scored section by section; the other 19 pages
were checked by full-page sheets at 1440 and 390 plus `page-audit.mjs` (42 page views, 0 issues). Their section scores are UNPROVEN.

| Section (home unless named) | Laptop | Phone | Worst problem found | Fixed |
|---|---|---|---|---|
| hero | owner-approved (centred) | owner-approved | none open | n/a |
| why (problem rows, dark band) | 9 | 9 | heading too small (52-char rule) | yes |
| operation (bento, 7 tiles) | 8 | 7 | heading centred instead of start-aligned; item chips too heavy | yes |
| see the people (profiles) | 9 | 9 | none open | n/a |
| how it works (steps) | 9 | 9 | none open | n/a |
| audiences (chip picker) | 7 | 7 | chips 35px tall, under the 44px tap size | yes (44px) |
| problem (quote collage) | 8 | 8 | heading too small | yes |
| pricing (cards) | 9 | 9 | heading too small | yes |
| FAQ preview | 9 | 9 | none open | n/a |
| final CTA | 9 | 9 | none open | n/a |
| footer | 8 | 8 | column labels 13px | yes (14px) |
| /pricing/ price block | 8 | 8 | button floated mid-card | yes (grid rows) |

## layering

Shots: `verify/main/layer-{home,contact}-{d,m}{0,25,50,75,100}.png` (scratchpad), taken 06:22 on the build before the gap-note
rewrite; layering (what sits on top of what while scrolling) is unchanged since.

- home 1440 0%: ok, header pill over the hero, nothing covered.
- home 1440 25%: ok, header over the dark band; content passes under it cleanly.
- home 1440 50%: ok, header over the proof cards; cards pass under it.
- home 1440 75%: ok, pricing heading clear of the header.
- home 1440 100%: ok, final CTA and footer; the header covers the top line of the CTA heading only while it scrolls under (sticky header, expected).
- home 390 0-100%: ok at every stop; review side tabs ("New copy", "Proposed C-..") touch card edges at 50% and 75% (review build only; production removes them).
- contact 1440 0-100%: ok; form, consent boxes and slots pass under the header; nothing fixed covers a field.
- contact 390 0-100%: ok; consent boxes and fields fully visible at every stop.

## gates on this build (main session re-ran each)

| Check | Result |
|---|---|
| preview build (`locked-build.sh main`) | LOCKED_BUILD_EXIT=0 |
| production build (`node scripts/build.mjs production`) | exit 0, 22 pages, 8 CSP hashes |
| astro check | exit 0, 0 errors, 0 warnings |
| verbatim-check | exit 0, 0 failures, 566 NEW COPY strings, 34 allowlisted |
| form e2e (`e2e-form.mjs --no-real`) | RESULT: PASS (0 failures) |
| review marks in the production build (attribute-level grep) | none found (rg exit 1) |
| text under 14px, production, 21 routes x 1440 + 390 | none (was 10 kinds; fixed in site.css + comparison.css) |
| A2 gate, production build | 153 checks, 18 failures, all CSS weight (below) |
| PEWP writing gate, 21 routes + live URL | 5 PASS, 2 FAIL (WG-1, WG-2) |
| live check (every route, 404, robots, sitemap, llms.txt) | exit 0, all OK, noindex + CSP on every page |
| render gate (live) | exit 0, no uncaught errors |
| page audit (live, 42 page views) | 0 issues |

Open, before go-live (not blocking the review link):
- WG-1: inline CSS up to 14.5 KiB gzip; limit 14 KiB. WG-2: unused CSS up to 11.1 KiB gzip per page; limit 8 KiB.
  Both were already failing before 2026-11-24 (14782 bytes on the home page in earlier runs). Fix = critical CSS inline, the rest
  deferred (`stages/build.md` WG-1), then a fresh side-by-side pass, since it touches every page.
- DSN-001..011 (design tells): BLOCKED: the runner `tools/audit/run.mjs` named in `stages/design.md` exists nowhere on this
  machine (searched the PEWP skill, the shipgate repo, D:/Omincom, C:/Users/DELL/.claude, E:). Unblock: restore `tools/audit` or name its path.
- Real phones, Safari and Firefox: UNPROVEN (Chromium only).
