# Full-draft contract (main session, 2026-11-24 05:30)

## The goal (owner's words, 2026-11-24 05:38, the one line every builder works to)
**One review link to the whole website: every page in the approved design-page look, filled with the real content from both
docs, a working contact form with the consent boxes, and anything still to be supplied shown as a labelled slot with a small
side badge, ready for the owner to share with the team.**

## The bar (your task is done only when ALL of these are true; the main session re-checks every one)
1. **Looks like the design page.** Every section you own, on every page that uses it, in the preview build: a screenshot at
   1440 and at 390 beside the matching reference section looks like the same design (layout, type sizes, spacing, surfaces,
   tones). Score each section 1-10 honestly; anything under 7 you redo before you report. Green checks alone are not done.
2. **Nothing looks broken, empty or dummy.** No blank boxes, no plain text walls where the design page has a composition, no
   cut-off text, no overlaps, no sideways scroll at 390, nothing hidden by a reveal animation that never fires.
3. **Real content only.** Words come from both CEO docs (and PEWP research for the search pages); anything missing is a designed,
   labelled slot with the subtle side badge. Nothing invented: no testimonials, logos, numbers, names or call samples.
4. **Production stays safe.** `node scripts/build.mjs production` still hides unapproved claims and every placeholder slot.
5. **Checks pass, run by you:** your build exits 0, `npx astro check` 0 errors, `node tools/verbatim-check.mjs` 0 failures;
   agent D also: the form e2e PASS.
6. **Finish the whole scope.** Do not stop at "mostly done" or hand back a part. If something truly blocks you, report
   `BLOCKED: <what> : <what would unblock it>` and finish everything else.
7. **Report** (in your final message): files changed, every command with its exit code, the screenshot pairs (paths) with
   their scores, a short honest self-critique, and an UNPROVEN list.

## The owner's earlier words (2026-11-24 05:21)
"I want a final full draft of the whole site that can go live... anything that needs filling can be filled afterward but I can't
share this to the team to review." The REVIEW build (`npm run build:preview`, dist-preview) must be a complete site the team can
review: every page fully designed in the design-farm look, real content from both CEO docs, and anything still missing shown as
a designed, clearly labelled slot. No section may look broken, empty or like a dummy.

## The look to match (the only design reference)
- Design page: http://localhost:5191/?recipe=omnikom-signal&hero=c3#assistantly (the design-farm playground; it is running).
  Source: C:/Users/DELL/Documents/Omnikom/design-farm/playground/pages/Assistantly.tsx + Assistantly.css, composed from
  design-farm/ui/components/marketing/{Site,Features,Proof}.{tsx,css}.
- Reference screenshots of each design-page section (1440 wide): C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/verify/cmp/pg-NN.png
  (pg-02 why band, pg-04 bento, pg-06 people, pg-14 steps, pg-16 quote collage, pg-23 pricing, pg-25 FAQ, pg-27 final CTA,
  pg-28/29 footer; open the others too, the numbering is the order on the page).
- RULE: port the markup and CSS into Astro components: same class names, same CSS (it uses the --ds-* tokens the site
  already has). No React, no client framework, nothing imported from design-farm at build time (copy into site/).
  Never edit anything under design-farm. Reference images in ref/ or design-farm/refs/ are never copied into site/.
- "Ready" means: a screenshot of our section beside the reference section looks like the same design (layout, type sizes,
  spacing, surfaces, tones), at 1440 and at 390. Green checks alone are not ready (owner, 2026-11-24).

## Where the parts go
- Library: site/src/components/df/<Name>.astro, one per design-farm export (SiteSection, SectionHeading, Hero, Actions,
  Columns, Wordmark, ProblemRows, BentoGrid, BentoTile, ChecklistPanel, TagRow, TimelineTrack, StepFlow, ProofSlot, StatTiles,
  LogoStrip, ProfileCard, ProfileRow, ProofBox, QuoteCollage, PriceCard, Accordion).
- CSS: site/src/styles/df/site.css (agent A), features.css (agent B), proof.css (agent C), and site/src/styles/df/index.css
  (agent A) that @imports the three; agent A imports index.css once in the base layout.
- The section renderers in site/src/components/sections/*.astro are rewritten to render with the library (table below).
  Keep their claim behaviour exactly: items/sections whose claims are not APPROVED/REWORDED are hidden in production and
  marked is-proposed in preview (use the existing gate()/items helpers in site/src/lib/claims.ts and lib/items.ts).
  Production must still look intentional when claims hide tiles (a bento with one tile re-flows; never a hole).

## Content fields (already in site/src/lib/schema.ts; do not edit schema.ts, ask the main session)
- section: kind, id, h1, h1Text, eyebrow, heading, stepsHeading, lede, body[], items[], cta, secondaryCta, microcopy, claims[],
  tone ("default" | "band" dark | "paper"), variant (string, see table), copy ("new" = words not from the CEO docs).
- item: title, body, href, claim, label (small label above), tags[] (TagRow chips), list[] (ChecklistPanel lines),
  meta (short line under the title), span (bento columns of 12), tone ("inverse" = dark tile), status (proof-slot status).
- Every visible word comes from the page JSON. Components hold no copy of their own except accessibility text and the
  preview-only slot labels. Never invent testimonials, names, logos, numbers, call samples.

## Kind -> design-farm composition
| kind / variant | renders as | agent |
|---|---|---|
| section shell + headline | SiteSection + SectionHeading (centred, display size, mono letter-spaced eyebrow), tones band/paper | A |
| page-hero | Site Hero composition (the inner-page heroes must be as strong as the design page's opening) | A |
| prose (default) | SectionHeading + body (reading width) + Actions | A |
| cta-band | the design page's centred final CTA | A |
| header / footer | SiteHeader (sticky, condenses into a floating pill on scroll) / SiteFooter (dark, tagline) | A |
| cards | BentoGrid of BentoTile (span, label, tags->TagRow, list->ChecklistPanel, tone inverse) | B |
| checklist | ChecklistPanel; with no heading (trust strip) a TagRow-style strip | B |
| steps | StepFlow | B |
| audience-grid | the design page's audience treatment (find it in Assistantly.tsx) | B |
| prose variant "problem-rows" | ProblemRows (the dark "Why Omnikom" band) | B |
| price | PriceCard row (first tier inverse, "Starting point" style), fine print, Actions | C |
| seat-selector | restyled in the PriceCard language | C |
| faq | Accordion (details/summary, no JS) | C |
| comparison | a table in the design-farm language | C |
| gap | preview only: a designed ProofSlot that says what is pending and who supplies it; production: nothing | C |
| prose variant "quote-collage" | QuoteCollage: heading + body + CTA; quote cards are ProofSlots in preview only | C |
| prose variant "profiles" | ProfileRow of ProfileCard proof slots (preview only) + body + CTA | C |
| form | consent boxes + design-farm form look | D |

## Review badges (owner, 2026-11-24 05:25): subtle, on the side
The PROPOSED claim tags, the NEW COPY tag and similar review marks must not eat the visual. Each is a SMALL tab attached to the
left (or right) edge of its section or card, shaped like the curved side rail of the design-farm dashboard
(http://localhost:5191/ , the rail on the left edge with stacked icons: a narrow tab bulging out of the edge). Its contents
are stacked top to bottom, each short line horizontal and readable (e.g. "Proposed" / "C-07" / "C-15"), never one long
left-to-right line across the section and never rotated text. Muted colours, small type (12-13px), outside the content
flow (absolute, in the gutter), never covering words. Preview only; production renders none. Agent A builds it in the
section shell; agents B and C use the same component for item-level marks.

## Rules every agent follows
- Read first: E:/omnikom.io new website/CLAUDE.md, this file, the design-farm files for your parts, the current renderers you own.
- Own only the files in your brief. Do not edit any other file; if you need a change elsewhere, write it in your report.
- Never deploy, never git commit or push, never touch design-farm, never edit omnikom-paper.css / omnikom-night.css.
- No new npm dependencies.
- Build: `bash "C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/locked-build.sh" <your tag>` (one build at a time; copies the preview build to
  C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/agents/<tag>/dist). If the build fails in a file you do not own, wait 2 minutes and retry once; report it.
- Serve: `node "C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/serve-static.mjs" "C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/agents/<tag>/dist" <your port>` (run in the background).
- Shots: `node "C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/sections-map.mjs" http://127.0.0.1:<port>/<path> "C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/agents/<tag>/shots/<name>" ".sec, footer, header"`
  (1440); prefix `W=390` for phone. Then Read the PNGs and the matching reference pg-NN.png and compare.
- Checks before reporting: `cd site && npx astro check` (0 errors) and `node tools/verbatim-check.mjs` from the repo root (0 failures).
- Report (your final message): files changed; each command with its exit code and last lines pasted; for every section you
  own, our shot path + reference shot path + what still differs; a written self-critique (what a designer would cut);
  an UNPROVEN list; then a line starting MEMORY: with anything the next session must know.
