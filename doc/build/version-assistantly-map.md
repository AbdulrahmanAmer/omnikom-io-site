# Version A: Assistantly carbon copy (branch design-assistantly)

Content is unchanged: every section still renders through the same JSON, claim gate (claimGate, visibleItems, ALLOW_PLACEHOLDERS / IS_PREVIEW) and helpers. Only layouts, components, styles and vanilla scripts changed. Logo = the original (site/public/brand/omnikom-logo-ink|white). No motion we made: no transitions, animation, reveals, hover transforms or mark code (the only "transform" left is the static 45-degree tick of the consent checkbox).

Design values copied from Assistantly (layout, spacing, scale, colour only; no images, mascots, names, numbers or text): pine #183A33 / lime #C6E79E, 1080 container, 128/80 section padding, 90px header, lime pill buttons with halo ring, white cards with mist border and radius 22-28, one dark gradient card per row, segmented pill tabs, 560px mega panel, dark radial footer.

## Chrome
- Header (Header.astro, menu.ts): sticky 90px; logo left; nav Cold Calling, How It Works, Pricing, "Who we help" (mega panel built from the home audience items plus a Guides list), Results, About; FAQ text link; "Build My Team" pill. Phone: menu button toggles a full-width list; Escape and link click close. Mega opens on hover (hover-capable desktop), click, focus; Escape closes.
- Footer: dark radial; brand + tagline left; columns Services, Who we help, Company, Guides; legal row.
- Breadcrumbs: inside the hero (light or dark).

## Page rhythm (src/lib/rhythm.ts, pages/[...slug].astro)
Look per section: plain / paper / dark. Hero flow, audience pages, guide pages, document pages and /how-it-works/ get a dark hero; other heroes are light with a lime wash. Band tone becomes dark; other sections alternate paper and plain. A heading-less cards row after a dark part is attached to it. Document pages (privacy, terms, cookies, compliance): plain prose runs share one container with an "On this page" list (sticky on desktop, details on phone). Contact: price card + "What happens next" left, form right.

## Kind to Assistantly section
- hero-flow: dark hero, copy left/centre, price lock-up, three step cards (hero cards row).
- page-hero: centred (or start-aligned on audience pages) hero; price chip gated by C-15.
- cards: 6-column card grid (spans from the component); dark featured card per row; visual panels (checklist, tags, timeline) inside cards; href cards link whole card; audience pages' "included" cards (4+ with heading, no visuals) become vertical role tabs.
- audience-grid: segmented pill tabs over one big dark card (tile + arrow); with JS off all panels show.
- steps: vertical numbered list (cards + callouts); with visuals a three-card row.
- checklist: stat tiles + glance panel, chip strip, split list, or per-line panels.
- price: tier cards (starting-point card dark and wide when it lists what is included), one wide dark card, or a lime bar.
- seat-selector: option cards (radio) with the chosen CTA.
- comparison: framed table, dark header column, stacked on phone.
- faq: ruled accordion with plus/minus, first open.
- cta-band: one dark rounded panel.
- prose: centred column, or split heading left / text right; problem rows (ruled, check circle); profiles and quote collage (preview-only proof slots).
- form: restyled only; all field names, ids, data- attributes, Turnstile container and submit logic untouched.

## Tabs placement decision
Home audience-grid -> segmented pills (matches the reference's audience tabs). Audience pages "included" cards -> vertical role tabs (matches the reference's feature tabs). Both use src/scripts/tabs.ts: role tablist/tab/tabpanel, aria-selected, aria-controls, click, Arrow keys, Home/End; inactive panel text stays in the HTML; no-JS shows every panel.

## Small decisions
- Hover on the mega panel opens it, and a click on the trigger keeps it open (a pointer click would otherwise close what the hover just opened); Escape or leaving closes it.
- Review marks (proposed-claim side tab and dot) kept; dots in check lists sit in a reserved right gutter so they never cover text.
- Eyebrow-only section heads close up (40px) so the label does not float above its block.
