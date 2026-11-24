**Product:** A managed real-estate cold-calling team (one dedicated caller plus the whole operation behind them) for US agents, teams and brokerages, wholesalers and investors, at $1,299 per caller per month.
**Character:** Steady, plain-spoken and accountable: the operations manager who tells you what is included, what is not, and what happens next.
**World:** A calm call room pressed out of one sheet of pale paper: soft raised surfaces, mono labels like a call log, one lime signal light, and a dark band for the hard truths.
**Moments:** "I get a whole operation, not one hire" (the bento); "I know the price before I talk to anyone" (pricing); "I can hear the work before I commit" (see the people).
**Signature:** The c3 flow: one line drawn through three nodes (tell us, we prepare, we call) that turns into an arrow pointing at the price on a phone.

# omnikom.io relaunch: DESIGN.md (the design as built)

This file records the design AS BUILT in `site/` (Astro 7.4.12). A builder can rebuild any part from it without opening the comps. Every value below was read from the code on 2026-11-24. Where the code does not say, the file says UNKNOWN. Nothing is guessed.

Reading notes:
- Pixel values in the CSS often go through `--ds-density` (0.8). The table gives the base value and the effective value.
- Font weights are CSS weight values (unitless by definition). Line-heights written "1.2x" are ratios of the font size.
- Source of truth for tokens: `site/src/styles/tokens.recipe.css` (the resolved recipe, imported by `global.css`). The recipe is omnikom-signal: palette omnikom-signal, depth neumorphic, shape pebble, type inter-tight, density compact. `site/src/styles/tokens.css` is the generated export from design-farm (`design-farm/tools/export-css.mjs` at commit 96113ce), synced by `site/scripts/sync-tokens.mjs`. The path `tools/export-css.mjs` named in the project rules does not exist in this repo (the generator lives in design-farm).
- Reference page for every visual match: `localhost:5191/?recipe=omnikom-signal&hero=c3#assistantly`.

## 1. Tokens

### 1.1 Colours (value, role, where used)

| Token | Value | Role | Where used |
|---|---|---|---|
| `--ds-bg-canvas` | #e0e1e7 | Outer canvas | Behind the app fill (browser overscroll, not a section fill) |
| `--ds-bg-app` | #e5e6eb | Page fill | Body, plain sections, header bar, inputs, price lock-up, theme-color meta |
| `--ds-bg-surface` | #eceef2 (neumorphic override: equals app) | Raised surface | Surface bento tile, form card, chips (resolves to #e5e6eb) |
| `--ds-bg-sunken` | #e1e2e8 (neumorphic override: equals app) | Sunken surface | Sunken bento tile, paper section tone, proof slots, callouts (resolves to #e5e6eb) |
| `--ds-bg-hover` | #dfe0e6 | Hover fill | Outline and ghost button hover, nav link hover |
| `--ds-bg-inverse` | #0a0a0a | Black | Inverse button, selected chip, selected consent box |
| `--ds-bg-band` | linear-gradient(155deg, #0a0a0a mixed with white 9% (= #202020) at 0%, #0a0a0a mixed with #16171c 30% (= #0e0e0f) at 100%) | Dark band | Band sections, inverse bento tile, inverse price card, footer |
| `--ds-bg-accent` | #b4d42d | The lime signal | Primary button fill, new status, checklist svg fill |
| `--ds-bg-accent-hover` | #a3c21f | Lime pressed or hovered | Primary button hover, timeline reached node ring |
| `--ds-bg-accent-soft` | #e3ecc4 | Soft lime | Tags, number pills, avatar, price chip, text selection |
| `--ds-bg-accent-subtle` | #e8eadf | Faint lime | Accent bento tile |
| `--ds-bg-success` | #3e9c7a | Success mark fill | Form done mark |
| `--ds-bg-success-soft` | #d5e6df | Soft green | Success wash |
| `--ds-bg-danger-soft` | #f0d9de | Soft red | Form alert background |
| `--ds-text-primary` | #16171c | Body ink | Headings, body, ink |
| `--ds-text-secondary` | #4b4d58 | Second ink | Section body, nav links, eyebrow |
| `--ds-text-muted` | #5c5e69 | Third ink | Micro copy, breadcrumbs, mono tags |
| `--ds-text-inverse` | #ffffff | White | Text on black and on the band |
| `--ds-text-on-accent` | #0a0a0a | Ink on lime | Primary button label |
| `--ds-text-accent` | #0a0a0a | Accent text | Links styled as accent |
| `--ds-text-accent-on-band` | #ffffff | Accent flips to white on the band | Problem-row answers, inverse price figure |
| `--ds-text-success` | #2f7a5c | Green ink | Check icons, accordion icon (icons only, never body text) |
| `--ds-text-danger` | #b8304a | Red ink | Field errors, alert text |
| `--ds-border-subtle` | transparent (neumorphic override) | Hairline | Problem-row top borders, footer legal row, accordion rows |
| `--ds-border-default` | rgba(22,23,28,0.10) | Default line | Inputs, outline button ring, timeline line |
| `--ds-border-dashed` | #b5b7bf | Placeholder outline | Proof slots, logo slots, placeholder stats |
| `--ds-border-focus` | #0a0a0a | Focus line | Every focus-visible outline |
| `--ds-status-online` | #2f8a68 | Status dot | Mark and status chips |
| `--ds-status-new` | #b4d42d | New dot | Same as the lime |
| `--ds-status-attention` | #c99a1a | Attention dot | Amber dot |
| `--ds-light` | rgba(255,255,255,0.92) | Top-left highlight of every raised shadow | All neumorphic shadows |
| `--ds-shade` | rgba(150,154,174,0.78) | Bottom-right shade | shadow-3, shadow-frame |
| `--neu-shade` | shade at 70% | Softer shade | shadow-0, shadow-1, shadow-2, inset, control |

Band re-map (`.ds-site-section--band`): text-primary becomes white; text-secondary becomes white at 78% alpha; text-muted becomes white at 62%; border-subtle becomes white at 16%; border-default becomes white at 28%. The inverse bento tile uses secondary at 80% and muted at 62%.

Observed and not otherwise proven: under the neumorphic recipe, `--ds-bg-surface` and `--ds-bg-sunken` both equal `--ds-bg-app`, so the "paper" section tone (`background: var(--ds-bg-sunken)`) paints the same #e5e6eb as the plain tone. No override that makes paper look different was found. Paper changes the spacing rule only (see 2.3).

### 1.2 Contrast pairs (WCAG 2.x relative luminance, computed by node)

Script: `C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/contrast.mjs` (session scratchpad, not in the repo). Text needs 4.5:1 (AA). Non-text needs 3:1. Band gradient ends resolve to #202020 (start) and #0e0e0f (end). Alpha text is composited over the gradient end it sits on.

| Pair | Ratio | Need | AA |
|---|---|---|---|
| text-primary #16171c on app #e5e6eb | 14.36:1 | 4.5:1 | PASS |
| text-secondary #4b4d58 on app | 6.74:1 | 4.5:1 | PASS |
| text-muted #5c5e69 on app | 5.17:1 | 4.5:1 | PASS |
| text-secondary on surface #eceef2 | 7.23:1 | 4.5:1 | PASS |
| text-muted on surface #eceef2 | 5.55:1 | 4.5:1 | PASS |
| text-muted on hover #dfe0e6 | 4.89:1 | 4.5:1 | PASS |
| text-secondary on hover #dfe0e6 | 6.37:1 | 4.5:1 | PASS |
| on-accent #0a0a0a on lime #b4d42d | 11.69:1 | 4.5:1 | PASS |
| on-accent #0a0a0a on lime hover #a3c21f | 9.70:1 | 4.5:1 | PASS |
| text-primary on accent-soft #e3ecc4 | 14.54:1 | 4.5:1 | PASS |
| text-secondary on accent-soft #e3ecc4 | 6.82:1 | 4.5:1 | PASS |
| text-primary on accent-subtle #e8eadf | 14.71:1 | 4.5:1 | PASS |
| white on selected #0a0a0a (chips, consent boxes, inverse button) | 19.80:1 | 4.5:1 | PASS |
| white on band start #202020 | 16.28:1 | 4.5:1 | PASS |
| white on band end #0e0e0f | 19.31:1 | 4.5:1 | PASS |
| band secondary (white 78%) on band start | 10.34:1 | 4.5:1 | PASS |
| band secondary (white 78%) on band end | 11.78:1 | 4.5:1 | PASS |
| band muted (white 62%) on band start | 7.03:1 | 4.5:1 | PASS |
| band muted (white 62%) on band end | 7.69:1 | 4.5:1 | PASS |
| inverse tile secondary (white 80%) on band end | 12.37:1 | 4.5:1 | PASS |
| inverse tile muted (white 62%) on band end | 7.69:1 | 4.5:1 | PASS |
| text-danger #b8304a on app | 4.73:1 | 4.5:1 | PASS |
| text-danger #b8304a on danger-soft #f0d9de (form alert, 15px weight 600) | 4.41:1 | 4.5:1 | FAIL |
| white on bg-success #3e9c7a | 3.36:1 | 4.5:1 | FAIL (no text found on this fill; the done mark is a glyph) |
| review tab white on mix(text-primary 58%, app) = #6d6e73 | 5.09:1 | 4.5:1 | PASS (preview only) |
| review tab white on #4b4b52 (band) | 8.65:1 | 4.5:1 | PASS (preview only) |
| review tab white on #6b6b72 (inverse tile) | 5.29:1 | 4.5:1 | PASS (preview only) |
| NON-TEXT focus line #0a0a0a on app | 15.89:1 | 3:1 | PASS |
| NON-TEXT green icon #2f7a5c on app | 4.15:1 | 3:1 | PASS (also 4.15:1 as text: would FAIL 4.5:1, so it stays icon-only) |
| NON-TEXT lime #b4d42d on band start (answer check circle) | 9.61:1 | 3:1 | PASS |
| NON-TEXT lime #b4d42d on app (the button edge against the page) | 1.36:1 | 3:1 | FAIL (the button is identified by its label and its shadow, not by its edge) |
| NON-TEXT dashed border #b5b7bf on app (placeholder slots) | 1.61:1 | 3:1 | FAIL (placeholder slots are preview-only) |
| NON-TEXT border-default rgba(22,23,28,0.10) on app (input border) | 1.22:1 | 3:1 | FAIL (inputs also carry an inset shadow; WCAG 1.4.11 is not met by the border alone) |
| NON-TEXT green mark #3e9c7a on app | 2.70:1 | 3:1 | FAIL (done mark) |

Failures are reported, not hidden. Open design decisions from them: the form alert text pair (4.41:1), the input border (1.22:1), and the success mark (2.70:1). UNKNOWN: contrast of the "Placeholder photo" tag (`.ds-photo-tag`), whose colours were not read.

### 1.3 Type

- Families: sans `"Inter Tight", "Helvetica Neue", Arial, ui-sans-serif, system-ui, sans-serif`; display is the same family; mono `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- Font file: `@fontsource-variable/inter-tight` 5.3.0, self-hosted Latin woff2, `font-display: swap`, weight range 100 to 900, preloaded as `as="font"` in the head. No other font loads.
- Weights: 400 body, 500 nav and outline buttons, 600 display, buttons and labels, 700 strong.
- Tracking: display `-0.02em`. Line-height: tight 1.2x, snug 1.35x, normal 1.5x.

| Step | Value | Effective at 390px / 1440px | Used for |
|---|---|---|---|
| 2xs | 0.6875rem | 11px | Mono labels (tags, slot labels, checklist meta) |
| xs | 0.75rem | 12px | Tags, number pills, review tabs |
| sm | 0.8125rem | 13px | Stat labels, footer column headings |
| md | 0.875rem | 14px | Nav, buttons (md), chips, eyebrow, list items |
| lg | 1rem | 16px | Body in cards, xl buttons, form inputs |
| xl | 1.25rem | 20px | Card titles, accordion questions, price title |
| 2xl | 1.625rem | 26px | Reserved step |
| display | 2.5rem | 40px | Price figure on the home price lock-up |
| hero (fluid) | clamp(2.5rem, 5.6vw, 5rem) | 40px / 80px | Display line on page heroes (`.is-display`, `.hero`) |
| headline (fluid) | clamp(2.375rem, 5.4vw, 4.25rem) | 38px / 68px (cap) | Section titles (`.sec__title`) |
| title (fluid) | clamp(1.5rem, 2.4vw, 1.875rem) | 24px / 30px | Card and problem titles |
| lede (fluid) | clamp(1.1875rem, 1.9vw, 1.4375rem) | 19px / 23px | Lede under a section title |
| home hero title | clamp(2.25rem, 1rem + 4vw, 4.5rem) | 36px (phone: 2rem = 32px) / 72px | The c3 hero heading |
| stat figure | clamp(1.625rem, 2.6vw, 2.125rem) | 26px / 34px | Stat tiles |

Honest note: the `global.css` comment says nothing on screen sits under 14px except preview review tabs at 12px. The CSS contradicts it: 2xs (11px), xs (12px) and sm (13px) are used for mono labels, tags, number pills and footer headings. Those are production elements.

### 1.4 Space scale (density 0.8)

| Token | Base | Effective |
|---|---|---|
| space-1 | 4px | 3.2px |
| space-2 | 8px | 6.4px |
| space-3 | 12px | 9.6px |
| space-4 | 16px | 12.8px |
| space-5 | 20px | 16px |
| space-6 | 24px | 19.2px |
| space-7 | 28px | 22.4px |
| space-8 | 32px | 25.6px |
| space-10 | 40px | 32px |
| space-12 | 48px | 38.4px |
| space-16 | 64px | 51.2px |

Control heights: sm 28px base (22.4px), md 36px base (28.8px), lg 40px base (32px). Icons: 14px, 18px, 22px. The site buttons use fixed heights instead (see 3.2).

### 1.5 Content and reading widths

| Name | Value |
|---|---|
| Wrap and page width | 1200px (`--wrap`, `--ds-page-width`) |
| Gutter | clamp(20px, 4vw, 40px) |
| Section space | clamp(64px, 8vw, 112px) (`--sec-space`; `--ds-section-space` = 128px is unused) |
| Section inner: page / wide / narrow | 1080px / calc(1200px + 2 x gutter) / 800px |
| Section body (`.sec__body`) | 64ch, 1.0625rem (17px), 1.65x |
| Micro copy (`.sec__micro`) | 72ch, 14px, centred |
| Lede | 44ch |
| Prose column | 760px; document layout 720px; prose body 62ch |
| Section head | max 62rem (992px), centred |
| FAQ list | 64rem (1024px) |
| Price row / seat options / pf-cols | 1100px |
| Solo price card | 34rem (544px) |
| Form | 48rem (768px) |
| Stats | 1000px |
| Problems list | 860px |
| Quote collage | 1240px |
| Section title | 18ch, hero display 17ch |

### 1.6 Radii (pebble)

xs 6px; sm 10px; md 16px; lg 20px; xl 22px; 2xl 28px; pill 999px. Controls (buttons, chips, pills) use pill.

### 1.7 Shadows (neumorphic)

| Token | Value |
|---|---|
| shadow-0 | -1px -1px 2px light, 1px 1px 2px neu-shade |
| shadow-1 | -6px -6px 12px light, 6px 6px 12px neu-shade |
| shadow-2 | -9px -9px 18px light, 9px 9px 18px neu-shade |
| shadow-3 | -12px -12px 26px light, 14px 14px 28px shade |
| shadow-frame | 20px and 40px offsets and blur (same pattern, larger) |
| shadow-accent | -3px -3px 8px light, 4px 4px 10px lime at 35% |
| shadow-inset | inset 4px 4px 8px neu-shade, inset -4px -4px 8px light |
| shadow-inset-sm | inset 2px 2px 4px neu-shade, inset -2px -2px 4px light |
| shadow-control | -4px -4px 8px light, 4px 4px 8px neu-shade |
| focus-ring (form) | 0 0 0 3px lime at 35% |

### 1.8 Motion tokens

Easings: ease-out `cubic-bezier(0.22,1,0.36,1)`; ease-in-out `cubic-bezier(0.65,0,0.35,1)`; ease-spring `cubic-bezier(0.34,1.32,0.64,1)`; ease-mass `cubic-bezier(0.6,0,0.2,1)`; ease-fall `cubic-bezier(0.55,0,1,0.45)`. Durations: fast 120ms, base 200ms, slow 400ms; springs (linear() curves): pop 710ms, soft 680ms, heavy 930ms. Distances: lift -4px, nudge 8px, reveal shift 12px, magnet 4px. Other: stagger 60ms, press scale 0.98, tilt max 3deg, perspective 900px, squash 1.015 by 0.95. Only transform and opacity animate (plus the header bar's size and shadow in the scroll condense).

## 2. Layout rules

### 2.1 Section opener

Every section is `<section id class="sec sec--{kind} ds-site-section ds-site-section--{tone}">` with the wide inner wrapper. Opener order inside the section head (`.sec__head`, centred, max 62rem, 32px to 64px below via `clamp(32px, 5vw, 64px)`):
1. Eyebrow: mono, 14px, 0.18em tracking, uppercase, text-secondary.
2. Title: headline size, 1.04x, tracking -0.018em, max 18ch, balanced wrap.
3. Lede: 44ch, lede size, 1.5x.
4. Body (64ch), then Actions.

A section marked `h1` renders one `<h1>` only. With `h1Text` the h1 holds that text styled as the eyebrow and the heading becomes a display `<p>` (hero size, 1x line, max 17ch). Other sections use `<h2>`; card titles use `<h3>`. Hyphenated words are kept whole (`.nowrap`).

### 2.2 The cards grid (6 columns) and the span rule

The bento is a 6-column grid with a 16px gap (space-5: 20px base, 16px effective). Source: `site/src/components/df/spans.ts`, `autoSpans(items)`.
1. If the explicit `span` values fill every row exactly (each 1 to 6, row sums are multiples of 6), they are kept.
2. Otherwise "wide" items (inverse tone, span 6, or the timeline visual) take 6 columns, and each run of n other items is laid out by `run(n)`:
   - n = 1: [6]
   - n = 2: [3, 3]
   - n mod 3 = 2: [4, 2] then 2s
   - n mod 3 = 1: [3, 3, 3, 3] then 2s
   - n mod 3 = 0: all 2s
3. Tile tone: inverse becomes the inverse tile; the timeline visual becomes a surface tile; all others are sunken tiles. Split layout (text beside visual, gap 32px) only when a tile spans 6 and has a visual.
4. Breakpoints: at 960px and under, span-2 and span-3 become span 3, span-4 becomes span 6, tile padding 25.6px. At 640px and under, every tile is span 6, padding 19.2px, min-height 0, and a split tile stacks.

Other grids: columns 2, 3, 4 (3 and 4 drop to 2 at 900px, all drop to 1 at 640px); `.pf-cols` (`--cols` default 3; 2 at 900px, 1 at 640px); price row up to 4 tiers (1 column, max 30rem, at 900px and under).

### 2.3 Background rhythm

- Tones: plain (default), paper, band. The JSON field is `tone`. `band` is used only for prose sections, problem rows and the CTA band. No `cards` section has tone band (checked across all 21 page files). Cards, checklists, steps, price and form sections are plain or paper.
- Plain after plain (not a CTA band): padding-top becomes 0.4 x section space. Paper after paper: 0.5 x section space.
- Prose before cards halves the join (0.4 x). Bento sits 38.4px below its heading block (space-12).
- Paper fills the same colour as plain under the current recipe (see 1.1).
- The band is the dark gradient with the text re-map in 1.1. The footer is also a band.

### 2.4 Section padding

- Standard: padding-block `var(--sec-space)` = clamp(64px, 8vw, 112px); `scroll-margin-top` 88px; `html scroll-padding-top` 96px.
- Home hero (`hero-flow`): padding-block 32px top, 51.2px bottom (phone 16px, 38.4px).
- Page hero: clamp(40px, 6vw, 72px) top, clamp(56px, 7vw, 96px) bottom.
- CTA band: padding-block clamp(72px, 9vw, 128px); panel max 800px.
- Document-layout prose (6 or more prose sections on a page, or a long prose section): padding-block 0.5 x section space; column 720px, left-aligned; title clamp(1.625rem, 1.1rem + 1.6vw, 2.25rem).

### 2.5 Header height

- Top state: bar 64px high (`--bar-h`), full width, grid `1fr auto 1fr`, max-width 1200px, gap 19.2px, fill app.
- Scrolled state (pill): 52px high, margin-top 6px, max-width `min(920px, calc(100% - 24px))`, pill radius, fill app, shadow-2, shell fill transparent.
- 960px and under: the bar has 2 columns (logo, buttons) and the nav is a sheet. 420px and under: bar padding-inline 14px, gap 8px.

### 2.6 First-screen sizes

Sizes the first screen must pass, from the PEWP design stage (`stages/design.md` section 5): 1366x650, 1536x730 and 390x844. The owner's match gate uses 1440 and 390 wide. At each, the headline, the main message and the primary button must be visible without scrolling. UNKNOWN: a recorded pass at 1366x650 and 1536x730 (the POSITION file reports 42 of 42 routes passing at 1440 and 390 on the 06:02 build; that is a build-time claim, not re-run for this file). The `vw` sizes above are all inside `clamp()`.

## 3. Components, each with all its states

Focus rule for every component: global `:focus-visible` is `outline: 2px solid #0a0a0a; outline-offset: 3px` (15.89:1 on app). Components below list their own offsets where they differ. Skip link: `top: -60px`, on focus `top: 12px`.

### 3.1 Header (`Header.astro`, `styles/df/site.css`, `scripts/menu.ts`)

| State | What it looks like |
|---|---|
| Top | 64px bar on app fill. Logo (mark 36px plus wordmark), nav links, then the primary button "Build My Team" (md, links to `/contact/`). Sticky at top 0, z-index 50, only when JS runs. |
| Scrolled | Over the first 120px of scroll the bar condenses to the 52px pill (2.5) by `animation-timeline: scroll(root)`, `animation-range: 0 120px`, keyframes `hdr-shell` and `hdr-bar`. Fallback where scroll timelines are missing: an IntersectionObserver on `.site-header__sentinel` (72px high) toggles `.is-condensed` with 0.25s ease transitions. |
| Nav link | min-height 40px, pill, 14px, weight 500. Hover: fill `#dfe0e6`. |
| Current page | `aria-current="page"`: underline, offset 6px, thickness 1.5px (an underline, not a pill). |
| Menu button | 44px by 44px, shadow-control. `aria-expanded` toggles. Shown at 960px and under. |
| Menu open | Nav becomes an absolute sheet, top `calc(100% + 8px)`, radius xl (22px), shadow-3, links min-height 48px at 1.0625rem (17px). Shown when `[data-open]`. Esc closes and returns focus to the button. A nav link click closes it. |
| Phone sheet | The same sheet at 390px: full-width column of links, the primary button stays in the bar. |
| Focus | Global focus rule. |

Breadcrumbs (`Breadcrumbs.astro`): flex row, 14px, muted; links text-secondary, underlined with 3px offset, min-height 32px; separator "/"; current item is a span with `aria-current`.

### 3.2 Buttons (`.ds-btn`, `global.css`, `motion.css`)

Common: inline-flex, gap 6.4px, pill, weight 600, line-height 1x, colour and fill transition 120ms ease-out. Sizes: md = 40px high, padding-inline 16px, 14px; xl = 44px high (max(44px, calc(52px x 0.8))), padding-inline 22.4px, 16px. On phones (760px and under) `.sec__actions` becomes a column and buttons go full width. A button linking to `/contact/` is always lime primary with a chevron; all other action buttons are outline unless `style` says primary, outline, ghost, inverse or dark-outline.

| Variant | Rest | Hover | Pressed | Focus-visible | Disabled |
|---|---|---|---|---|---|
| Primary lime | fill #b4d42d, text #0a0a0a | fill #a3c21f | squash `scale(1.015, 0.95)` in 120ms, spring back 710ms, raised shadow hidden | global outline, plus (press variant) `box-shadow: 0 0 0 2px #e5e6eb, 0 0 0 4px #0a0a0a` | none defined |
| Outline | transparent, `inset 0 0 0 1px rgba(22,23,28,0.10)`, weight 500 | fill #dfe0e6 | same squash | same | none defined |
| Ghost link with chevron | transparent, text-secondary | fill #dfe0e6; chevron arrow moves `translateX(4px)` (nudge/2) on 710ms spring | same squash | same | none defined |
| Inverse black | fill #0a0a0a, text white | opacity 0.9 | same squash | same | none defined |
| Inverse outline (on band) | `inset 0 0 0 1px rgb(255 255 255 / 0.28)` | UNKNOWN (not read) | same squash | same | none defined |

Press layers (`.ds-btn.ds-press`): `::before` is the hover shadow and `::after` is the hover fill, fading 200ms ease-out; hover lifts -1px plus a magnet pull of up to 4px; pressed hides the raised shadow.
Disabled exists only for the form submit: `.lead__submit .ds-btn[disabled] { cursor: progress; opacity: 1 }`. The other variants have no disabled style (none found in the code).

### 3.3 Bento tiles and visuals (`features.css`, `Cards.astro`)

Tile: padding 32px (space-10), min-height 272px (`calc(340px x 0.8)`), radius 22px, gap 19.2px, overflow hidden; span-6 and plain tiles min-height 0. Title at title size, weight 600; body 16px, 1.55x.

| Tone | Fill | Extra |
|---|---|---|
| Sunken | app (resolves to #e5e6eb) | none |
| Surface | app (resolves) | shadow-1 |
| Accent | #e8eadf | none |
| Inverse | band gradient | text re-map in 1.1 |

Tile states: rest as above. No hover lift rule for bento tiles was found in `features.css` (UNPROVEN that none applies through `motion.css`). A tile with a link has `.ds-bento__link::after` covering the tile (inset 0); focus-visible draws the 2px #0a0a0a outline with 3px offset on the tile. UNKNOWN: whether any page renders the `.ds-lift-grid` and `.ds-lift-card` classes (the pointer script in `motion.ts` targets them; no component using them was found in the files read). Item groups inside a tile are 2 columns, 1 column at 640px and under.

Visuals:
- Checklist panel: padding 12.8px, radius 20px, shadow-1; head has a dotted bottom border; meta mono 11px, 0.16em; items 14px; tick colour #2f7a5c on a lime fill.
- Tags: height 26px, 12px, fill #e3ecc4, radius 6px.
- Timeline: 2px line (border-default); nodes 14px; reached = lime fill with inset 2px #a3c21f; current = inset 2px #16171c plus a 4px ring of #e3ecc4; upcoming = plain node on the line.
- Inverse tile with groups: band fill, group lists in 2 columns.

### 3.4 Problem rows (`prose:problem-rows`, band only)

List max 860px. Each row is a grid `1.2fr 1fr`, gap 32px, padding 32px 0, top border subtle (16% white on band). Problem h3 at title size weight 600; text 38ch at 16px; the answer is 20px display text in white with a 28px check-circle svg (lime on the band). At 760px and under: one column, gap 16px, padding 25.6px 0.

### 3.5 Steps (`Steps.astro`, `features.css`)

Visual variant: 3 columns, gap 51.2px, visual min-height 140.8px (176px x 0.8), padding 16px, radius 22px, shadow-1; number pill 24px high, mono 12px, fill #e3ecc4; dashed connector 1.5px wide between columns (51.2px long). At 860px and under: 1 column, gap 38.4px. Plain variant: max 54rem; each step is a grid `56px 1fr`; card padding 25.6px, radius 22px, shadow-1; dashed rail 1.5px; callout fill sunken, radius 20px; at 760px and under stacked. States: static (no hover, no active state); focus only on links inside.

### 3.6 Profile and proof slots (`proof.css`)

Render only when `ALLOW_PLACEHOLDERS` (preview). In production the section keeps its heading, lede, CTA and body.
- ProofSlot: padding 16px 19.2px, radius 20px, fill sunken, dashed inset 1.5px #b5b7bf; tag mono 11px 0.16em muted.
- ProfileCard: padding 16px, radius 22px, shadow-2; avatar 40px (50px x 0.8), radius 16px, fill #e3ecc4; name 20px; rows dotted 1.5px; foot dotted top.
- ProofBox: padding 9.6px 12.8px, radius 16px, shadow-inset-sm; label mono 11px 0.2em.
- Stats: 5 columns (max 1000px; 2 columns at 900px and under), tile min-height 76.8px, radius 20px, shadow-0, figure fluid, tabular numbers; placeholder tile has a dashed border.
- LogoStrip slot: 118.4px by 35.2px, mono 11px, dashed inset 1.5px, radius 10px. Preview only.
States: static.

### 3.7 Quote collage

Preview only (cards render when `ALLOW_PLACEHOLDERS`). Card flex-basis 280px (featured 440px, z-index 2, shadow-3); margin-inline -12.8px; tilt = offset x 3.2deg; lift = |offset| x 14px; padding 16px; radius 22px; shadow-2; placeholder quote mono 12px. At 900px and under: outer cards hidden, basis 240px. At 640px and under: one column, only the featured card, no transform.

### 3.8 Price cards (`PriceCard`, `price.css`, `seat-selector.css`)

- Card: padding 25.6px 19.2px, radius 22px, shadow-2; eyebrow mono 12px 0.2em; title 20px; figure at headline size, tabular numbers; unit 14px; body 14px; list items 14px with an 18px check svg.
- Inverse card: band fill; the lime accent flips to white (`text-accent-on-band`); on-accent flips to #0a0a0a on a white-text base; foot button full width.
- Row: up to 4 tiers, gap 16px, max 1100px; one column (max 30rem) at 900px and under.
- Seat selector (`seat-selector.css`): radios drawn as price cards in a grid `repeat(auto-fit, minmax(13rem, 1fr))` (208px minimum); states: unchecked = raised card; checked = card flips to the band; focus-visible = 2px #0a0a0a outline, 3px offset; the CTA for each N shows through `:has()`. Prefill `?callers=N` clamps 1 to 10 on the form.
- The price lock-up on the home hero is claim C-15 and renders only while the claims register says APPROVED or REWORDED.

### 3.9 Audience picker (`AudienceGrid.astro`)

Chips: height 35.2px (`calc(44px x 0.8)`; this is UNDER 44px, noted honestly), padding-inline 16px, pill, fill app, `inset 0 0 0 1px` border-subtle, 14px, transition 120ms.

| Chip state | Look |
|---|---|
| Rest | as above |
| Hover | ring becomes border-default |
| Active (`.is-active`, `aria-current="true"`) | fill #0a0a0a, white text, no shadow |
| Focus-visible | 2px #0a0a0a outline, offset 3px |
| Keyboard | ArrowLeft and ArrowRight cycle and move focus |

Chips are real links, so they work without JS. The note below swaps instantly through the `hidden` attribute (no animation), inside an `aria-live="polite"` region; min-height 7.5rem (120px) keeps the page from jumping. A "go to" link with an arrow follows each note.

### 3.10 Accordion (`proof.css`, `Faq.astro`)

Native `<details>/<summary>`. The first item is open. Question padding 19.2px 0, gap 19.2px; title 20px, weight 600, 1.3x; icon in #2f7a5c; answer max 64ch, 16px, 1.55x, padding-bottom 19.2px.

| State | Look |
|---|---|
| Closed | plus icon |
| Hover | icon scales 1.12 in 200ms ease-out |
| Open | plus swaps to minus (`[open]`) |
| Focus-visible | 2px #0a0a0a outline, offset 4px, radius 6px |
| Phone (640px and under) | title 16px, padding-block 16px |

### 3.11 Lead form (`Form.astro`, `Form.css`, `Form.ts`, `FormFields.mjs`)

Card: max 48rem, padding clamp(20px, 4vw, 40px), radius 22px, shadow-1. Fields in 2 columns from 720px. Labels 1rem, weight 600. Fields: name, email, phone, company, role (radio pills), market, callers (radio pills), goal (radio pills), crm, details (textarea, max 500 characters). Honeypot: input `website` in `.lead__hp`.

| State | Input and textarea | Other |
|---|---|---|
| Empty | min-height 48px, padding 12px 14px, 1px border-default, radius 16px, fill app, shadow-inset-sm, 16px; textarea min-height 7.5rem (120px) | placeholder text from the copy file |
| Hover | border colour becomes muted | |
| Focus | outline 0, border #0a0a0a, ring `0 0 0 3px lime 35%` | |
| Error | border #b8304a plus ring `0 0 0 3px rgba(184,48,74,0.22)` | error text 15px weight 600 #b8304a; alert box padding 12px 16px, fill #f0d9de, `inset 3px 0 0 #b8304a`, `role="alert"`, `tabindex="-1"`, focus outline 2px offset 2px |
| Sending | grid and consent boxes at opacity 0.6, `pointer-events: none` | submit `disabled` (cursor progress, opacity 1); status line `role="status"` shows "Sending…"; the working mark runs `ds-mark-dial` 3000ms infinite |
| Success | only on a 2xx reply with `{ok:true}` | mark plays "done" (stamp 780ms, up to 900ms), then `location.assign("/thank-you/")` |
| Failure | input is kept | alert shows "Your request was not sent." and "Verification failed." and "Please try again." |
| Back button | `pageshow` with `persisted` resets the form to idle | |

Radio pills: min-height 44px, padding 8px 16px, pill, `inset 0 0 0 1px`; checked = fill #0a0a0a, white text; focus outline 2px, offset 2px.

Four consent boxes (`.lead__check`), all UNCHECKED and OPTIONAL: `consent_email`, `consent_call`, `consent_sms`, `consent_ai`. Grid `22px 1fr`, padding 12px 14px, radius 16px, `inset 0 0 0 1px` border-default. Hover: ring becomes muted. Checked: ring becomes 1.5px #0a0a0a, box fills #0a0a0a with a white tick (6px by 11px, border 2.5px). Focus: box takes the lime ring plus a 1.5px #0a0a0a inset ring. Description 14px. Version `CONSENT_VERSION = "2026-11-24-v1"`; legal text in `doc/consent/consent-2026-11-24-v1.md`. Counsel has not reviewed it (claims register I-05). Error wording is interim (copy gap I-09).

Turnstile (`.lead__ts`): loads on first `focusin` or `pointerdown`; reserves min-height 65px; `size: "flexible"`, `theme: "light"`; submit waits up to 12000ms (`TOKEN_WAIT_MS`). Site key from `PUBLIC_TURNSTILE_SITEKEY`; fallback is Cloudflare's test key `1x00000000000000000000AA`, and a production build warns when it is in use.

### 3.12 Footer (`Footer.astro`, `site.css`)

Band fill. Grid `1.5fr repeat(3, 1fr)` (with Guides: `1.3fr repeat(3, 1fr) 1.4fr`), gap 25.6px, padding 51.2px gutter 25.6px. Logo 34px in inverse tone, tagline "Dedicated people. Managed operations. Real estate opportunities." Columns: Services, Who we help, Company, optional Guides; column heading mono 13px, 0.18em; link min-height 32px, 14px; link hover underline, offset 4px; focus global outline; legal row has a subtle top border. 1100px and under: Guides variant uses 3 columns. 760px and under: 2 columns.

### 3.13 Preview-only review marks (never in production)

Gated by `PUBLIC_SHOW_PROPOSED`; every element carries `data-review`.
- Section side tab (`.rv-tab`): absolute, left 0, top 56px, z-index 4, radius `0 14px 14px 0`, padding `9px 12px 9px 10px`, font `600 12px/1.3`, white on `mix(text-primary 58%, app)` (on band: #4b4b52). At 1320px and under it moves to a strip at the top of the section.
- Item chip (`.rv-tab--item`): left 14px, top 0, radius `12px 12px 0 0`, transparent with a 1px inset ring at 24% text. Inside bento tiles it is static, pill, padding 2px 10px (on the inverse tile: #6b6b72).
- `.proposed-tag` and inline variant: 12px. `.rv-tab--page`: top 12px.
- Also preview only: the "Placeholder photo" tag (`.ds-photo-tag`), proof slots, quote collage, logo strip, gap sections (`kind: gap`).

## 4. Motion script per section

Rules that hold everywhere:
- Everything that moves sits inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion the page shows the static end state: nothing is hidden, nothing animates, the c3 diagram is fully drawn, the header uses the fallback toggle without transition.
- Headlines never slide sideways while being read. The only headline movement is the 12px upward reveal.
- Nothing above the fold waits for a scroll to reveal. The reveal script (`scripts/motion.ts`) observes every `.ds-reveal` element, and the observer fires at once for elements already in view, so first-screen elements reveal on load without scrolling. The section head (`SectionHead.astro`) carries `ds-reveal`. UNPROVEN: that no brief hidden frame shows before the first-screen reveal (not measured). The home hero is drawn by its own intro (4.1).
- Only transform and opacity animate (the header condense also moves bar size and shadow).

| Part | Trigger | Duration | Easing |
|---|---|---|---|
| `ds-reveal` | IntersectionObserver, threshold 0.12, rootMargin `0 0 -6% 0`; script adds `.is-armed` to `.ds-reveal-root` | opacity 400ms; transform 930ms; delay = item index x 60ms (`--ds-reveal-i`) | opacity ease-out; transform spring-heavy; start state opacity 0 and `translateY(12px)` |
| Home hero c3 draw | Armed before first paint by an inline script (desktop, no-preference only); IntersectionObserver threshold 0.25 | about 2000ms in total (9.8 beats of 200ms; node pop 400ms) | draw: ease-in-out |
| Phone rail | `animation-timeline: scroll(root)` (390px wide), see below | scroll-driven, no time | linear along scroll |
| Accordion | Native `details` toggle | no open or close animation found in the CSS; icon hover scale 200ms | ease-out |
| Audience picker | click or arrow key | chip fill 120ms; note swap is instant | ease-out |
| Buttons | hover, pointer down | fade 200ms; squash 120ms; return 710ms | ease-out; spring-pop |
| Header condense | scroll, 0 to 120px | scroll-driven; fallback 0.25s | ease |
| Menu sheet | click | UNKNOWN (no transition found in the code read) | |

### 4.1 Home hero c3 draw sequence (beats of 200ms, `--c3-beat`)

The diagram is an SVG, viewBox `0 0 1200 260`, stroke 1.5px, `preserveAspectRatio="none"`, 260px high. Paths: `M0 64 H200`; `M200 64 C368 64 432 152 600 152`; `M600 152 C768 152 832 64 1000 64`; `M1000 64 H1188`; arrowhead `M1189 64 L1176 56` and `L1176 72`. Nodes 104px (centre node 128px, margin-top 88px), shadow-2, icons target, headset and chat (preview swaps the centre node for a 216px photo).

| Beat | Event |
|---|---|
| 0 | segment 1 starts, runs 1.5 beats (300ms) |
| 1 | node 1 pops |
| 1.3 | label 1 |
| 2.2 | segment 2 starts, runs 2.2 beats (440ms) |
| 3.7 | node 2 pops |
| 4 | label 2 |
| 5 | segment 3 starts, runs 2.2 beats (440ms) |
| 6.7 | node 3 pops |
| 7 | label 3 |
| 7.8 | segment 4 starts, runs 1.2 beats (240ms) |
| 8.8 | arrowhead draws, 1 beat (200ms) |

The armed class comes off on the last arrowhead `animationend`, leaving the static drawing. Under the text, 2 columns (1 column from 761px to 1023px, max 62ch).

### 4.2 Phone rail (390px, max-width 760px)

Vertical rail: rail 44px, gap 16px, node 52px. Drawn by the scroll timeline on `scroll(root)`:

| Piece | Range |
|---|---|
| Step 1 rail | 0px to 110px of scroll |
| Step 2 rail | 120px to 220px |
| Step 3 rail | 230px to 250px |
| Node 2 arrives (scale 0.86, 1.06, 1) | 85px to 135px |
| Node 3 arrives | 195px to 245px |
| Drop svg (58px high): drop-1 | 245px to 270px |
| drop-2 | 270px to 315px |
| drop-3 | 315px to 345px |
| drop-4 | 345px to 365px |

Applied only under `@supports (animation-timeline: scroll())` and no-preference; otherwise the rail is fully drawn and static.

Chrome caveat (from the CSS comment in `hero-flow.css`): the `animation` shorthand resets `animation-timeline` and `animation-range`. Set `animation-timeline` and `animation-range` as longhands AFTER the `animation:` shorthand, at the same or higher specificity. The comment reads "same specificity as the rule above, which resets animation-range through the shorthand". Do not put `scroll()` inside the shorthand. UNKNOWN: the exact Chrome version in which this behaviour was observed (the code does not say).

## 5. Imagery rules

- Every photo in the design is a stock PLACEHOLDER, labelled "Placeholder photo" (`.ds-photo-tag`, preview only). None ships to production. Real photos replace them before go-live (owner ruling 2026-11-23 13:36).
- Production build (`ALLOW_PLACEHOLDERS` off): the home hero centre node is the headset icon, `site/dist` has no `placeholder/` folder, and no photo element renders.
- The only placeholder image in the repo: `site/public/placeholder/caller-c.jpg`, JPEG, 432px by 432px intrinsic, 18737 bytes, shown at 216px square. `object-position: 47% 18%`, `fetchpriority="high"`, `decoding="async"`.
- Alt-text rule: describe what the picture is, and say when it is not the real thing. The placeholder alt is "Placeholder stock photo of a person on a phone call. Not an Omnikom caller." Real photos get alt text that names the real person's role and what they are doing, never a claim (no invented names, no results).
- Icons: nine inline stroke icons (target, chat, headset, chevronRight, chevronDown, arrowRight, check, menu, x), lucide paths (ISC licence), 24px viewBox, stroke 2px, round caps and joins, sizes 14px to 22px. No icon font, no sprite request.
- Logo: the mark plus a drawn monoline wordmark (stroke 16 in a 618px-wide viewBox), header 36px, footer 34px, form 36px. The wordmark letterforms are redrawn by eye from the old brand reference and are UNPROVEN as an exact match (no vector source exists).
- No image from `ref/` or `design-farm/refs/` ever ships or is copied into `site/`. Those are internal study material only.
- UNKNOWN: production formats and widths for real photos (the repo has one JPEG, no srcset, no webp or avif), and an image preload (only the font is preloaded).

## 6. Page list

Order below is the order in `site/src/content/pages/*.json` (id, kind, variant, tone). Sections without a tone use plain.

Shared on every page (`BaseLayout.astro`): skip link, header (3.1), breadcrumbs (3.1), the page's sections, footer (3.12). Non-JSON routes: `404.astro`, `llms.txt.ts`, `robots.txt.ts`, `sitemap.xml.ts`.

Page kinds in use: hero-flow (home only), page-hero, checklist, prose (variants problem-rows, profiles, quote-collage), cards, steps, audience-grid, price, seat-selector, comparison, faq, form, cta-band, gap (preview slot).

- `/` (home): hero (hero-flow); trust-strip (checklist, at-a-glance); why (prose, problem-rows, band); operation (cards); see-the-people (prose, profiles, paper); how-it-works (steps); audiences (audience-grid); problem (prose, quote-collage); pricing (price); faq-preview (faq, paper); final-cta (cta-band).
- `/about/`: hero (page-hero); built-so-you-dont (prose, paper); our-focus (prose); behind-every-opportunity (prose); made-for (prose, paper); accountability (prose, band); experience (prose, paper); infrastructure (prose); why-omnikom (cards); founder-missing (gap); build-with-us (cta-band).
- `/brokerages-teams/`: hero (page-hero); operating-standard (cards); audience-card (prose, band); brokerage-teams (checklist, paper); included (cards); price-line (price); faq (faq, paper); final-cta (cta-band).
- `/case-studies/`: hero (page-hero); real-conversations (prose, paper); hear-our-callers (prose, profiles); call-samples-missing (gap); handoff (checklist, paper); illustrative-example (cards); customer-stories (prose, profiles); case-studies-missing (gap); how-we-measure (prose, band); what-we-measure (prose, paper); start-here (cards); next-campaign (cta-band).
- `/cold-calling/`: hero (page-hero); price-line (price); built-for-real-estate (prose, paper); operation (cards); your-criteria (prose, paper); models (audience-grid); next-step (prose); outsourcing (cards, paper); start-with-one (price).
- `/compliance/`: hero (page-hero); at-a-glance (cards, paper); scope (prose); responsibilities (prose, paper); outreach (prose); human (prose, paper); ai (prose); recording (prose, paper); optout (prose); data (prose, paper); requests (prose); key-details (cards); contact-us (cta-band); legal-text-missing (gap).
- `/contact/`: hero (page-hero); starting-price (price); lead-form (form); consent-missing (gap); form-messages-missing (gap); what-happens-next (prose).
- `/cookies/`: hero (page-hero); at-a-glance (cards, paper); what (prose); ours (prose, paper); storage (prose); form-security (prose, paper); hosting (prose); control (prose, paper); changes (prose); key-details (cards); contact-us (cta-band); legal-text-missing (gap).
- `/faq/`: hero (page-hero); all-questions (faq).
- `/how-it-works/`: hero (page-hero); steps (steps); step-details (cards, paper); rhythm (checklist, paper); who-does-what (cards); who-does-what-table (comparison, paper); why-operation (prose, band); prospecting-note (prose).
- `/pricing/`: hero (page-hero); price (price); team-size (seat-selector); paying-for (prose, paper); what-you-dont-manage (prose, problem-rows, band); success (prose, paper); pricing-faq (faq); ready (cta-band).
- `/privacy/`: hero (page-hero); at-a-glance (cards, paper); scope (prose); collect (prose, paper); prospects (prose); use (prose, paper); share (prose); sms (prose, paper); sms-sharing (prose); ai-calls (prose); cookies (prose, paper); retention (prose); security (prose); choices (prose, paper); children (prose); changes (prose, paper); key-details (cards); contact-us (cta-band); legal-text-missing (gap).
- `/real-estate-agents/`: hero (page-hero); listing-business (cards); audience-card (prose, band); for-realtors (checklist, paper); included (cards); price-line (price); faq (faq, paper); final-cta (cta-band).
- `/real-estate-investors/`: hero (page-hero); buy-box (cards); audience-card (prose, band); investor-callers (checklist, paper); included (cards); price-line (price); faq (faq, paper); final-cta (cta-band).
- `/situations/wholesalers-who-need-more-motivated-seller-conversations/` (new copy): hero (page-hero); short-answer (prose); your-situation (prose); options (comparison); your-limit (prose); cost (prose); faq (faq); compare-more (cards); next-step (cta-band).
- `/terms/`: hero (page-hero); at-a-glance (cards, paper); accept (prose); use (prose, paper); not-offer (prose); service (prose, paper); no-guarantee (prose); client (prose, paper); contact-consent (prose); ip (prose, paper); disclaimer (prose); law (prose, paper); changes (prose); key-details (cards); contact-us (cta-band); legal-text-missing (gap).
- `/thank-you/`: hero (page-hero); what-happens-next (prose, paper); while-you-wait (cards).
- `/vs/cold-calling-vs-direct-mail-for-real-estate-seller-leads/`, `/vs/in-house-isa-vs-outsourced-cold-caller-for-real-estate/`, `/vs/virtual-assistant-vs-managed-cold-caller-for-real-estate/` (all new copy, same order): hero (page-hero); short-answer (prose); side-by-side (comparison); stronger (prose); who-suits (cards); cost (prose); faq (faq); compare-more (cards); next-step (cta-band).
- `/wholesalers/`: hero (page-hero); off-market-outreach (cards); audience-card (prose, band); wholesaling-callers (checklist, paper); included (cards); price-line (price); faq (faq, paper); final-cta (cta-band).

Total: 21 page files. Gap sections render only in preview. A section whose claim is not APPROVED or REWORDED in `doc/claims-register.md` renders nothing in production.

## 7. Done means

All of these must be true. The main session re-runs each one; a builder's "passed" is a claim.

1. Side-by-side match: every section of every page, screenshotted beside the same section of `localhost:5191/?recipe=omnikom-signal&hero=c3#assistantly` at 1440px wide and at 390px wide, scores 7 or more out of 10. UNKNOWN: the scoring rubric beyond "7 or more" (the PEWP design stage names the step; no rubric text was read for this file).
2. `node scripts/build.mjs production` (run in `site/`) exits 0, and `node scripts/build.mjs preview` exits 0. Production writes `dist/` with the preview flags stripped; preview writes `dist-preview/` with `PUBLIC_SHOW_PROPOSED=1` and `PUBLIC_ALLOW_PLACEHOLDERS=1`. The build injects CSP SHA-256 script hashes into `_headers`.
3. `npx astro check` (in `site/`) reports 0 errors.
4. `node tools/verbatim-check.mjs` (repo root) reports 0 failures (visible strings against both CEO docs, structure, claim IDs, hrefs, and the NUMBER, CTA and FACTS rules on new-copy pages).
5. The form end-to-end test passes: `node site/scripts/e2e-form.mjs [--dist <built dir>] [--no-real]` prints PASS and exits 0 (exit 1 on any FAIL). It needs wrangler 4.163.0 and the Playwright module named in the script; ports 8788 and 8789; a full run forwards exactly 2 rows to the real sheet.
6. Production HTML has no review marks: no `data-review` attribute, no `rv-tab`, `proposed-tag` or `ds-photo-tag` class, and no `placeholder/` path anywhere in `site/dist`. Observed on the `dist/` folder that existed on 2026-11-24 (a grep for `data-review` found no file, and `dist/placeholder` does not exist); that is not a fresh build.
7. Render gate: `node "D:/Omincom/website work and agents output/V2 Pipeline/tools/render-gate.mjs" <url> [routes]` passes (path from `machine.local.json`, key `gainlev.renderGate`). HTTP 200 is not enough: zero console errors, no uncaught exceptions, bounded layout.
8. No horizontal overflow at 390px, and every first screen passes the sizes in 2.6.
9. A speed measurement exists: PageSpeed Insights on the preview URL through the skill's `scripts/psi.mjs` (needs a free `PSI_API_KEY`). Known budget from the code: unused CSS under 8 KiB gzip per page (PEWP gate WG-2; per-kind CSS is printed only on pages that render the kind). UNKNOWN: budgets for LCP, CLS and total blocking time (none found in the repo).
10. The owner's gates in `CLAUDE.md` still hold: no deploy to project `omnikom` or to `main`; no stock photo in production; no unapproved claim rendered.
