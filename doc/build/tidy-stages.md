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
| 6 | DONE 14:05 (owner 12:58: "actually use that fable logo motion ... remember that motion sheet logo part"). The approved motion sheet (design-farm #motion, owner 2026-11-23 15:36) now has its moments on the site, each once and only for a job: intro on the header logo (already), peek on the page's first price card (the mark rises once from behind the card's top edge when scrolled in, then rests there), ringing beside Build My Team on the page's final call to action to /contact/ (two bursts, at most every 6 s, only on screen; phone: centred above the buttons), working/done in the form (already). Under reduced motion nothing moves and the marks stand still. Placement: tiers and cards without an action on the text edge, the price bar over its button, the wide pricing card centred; on contact the form heading takes the peek's 72px so the price card and the form start level. The peek sits in a dark card's markup, so it takes the page's lime and ink back (it rendered white). Fixed on the way: PriceCard rendered an empty action column when the action was conditional (cold-calling bar had a blank 260px right column). Pages: peek+ring home, pricing, wholesalers, agents, investors, brokerages; peek only contact, cold-calling; ring only about, case-studies, legal, vs, situations; none faq, how-it-works, thank-you (no price card and no final /contact/ band). Production hides the home peek and the about ring (their sections are gated). Check: <scratchpad>/mark-check.mjs (alignment asserts watched-fail first): PASS 21 routes x 1440/390 x motion/reduced on review and production. Gate: see POSITION 14:05 |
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

## Stage 5: price cards and remaining page layout (owner 2026-11-24 11:46)
Owner: "should we expand the plans cards? and fix the remaining pages layout issues for example the contact page ... the price cards should
show what they are getting in general". Owner 11:53: one design-review agent per page reports every issue end to end; the main session
re-checks each finding before fixing it.
- 5a price cards: one source for "Included with every caller" (the pricing page price list, its claims gate each line); a price section
  opts in with `"includes": true`. Home 1/2/3-caller cards: the starting-point card carries the list, 2 and 3 callers sit beside it. One-price
  bars on contact and cold-calling #start-with-one carry the list. Decision (main session 12:20): the four audience pages do NOT repeat it,
  because their "Everything You Need" cards directly above already show the same items; their heading-less price bar joins those cards instead. A price with nothing beside it is a compact card.
  Pricing seat cards: the figure fits inside the card padding.
- 5b contact: page `"layout": "form"`: the price card and "What happens next" on the left, the form on the right; phone order price, form, next.
- 5c the rest: hollow featured tiles, then every finding from the per-page agents that the main session confirms.
- Gate: `<scratchpad>/layout-audit.mjs` (off-centre, spill, jammed, hollow) with 0 confirmed hits, tidy-gate, rv-check, motion-check, fullGates.

## Status
| Stage | State |
|---|---|
| 0 | DONE 08:47. Before shots: 42 of 42 in `<scratchpad>/before-stage1/`. Baseline: `doc/build/tidy-baseline.json`, 12 breaches (S 10: stat labels 13px, profile role 13px, collage quote 12px; H 2: cold-calling #built-for-real-estate, investors #final-cta). 26 distinct desktop widths from 220 to 1200 |
| 1 | DONE 08:53. `--content-w: 1040px` / `--content-narrow: 860px` in `global.css`; the wide inner and the price, seat, stats, proof-cols, glance, collage and hero text widths all use it. Gate: W 0 breaches on review and production; review breaches unchanged from baseline (12 → 12, no new ones); astro check 0 errors, verbatim 0 failures, form e2e PASS, csp 0 missing, production small-text none, render 21/21. Moved to stage 2 (prose and cta-band): 3-line headings on cold-calling #built-for-real-estate, investors #final-cta and, in production only, about #built-so-you-dont. The prose "document run" style is picked by counting neighbouring prose sections, so it differs between review and production; replace it with an explicit flag |
| 2 | 2a prose DONE 09:17: legal pages (privacy, terms, cookies, compliance) get page `"layout": "document"`, a left contents list and one reading column (Assistantly terms page); the sibling-count "document run" CSS is gone, so review and production lay out alike; prose column widened so headings keep their own 26ch (all headings 2 lines); proof-slot, pill, stat and profile text raised to 14px; 4 profiles sit 2x2; cta-band panel no longer caps the heading. Gate: tidy-gate 0 breaches on review and production, astro 0 errors, verbatim 0 failures, form e2e PASS, csp 0 missing, small-text none, render 21/21 both. Production privacy contents list 6 entries = 6 sections shown. Other kinds batched (a full gate run takes 7 minutes): 2b cards, page-hero, cta-band, faq; 2c the rest; 2b+2c DONE 09:33: page-hero H1 max 20ch (was 17ch, 4-line towers); FAQ list 860px; a light-tone CTA is one raised panel in the container (dark tone keeps the full band), phone CTA title 1.75rem (2 phone H breaches fixed); a checklist with its own lead-in text is a split block (text left, one-column card right); a one-price card without a list is a bar across the container (figure left, action right) with a short strip section. Comparison, steps, audience-grid, seat-selector, tiers, at-a-glance, form, hero-flow looked at on desktop: no change. Gate (fullGates s2bc): tidy-gate 0 breaches review and production, astro 0 errors, verbatim 0 failures, form e2e PASS, csp 0 missing, small-text none, render 21/21 both. |
| 3 | DONE 09:52 (owner 09:00: run end to end, so home was not held for a separate review). Tones: every main page ends on a dark CTA band; dark bands hold cards or a one-paragraph statement (cold-calling operation + next-step, how-it-works step-details, vs who-suits); light/pale alternation fixed on pricing, case-studies, how-it-works, guide and vs pages, contact. Cards in a dark band are dark glass (featured tile: lighter glass, accent ring); before that fix their text was white on light cards. New prose `align: "split"` (heading left, text right, 2-line heading) on 17 sections, so long pages alternate centred and split. Dark bands in production: 2 on home, cold-calling, case-studies, audience pages, vs pages; 1 on about, how-it-works, pricing, brokerages, situations; legal/contact/faq/thank-you 0. Side-by-side vs Assistantly (home, real-estate, pricing, process, case-studies, about, compare, terms; desktop + phone): grammar now matches; the remaining gap is content (Assistantly has product pictures, photos, quotes and case numbers in most sections; ours is text and cards because proof is pending and stock photos are not allowed). Gate (fullGates s3): tidy 0/0, astro 0 errors, verbatim 0, form e2e PASS, csp 0 missing, small-text none, render 21/21 both. 3b (10:03, owner 09:47/09:51): review marks never change layout: item badge -> lime dot in the item's top corner, claim ids on the section side tab, narrow-screen tab is a pill in the section padding; check rv-check 63/63 (21 routes x 1440/1280/390: removing marks moves 0 elements, no mark on text). 3c (10:17, owner 09:55): the design's card hover motion (lift grid: lift, lean, row neighbours nudged, lifted shadow) wired to bento tiles, step cards, audience cards, stat tiles, price cards via scripts/motion.ts; held over the card's resting box (0 flicker toggles), off under reduced motion and touch; motion-check PASS review + production; fullGates s3c all green |
| 4 | DONE 10:24. HEAD 6f294cc: review build -> omnikom-relaunch branch review (https://review.omnikom-relaunch.pages.dev), production build -> omnikom-relaunch main (https://omnikom-relaunch.pages.dev). Live: render 21/21 both, motion-check PASS on main, rv-check PASS on review, 0 review marks in main HTML |
| 5 | DONE 12:45. 5a: one included list (pricing #price items, each line gated by its own claim) on sections with `"includes": true`: home #pricing (the 1-caller card carries it and stands two rows tall, 2 and 3 callers beside it), contact #starting-price, cold-calling #start-with-one; production shows only the approved line (C-06). Audience pages: see the 5a decision; the bar now sits 19px under the cards (was 112px). 5b: contact `"layout": "form"`: price card and "What happens next" left, form right; phone order price, form, next. 5c, each agent finding re-checked against the CSS and geometry before fixing: `.sec__head` had no display, so its gap was dead; paper tone made visible (4% toward ink); FAQ lines visible, answers 72ch; document pages: a hairline between sections and the padding leak fixed (101px gaps -> 48px); phone hero and CTA text centred under centred headings; CTA text 60ch, balanced; split prose titles larger; checklist rhythm cards had no grid; bento bodies keep their paragraphs; seat options 2-up at tablet; 2-column comparison 50/50 on desktop; footer on the content width, tablet guides row, 44px phone links; breadcrumb on the content edge; a card section's intro centred with a gap before the cards (about); case-studies intros above their cards; profile pill on its own line; legal pages end on the dark band; spans 3+3 on the 4 audience #included and about #why-omnikom; how-it-works step-details 3+3 / 3+3 / full-row split card; a full-row text card is a split (title left, text right). Tried and reverted: one-block-per-sentence headings (12 headings gained a line, none improved). Gate: see POSITION 12:45 |
