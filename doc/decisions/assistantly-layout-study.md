# Assistantly layout study (2026-11-24, main session)

Owner 08:00: "the layout we have right now is not up to par with assistantly for some of the sections; a lot of things read really
scattered or not organized". Measured with the review build (owner 08:09: "we run on the full one with the parts that are not decided yet").

## Method
- Assistantly: 20 pages, one per template plus every unique page (sitemap: 57 non-blog pages), desktop 1440 and phone 390, 4 s apart.
  Full-page shots + per-section structure in `ref/assistantly/scan-2026-11-24/` (internal study, never shipped).
- Ours: the same scanner (`scratchpad/layout-scan.mjs`) on the review build, 21 routes.
- Per section: heading size and alignment, content width and left edge, columns, cards, media side, words.
  "Text only" = no card, no picture, no columns. The dark/split counters of the scanner proved unreliable and are not used.

## Numbers (desktop)
| Page | Sections | Text-only | Heading px | Width kinds | Cards |
|---|---|---|---|---|---|
| / | 11 | 3 | 52-90 | 5 | 20 |
| /about-us | 8 | 1 | 44-80 | 5 | 12 |
| /industries/real-estate | 14 | 2 | 52-76 | 7 | 22 |
| /pricing | 8 | 3 | 52-78 | 4 | 11 |
| /process | 9 | 1 | 52-88 | 5 | 15 |
| **ours** | | | | | |
| /about/ | 11 | 10 | 36-80 | 5 | 0 |
| /cold-calling/ | 9 | 4 | 68-68 | 6 | 5 |
| / | 11 | 2 | 68-72 | 8 | 24 |
| /how-it-works/ | 8 | 2 | 30-80 | 7 | 9 |
| /pricing/ | 8 | 6 | 68-80 | 7 | 1 |
| /real-estate-agents/ | 8 | 3 | 30-80 | 5 | 2 |
| /situations/wholesalers-who-need-more-motivated-seller-conversations/ | 9 | 7 | 68-80 | 6 | 1 |
| /vs/cold-calling-vs-direct-mail-for-real-estate-seller-leads/ | 9 | 6 | 68-80 | 6 | 1 |

## What makes Assistantly read as organized
1. Every section = small label, a 2-line heading at one size, one short line under it, then ONE block (cards, checklist card, timeline, table or quote).
   Text-only sections are rare (2 of 14 on their real-estate page).
2. Two compositions only: centered (heading on top, block below) or split (text + checklist + button left, one card right). They alternate.
3. One container: every section's content starts and ends on the same edges. Long text and FAQ use one narrower column.
4. Background rhythm: white, pale grey and a dark green band, used 2-3 times per page; a dark band always holds cards or a quote.
5. In a card grid exactly one card is dark (the featured one).
6. The price always sits inside a pricing section with its explanation beside it.
7. Pages of one kind share one order (their industry pages are near-identical: hero split, logos, problem grid, ROI card,
   "if one of these is true" checklist, quote band, roles tabs, what we touch / don't, file timeline, talent, quotes, form, FAQ, CTA).
8. Legal and case-study pages: left table of contents, right text column.

## Our home page, section by section (review build)
| Section | Problem |
|---|---|
| hero, lower half | four unrelated small items stacked in the middle (two side paragraphs, a lone "at a glance" card, 4 small stat tiles, empty logo pills) |
| A caller makes the calls (dark) | heading 3 lines at 68px; otherwise the closest to Assistantly |
| One dedicated caller (bento) | the only start-aligned heading on the page; tiles uneven with large empty areas and tiny chips |
| See the people | three small slots in a wide empty section |
| Three simple steps | fine structure; cards small for the space |
| Find the right seller conversations (audience picker) | weakest: 3-line heading, a thin row of chips and one line of text; 44 words in 700px |
| The best opportunities (quote collage) | rotated cards (decoration, unreadable) above small centered paragraphs |
| Pricing | good (3 cards, one dark); heading 3 lines |
| FAQ, final CTA | fine; headings large |
| whole page | 8 different content widths (Assistantly home: 5); headings 68-72px, mostly 3 lines (theirs 52px, 2 lines); one background colour after the dark band |

## Proposed upgrade (needs owner go)
- Section system: label + 2-line heading (~52px, wider column so the CEO's words fit in 2 lines; no copy change) + one line + one block.
- Only centered or split sections, alternating; one container; background rhythm with 2-3 dark bands that hold cards.
- Home first as the sample page; owner reviews; then the same system on the other 20 pages
  (audience pages one shared order; legal and guide pages with a left contents list; the price card always inside a pricing split).
- Conflict to settle: CLAUDE.md "Ready = looks like the approved design page". Sections moved to Assistantly's layouts will no longer
  match the design page section for section; the colours, type and materials stay design-farm.
