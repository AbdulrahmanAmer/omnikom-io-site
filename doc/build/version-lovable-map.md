# Version B (design-lovable): map to the Lovable reference

Reference: https://markdown-build-runner.lovable.app (farm: ref/lovable/farm-2026-11-24, 6 routes x 1440/390).
Content is frozen: every word, claim gate, form field and Turnstile hook is unchanged. Only layouts, components, styles, scripts and the markup of pages/[...slug].astro and 404.astro changed.
Original logo only (site/public/brand/omnikom-logo-ink|white .webp/.png, favicon-og-*). No motion we made: Mark, MarkPeek, mark.ts, motion.ts, reveal, press and peek are deleted.

## Tokens (styles/tokens.css, global.css)
Radius .5rem; lime primary oklch(79.4% .185 118); brand-ink oklch(40% .075 118); secondary (pale lime) oklch(96.5% .022 118); accent (lime tint) oklch(93.5% .055 118); dark oklch(17% 0 0). Georgia 700 headings, system sans body (no external fonts, CSP). Container 1216px, section padding 88px (56px phones), header 77px (67px phones).

## Chrome
- Header (Header.astro): white bar, original logo left, 5 centred links, lime "Build My Team" button right. Phones: bordered "Menu" button with chevron, popover list with the CTA at the bottom. Copies Lovable header 1:1 in layout; no sentinel or intro script.
- Footer (Footer.astro): dark panel, white original logo, link columns, legal row. Copies Lovable footer layout.
- Breadcrumbs sit on the pale-lime page-hero band (decision: no white strip above the hero).

## Band rhythm (SectionShell.astro, class lv-bg-*)
plain -> white; paper -> pale lime (--secondary); band -> lime tint (--accent); cta-band -> solid lime; page-hero -> pale lime with a hairline; hero-flow -> white (so the section below keeps its padding); problem-rows -> white outer with a dark panel inside.

## Kind / variant -> Lovable section
- hero-flow (home): Lovable hero. Dark rounded panel, preview-only neighbourhood photo (public/placeholder, stripped from production) with "Placeholder photo" tag, white logo, eyebrow, 2-tone H1 (lime second sentence), lede, claim-gated price, two buttons, 3 numbered steps with icons, trust list. The AI-assistant input box is NOT built (owner brief).
- page-hero: Lovable sub-page hero. Pale lime band, eyebrow, Georgia H1 clamp 2.1-3.4rem, paragraph, buttons.
- prose: left-aligned block; the "split" variant is the Lovable bridge section (heading left, text right, sticky heading). Documents (legal) use a contents list left plus one reading column.
- problem-rows: Lovable dark "why" panel, heading left, ruled rows right.
- cards / checklist / audience-grid / df bento: Lovable numbered bento cards on a 12-column grid (span 6/4/3/2 of the 6-column source model mapped to 12), lime featured tile, dot marker for claim-gated tiles.
- steps: process row (ds-flow) with numbered columns; plain variant for how-it-works.
- price / seat-selector: Lovable pricing cards, featured card lime top rule; seat selector keeps its buttons restyled as pills.
- comparison: bordered table, lime-tinted last column (Lovable compare table).
- faq: ruled accordion with a rotating chevron; split (heading left) only when the section has its own heading.
- cta-band: solid lime band with dark text and the buttons.
- form (Form.astro/Form.css/Form.ts): Lovable get-started card: white bordered card, 44px fields, 6px radius, option pills and check boxes, lime-left consent note. Contact page: form left, price card and "What happens next" right (form-split grid, 3 rows). Fields, ids, data- attributes, Turnstile container and submit logic untouched.
- gap, proof slots, profiles, quote collage: preview-only dashed boxes, restyled.
- 404: rewritten with the same tokens.

## Page order
Unchanged from the content JSON (rendered by pages/[...slug].astro in the same order). Only wrappers changed (doc-run and form-split carry lv-bg-plain).

## Decisions
1. The sending indicator is a plain ring (.lead__mark) that spins only under prefers-reduced-motion: no-preference. The frozen scripts/e2e-form.mjs watches classes is-working and ds-mark--done on .lead__mark and for running animations; removing the ring would fail the frozen gate. It is a functional spinner, not brand motion. Owner can drop it if the main session also edits the e2e script.
2. Lime-tint (accent) bands are fairly strong. Mapping tone band to --secondary is a one-line change in SectionShell.astro.
3. The preview-only hero photo is a downscaled copy of the live Lovable hero image (216 KB). It is a design-sample placeholder under the project rule; production drops it.
4. Page-hero H1 reduced from the Lovable 64px to clamp(2.1rem..3.4rem) so sub-pages stay tidy.

## Gates (run by the builder, cwd site/)
build preview 0, build production 0, astro check 0 errors, e2e-form PASS, text-parity preview PASS (21), text-parity production PASS (21), small-text nothing listed, render-gate 21/21 ok, csp-check MISSING_HASH 0. No horizontal overflow at 1440 or 390 on any of the 21 routes.

## Not matching / unproven
- Mobile menu popover not screenshot-verified after the last style pass.
- Case-studies proof tiles are tighter than Lovable (proof pills wrap) because the proof-slot texts are frozen.
- Safari/Firefox, real phones: UNPROVEN.
- Reference sections that have no content in our JSON (testimonials, logo carousel, assistant box) are not built.
