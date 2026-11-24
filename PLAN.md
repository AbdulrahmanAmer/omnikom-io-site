# omnikom.io relaunch — end-to-end plan

Goal: replace the live multi-industry omnikom.io with the single-offer real-estate cold-calling site described in
the two CEO docs (`doc/OMNIKOM_IO_Real_Estate_Cold_Calling_Website_Build_Brief.md` and `doc/OMNIKOM_IO_Unified_Growth_Team_Website_Strategy_and_Full_Copy_v2.md`), **on the same domain, without losing the
search equity or the lead flow of the current site.**

Process owner: the PEWP skill (`~/.claude/skills/programmatic-enterprise-web-performance`, mode `build`, plus
`migrate` and `launch`). Design language: design-farm (`C:\Users\DELL\Documents\Omnikom\design-farm`).
Wording: BOTH CEO docs, verbatim for sections marked PUBLIC COPY. They work hand in hand. Where they conflict, pick what
PEWP research shows works best for this business and gets visitors to start, and log it in
`doc/decisions/doc-conflicts.md`. Claim gating: `doc/claims-register.md` (rebuilt from both docs).
**Market: USA, English only.** **Stack: Astro** (latest stable that passes the 7-day rule). **Design reference:**
https://assistantly.com/ through design-farm: learn from its structure, keep Omnikom's identity, copy nothing
(v2 §02.3, §16). Owner rulings 2026-11-23 07:26–07:33, see `.claude/POSITION.md`.
Progress: `.claude/POSITION.md` (update at the end of every phase).

`<P>` below = `C:\Users\DELL\.claude\skills\programmatic-enterprise-web-performance`. PEWP target = **this repo
root** (`E:\omnikom.io new website`): state lands in `.pewp/`, the built site in `site/` (PEWP's default).

---

## Phase 0 — Workspace and tool access  ✅ done 2026-11-23
- Repo created (git init), folders: `doc/ ref/ design/ site/ migration/ assets/`.
- design-farm: `npm run build` exit 0 (1641 modules). `palette.py` fixed via isolated venv
  `C:\Users\DELL\.claude\tools\py-imaging\.venv` (Pillow 13.0.0, released 2026-10-16, passes the 7-day rule).
- PEWP: `doctor.mjs` exit 0 (Node, Claude CLI, Chrome, GSC token connected); `build-site.mjs` and `start.mjs build`
  dry runs exit 0.
- Old site located: GitHub `AbdulrahmanAmer/omnikom-site`, branch
  `backup/2026-10-25/claude/codebase-cleanup-rebuild-5843b5` (3 CSS hashes match live). Cloudflare Pages project
  `omnikom` (strong evidence, account not yet checked). Live inventory saved: `migration/live-2026-11-23/`.

## Phase 1 — Baseline the old site BEFORE anything changes
Why first: once DNS points at the new build, the old traffic, links and form behaviour cannot be measured again.
1. Clone the old source read-only into `migration/old-site/` (gitignored):
   `gh repo clone AbdulrahmanAmer/omnikom-site migration/old-site -- -b backup/2026-10-25/claude/codebase-cleanup-rebuild-5843b5`
   Extract: `functions/api/book.js`, `rise-list.js`, `tools/integrations/*.gs` (where leads go today), any
   `_redirects`/`_headers`, legal page text, the real-estate pages, logo masters.
2. Snapshot the live site: `node "<P>/scripts/start.mjs" audit-live https://omnikom.io --client omnikom-io` (plan),
   then `--go`. Gives the snapshot `migrate.mjs` needs and a free technical audit of the old site.
3. Prove Search Console covers `sc-domain:omnikom.io` (token exists; property access UNPROVEN), then export 90 days
   of page traffic + "Top linked pages". Without it, the redirect map is guesswork.
4. `wrangler whoami` + `wrangler pages project list` with the owner: confirm project `omnikom`, its production
   branch, env vars/secrets (Turnstile secret, Sheets credentials).
- **Done when:** `migration/old-site/` exists, a `site-checks/omnikom.io` snapshot exists, GSC export saved in
  `migration/`, hosting facts written to `migration/hosting.md`.

## Phase 2 — PEWP build: intake → research → plan
1. Write `.pewp/intake-answers.json` with only what the two docs state, plus the owner's answers country = US and
   language = English (`answeredBy: "owner"`, 07:33) (name, domain, offer, audience, goals,
   competitors, constraints, vocabulary, notOffer, existing.site). Fields stamped `answeredBy: "owner"` only when
   the owner actually answers. `industry: null` (no PEWP rule file fits a B2B calling vendor; `real-estate-agent`
   would falsely demand broker licences).
2. `node "<P>/scripts/build-site.mjs" "E:\omnikom.io new website" --brief doc/OMNIKOM_IO_..._Brief.md` (plan) → owner
   go → `--go`. Answer every `NEEDS-INPUT` batch as pickable options.
3. `research.mjs <target> --dry` for cost; approve if > 150 calls.
4. Owner signs `approve.mjs <target> targets` and `plan`. **Scope check (design step 9):** candidate pages come from
   both docs. First brief: `/ /how-it-works/ /pricing/ /case-studies/ /contact/ /about/` + legal + 4 SEO pages (§12).
   v2 §04: `/ /cold-calling/ /how-it-works/ /pricing/ /results/ /about/ /get-started/ /faq/ /thank-you/` + 4 persona
   pages + legal. The overlaps (`/case-studies/`↔`/results/`, `/contact/`↔`/get-started/`, SEO pages↔persona pages)
   are settled by research and logged in `doc/decisions/doc-conflicts.md`.
- **Done when:** `.pewp/plan/sitemap.json` + briefs exist, both approvals signed, driver prints `WAITING-FOR-BUILDER`.

## Phase 3 — Design language (design-farm → PEWP design stage → `DESIGN.md`)
1. Capture https://assistantly.com/ (home, `/process`, `/pricing`, `/industries/real-estate`, `/reviews`,
   `/case-studies`) at desktop and phone width into `ref/assistantly/`. Internal study only, never shipped. Polite:
   GET only, one page at a time. The owner may add more images to `ref/`.
2. Harvest each into design-farm (`skills/harvest/SKILL.md`): `refs/005-…`, measured with
   `C:\Users\DELL\.claude\tools\py-imaging\.venv\Scripts\python.exe -I tools/palette.py …`, facets, a named recipe
   `omnikom-io`. Brand base = the **live** brand (ink `#0A0A0A`, lime `#B4D42D`, royal `#1B1FA8`, Sora/Inter) unless
   the owner rules otherwise — design-farm's `omnikom-night` uses `#a8d41a`/Inter Tight, and the logo measures
   `#ACC804`: **one lime must be ruled** before tokens are final.
3. Export tokens: `node tools/export-css.mjs --strip --out "E:\omnikom.io new website\site\src\styles\tokens.css"`
   (no `--fonts`: fonts are self-hosted; trim unused palettes). Site uses tokens only — never design-farm's React `ui/`.
4. PEWP `stages/design.md` steps 1–9: asset inventory → 3–6 concept-led greyscale directions → owner picks →
   branded comp (home) → `sizing.md` → layering check → per-section audit (every section ≥ 7/10) → `DESIGN.md`
   (five-line direction, tokens, components with all states, motion script) → owner signs.
- **Done when:** `DESIGN.md` signed by the owner. No page code before this.

## Phase 4 — Build `site/`
- Stack: **Astro** (D-01 ruled), static output, typed content collections for the v2 §17 content model, a Pages
  Function for the form, Cloudflare Pages, trailing-slash URLs.
- Copy: brief PUBLIC COPY verbatim; one H1 per page; INTERNAL sections never rendered.
- Claims: each claim component reads `doc/claims-register.md` status; non-APPROVED renders nothing in production.
- Form (`/get-started/` per v2 or `/contact/` per the first brief, picked in Phase 2; + header CTA): new fields (business type, caller count 1–5+, target market, optional CRM);
  `?callers=N` prefill; Turnstile kept; `/api/book` Pages Function updated for the new schema; no-JS path works.
  **The old site once dropped every submission silently (commit `bec8ca8`) — a real end-to-end test is mandatory.**
- Pricing selector: optional, $1,299 × N, works without JS.
- Required files: `_headers` (HSTS + COOP — check COOP does not break Turnstile), `_redirects` (from Phase 6),
  `/llms.txt`, `robots.txt` (keep the AI-bot allow list), `sitemap.xml` with slash URLs, JSON-LD (Organization,
  Service; FAQPage only for visible FAQs).
- Builder writes its build command to `.pewp/builder/build-command.txt` (PEWP GT-013 double-build check).

## Phase 5 — Gates (each run by the main session, not trusted from the builder)
1. `build-site.mjs <target> --go --builder-done --site site --strict` (PEWP plan gate, GT-013).
2. `node "<P>/scripts/writing-gate.mjs" site` (WG-1…7).
3. PEWP `audit-repo` checker on `site/` (coordinator.md, Sonnet agent).
4. design-farm/PEWP section shots + `DSN-001…011` design tells; render gate (0 console errors, no overflow) at
   1366×650, 1536×730, 390×844.
5. Accessibility: keyboard, labels, contrast AA, accordion and audio player roles.

## Phase 6 — Migration of the 60 indexed URLs (`migration/`)
- `migrate.mjs https://omnikom.io site --stage inventory|map|baseline|gate|monitor`, fed by the Phase 1 snapshot +
  GSC export. Output: `site/_redirects`.
- Rules: no mass redirect to `/` (brief §5, soft-404s). `/pricing-explained` → `/pricing/`;
  `/industries/real-estate`, `/realestaterell`, `/vs/in-house-isa-vs-outsourced` → closest real-estate page;
  the ~49 off-topic pages: 301 to a genuine equivalent, keep as a resource, or 410 (needs a Function — Pages
  `_redirects` has no 410). No redirect chains (`/x` → `/x/` → target).
- Owner signs the map (`migration/redirect-map.md`) before launch.

## Phase 7 — Pre-publish approvals and launch
1. Every row of `doc/claims-register.md` is APPROVED / REWORDED / DROPPED (hidden). Legal pages counsel-reviewed.
2. Deploy to a **Pages preview branch** only (never `main`) → `launch.mjs --init` ledger → `--check` until every
   item is PASS or allowed-BLOCKED.
3. Owner go → production deploy → submit sitemap in GSC → `migrate.mjs --stage monitor`.
- **Never deploy to production or push without the owner's explicit go.**

## Phase 8 — After launch
`measure.mjs https://omnikom.io --init --property sc-domain:omnikom.io`, then monthly. Phase 2 of the brief: real
call samples, case studies, the four SEO landing pages, conversion tests.

---

## Owner decisions needed (blocking order)
| ID | Decision | Blocks |
|---|---|---|
| D-01 | Site stack: Astro static vs reuse the old hand-assembled HTML tooling | Phase 4 |
| D-02 | Brand base: keep live brand and freshen via refs, or new look from refs | Phase 3 |
| D-03 | Which lime is canonical (`#B4D42D` live CSS / `#A8D41A` brand README / `#ACC804` logo) | tokens |
| D-04 | Reference images for `ref/` | Phase 3 |
| D-05 | Market country/language (US/English implied by brief §16) | intake |
| D-06 | Rotate the Cloudflare token committed as `Cloudflare T keys.txt` on branch `backup/2026-10-25/snapshot` of `omnikom-site` | any deploy |
| D-07 | Claims register approvals (C-01…C-15) and inputs I-01…I-07 | publishing only |

## Known blocked capabilities (PEWP doctor, 2026-11-23)
| Capability | Unblocks with | Needed for |
|---|---|---|
| PageSpeed Insights | free `PSI_API_KEY` | launch L-B9, speed proof |
| Bing Webmaster | free `BING_WEBMASTER_KEY` | keyword volumes, backlinks for migration |
| Chrome UX Report | free `CRUX_API_KEY` | real-visitor speed |
| Common Crawl graph | ~11 GB download into `D:/seo-kit-cache` | authority research (optional) |
| Gemini | `GEMINI_API_KEY` + terms ack | AI-citation research (optional) |
| TCPA/TSR/DNC claim rules | no PEWP industry file exists (NOT BUILT) | automated claim checking; counsel review covers it meanwhile |

## Tidy upgrade (owner 2026-11-24 08:20 and 08:37)
Built in stages per `doc/build/tidy-stages.md`; grammar in `doc/decisions/assistantly-layout-study.md`. One layer per stage, each with a measured gate.
