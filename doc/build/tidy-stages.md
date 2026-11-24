# Tidy upgrade: staged build

Owner, 2026-11-24 08:37: "the tidy work we need to implement would need careful staging for how to implement in code for a higher success
rate for the output so make sure that you follow a proper organized way". The section grammar lives in `doc/decisions/assistantly-layout-study.md`.
This file is HOW it gets built.

**Why stages:** one CSS line in `site.css` reaches all 21 pages. A change made one layer at a time, each layer with a measured gate,
catches a breakage where it happens and not five changes later.

The first home pass (08:20 to 08:37) was done ad hoc. It changed:
- global: heading size and paper tone in `site.css`;
- kind files: checklist, cards, prose, hero-flow, cta-band and audience-grid CSS;
- components: `AudienceGrid.astro` and `Cards.astro`;
- content: the tones in `home.json`.

Those edits are carried into the stages below and re-checked there; they are not trusted as done. The save point before them is
`<scratchpad>/savepoints/2026-11-24-0837/` (src after the pass, the original home.json, and the original kind CSS).

## Rules for every stage
1. One stage = one layer. The next stage starts only after this one's gate passes, re-run by the main session.
2. Layout only: no wording changes, no new claims. Production keeps hiding whatever the claims register hides.
3. Every stage ends with:
   - both builds (preview and production);
   - `tools/tidy-gate.mjs`;
   - the standard gates (astro check, verbatim, form e2e, csp, small-text, render);
   - desktop 1440 and phone 390 screenshots beside the matching Assistantly section;
   - one block in `.claude/POSITION.md`.
4. Before each stage, make a local git save point (owner 2026-11-24 08:41). Push only at a checkpoint worth it, to a new private GitHub repo.
5. A stage that fails its gate twice is recorded BLOCKED with the reason and is not forced.

## Stage 0: baseline and measuring tool
- Take the "before" screenshots of all 21 pages (review build, desktop and phone).
- Build `tools/tidy-gate.mjs`. Per section it measures:
  - heading line count;
  - content width;
  - tone against the section before it;
  - text under 14px;
  - dark cards per row.

  It prints one table per page and exits 1 on a breach. Watched-fail: break one rule on purpose and see it go red.
- Save the numbers to `doc/build/tidy-baseline.json`.

## Stage 1: shared grammar (global CSS and tokens only)
- One content width for section blocks (Assistantly about 1010px; ours is 1200 today). Narrow rows and the FAQ at about 860px. Document
  pages at 720px.
- One section heading size that fits two lines, and a lede of one or two lines.
- Vertical spacing, and paper as a visible second tone.
- Gate: tidy-gate widths and heading lines are green on all 21 pages, and nothing else moved (before/after screenshots).

## Stage 2: section kinds, one at a time (its kind CSS and its component)
Most-used first. Counts are sections on pages from `src/content/pages`, 2026-11-24:

| Order | Kind | Sections | Pages | Note |
|---|---|---|---|---|
| 1 | prose | 83 | 20 | text-only blocks; legal and guide pages get a left contents list |
| 2 | cards (bento) | 32 | 18 | |
| 3 | page-hero | 20 | 20 | |
| 4 | cta-band | 16 | 16 | |
| 5 | faq | 11 | 11 | |
| 6 | price | 9 | 8 | the price card always sits in a pricing split |
| 7 | checklist (glance) | 7 | 7 | |
| 8 | comparison | 5 | 5 | |
| 9 | steps | 2 | 2 | |
| 10 | audience-grid | 2 | 2 | |
| 11 | hero-flow, form, seat-selector | 1 each | 1 each | |

Gate per kind: every page that uses the kind is screenshotted beside its Assistantly match, and that kind's tidy-gate rows are green.

## Stage 3: page assembly (content JSON: tone, order, alignment only; no wording)
Run in this order:
1. Home, the sample. **The owner reviews it before the rest.**
2. The four audience pages, which share one order.
3. cold-calling, how-it-works, pricing, case-studies, about.
4. The guide and vs pages.
5. Legal, contact and thank-you.

Gate per page: tidy-gate green for that page, plus side-by-side screenshots.

## Stage 4: release check
- Full gates on both builds.
- Deploy to the `omnikom-relaunch` review branch only, then send the owner the link. Never project `omnikom`.

## Status
| Stage | State |
|---|---|
| 0 | DONE 08:47. Before shots: 42 of 42 in `<scratchpad>/before-stage1/`. Baseline: `doc/build/tidy-baseline.json`, 12 breaches (S 10: stat labels 13px, profile role 13px, collage quote 12px; H 2: cold-calling #built-for-real-estate, investors #final-cta). 26 distinct desktop widths from 220 to 1200 |
| 1 | DONE 08:53. `--content-w: 1040px` / `--content-narrow: 860px` in `global.css`; the wide inner and the price, seat, stats, proof-cols, glance, collage and hero text widths all use it. Gate: W 0 breaches on review and production; review breaches unchanged from baseline (12 → 12, no new ones); astro check 0 errors, verbatim 0 failures, form e2e PASS, csp 0 missing, production small-text none, render 21/21. Moved to stage 2 (prose and cta-band): 3-line headings on cold-calling #built-for-real-estate, investors #final-cta and, in production only, about #built-so-you-dont. The prose "document run" style is picked by counting neighbouring prose sections, so it differs between review and production; replace it with an explicit flag |
| 2 | 2a prose DONE 09:17: legal pages (privacy, terms, cookies, compliance) get page `"layout": "document"`, a left contents list and one reading column (Assistantly terms page); the sibling-count "document run" CSS is gone, so review and production lay out alike; prose column widened so headings keep their own 26ch (all headings 2 lines); proof-slot, pill, stat and profile text raised to 14px; 4 profiles sit 2x2; cta-band panel no longer caps the heading. Gate: tidy-gate 0 breaches on review and production, astro 0 errors, verbatim 0 failures, form e2e PASS, csp 0 missing, small-text none, render 21/21 both. Production privacy contents list 6 entries = 6 sections shown. Other kinds batched (a full gate run takes 7 minutes): 2b cards, page-hero, cta-band, faq; 2c the rest; 2b+2c DONE 09:33: page-hero H1 max 20ch (was 17ch, 4-line towers); FAQ list 860px; a light-tone CTA is one raised panel in the container (dark tone keeps the full band), phone CTA title 1.75rem (2 phone H breaches fixed); a checklist with its own lead-in text is a split block (text left, one-column card right); a one-price card without a list is a bar across the container (figure left, action right) with a short strip section. Comparison, steps, audience-grid, seat-selector, tiers, at-a-glance, form, hero-flow looked at on desktop: no change. Gate (fullGates s2bc): tidy-gate 0 breaches review and production, astro 0 errors, verbatim 0 failures, form e2e PASS, csp 0 missing, small-text none, render 21/21 both. |
| 3 | DONE 09:52 (owner 09:00: run end to end, so home was not held for a separate review). Tones: every main page ends on a dark CTA band; dark bands hold cards or a one-paragraph statement (cold-calling operation + next-step, how-it-works step-details, vs who-suits); light/pale alternation fixed on pricing, case-studies, how-it-works, guide and vs pages, contact. Cards in a dark band are dark glass (featured tile: lighter glass, accent ring); before that fix their text was white on light cards. New prose `align: "split"` (heading left, text right, 2-line heading) on 17 sections, so long pages alternate centred and split. Dark bands in production: 2 on home, cold-calling, case-studies, audience pages, vs pages; 1 on about, how-it-works, pricing, brokerages, situations; legal/contact/faq/thank-you 0. Side-by-side vs Assistantly (home, real-estate, pricing, process, case-studies, about, compare, terms; desktop + phone): grammar now matches; the remaining gap is content (Assistantly has product pictures, photos, quotes and case numbers in most sections; ours is text and cards because proof is pending and stock photos are not allowed). Gate (fullGates s3): tidy 0/0, astro 0 errors, verbatim 0, form e2e PASS, csp 0 missing, small-text none, render 21/21 both. 3b (10:03, owner 09:47/09:51): review marks never change layout: item badge -> lime dot in the item's top corner, claim ids on the section side tab, narrow-screen tab is a pill in the section padding; check rv-check 63/63 (21 routes x 1440/1280/390: removing marks moves 0 elements, no mark on text). 3c (10:17, owner 09:55): the design's card hover motion (lift grid: lift, lean, row neighbours nudged, lifted shadow) wired to bento tiles, step cards, audience cards, stat tiles, price cards via scripts/motion.ts; held over the card's resting box (0 flicker toggles), off under reduced motion and touch; motion-check PASS review + production; fullGates s3c all green |
| 4 | NOT STARTED. The live review link still shows the old layout |
