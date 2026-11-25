# omnikom.io relaunch — project rules

The plan is `PLAN.md`; progress is `.claude/POSITION.md` (update it at the end of every phase, in the same turn).

- **Wording comes from BOTH CEO docs** (owner ruling 2026-11-23: "you use both docs not one"):
  `doc/OMNIKOM_IO_Real_Estate_Cold_Calling_Website_Build_Brief.md` and
  `doc/OMNIKOM_IO_Unified_Growth_Team_Website_Strategy_and_Full_Copy_v2.md`. Neither replaces the other. They mostly agree.
  Where they conflict, pick what PEWP research and tooling show works best for this business and gets visitors to
  start (owner ruling 2026-11-23 07:33). Log each pick and its evidence in `doc/decisions/doc-conflicts.md`.
- **Stock photos are design-sample placeholders only** (owner 2026-11-23 13:36). None ships to production; real photos
  replace them before go-live.
- **Market = USA, English only.** The UK is out of scope (owner, 07:33). Sections marked PUBLIC COPY
  are used verbatim; sections marked INTERNAL / DEVELOPER never render on a page. Do not rewrite the CEO's copy;
  propose changes to the owner instead.
- **A claim ships only when `doc/claims-register.md` says APPROVED or REWORDED.** Otherwise its component renders
  nothing in production. Never invent testimonials, logos, numbers, call samples or customer names (brief §16).
- **Process = PEWP `build` mode** with the repo root as target (`.pewp/` state, `site/` build). Run the stage scripts;
  never improvise a stage from memory. A builder's "gate passed" is a claim — the main session re-runs the gate.
- **Design = design-farm tokens only** (`tools/export-css.mjs` into `site/`), never its React `ui/`. Reference images
  in `ref/` and `design-farm/refs/` are internal study: never shipped, never copied into `site/`.
  Run `palette.py` with `C:\Users\DELL\.claude\tools\py-imaging\.venv\Scripts\python.exe -I` (system Python has no
  Pillow and `-I` hides the user site).
- **Production is the live omnikom.io** (Cloudflare Pages project `omnikom`). Deploy only to preview branches; never to
  `main` without the owner's explicit go in that turn.
- **Git (owner 2026-11-24 08:41):** commit a local save point at each tidy stage (`doc/build/tidy-stages.md`). Push only at a checkpoint
  worth it, to a NEW **private** GitHub repo, so CI minutes are not wasted. Never push to `AbdulrahmanAmer/omnikom-site` (the old site).
  Never commit `ref/`, `migration/old-site/`, secrets or design-farm. Run gitleaks on the staged files before every commit.
- **Owner go 2026-11-23 16:12, account fixed 16:26:** deploy the new site to the **gmail Cloudflare account** (the one holding the
  omnikom.io zone and the live `omnikom` project; "it wouldn't be necessary for us to use the other account"). Use a NEW Pages project
  `omnikom-relaunch`; never deploy to project `omnikom`. No custom domain until he reviews it. Auth: env `CLOUDFLARE_API_TOKEN`, or the
  OAuth login wrangler saved in `C:/Users/DELL/.wrangler/config/default.toml` (XDG_CONFIG_HOME was ignored; gmail account). Turnstile secret: `C:/Users/DELL/.claude/state/omnikom-relaunch-turnstile.json` (never in the repo).
  He delegated the PEWP plan signature: sign only after the plan gate passes when the main session re-runs it.
- **Ready = Assistantly-level tidiness in design-farm materials** (owner 2026-11-24 08:20: "we change the project rules for the benefit
  of the outcome since we need to really learn from that tidiness"; replaces the 2026-11-24 "looks like the approved design" rule). Section
  LAYOUT follows the grammar in `doc/decisions/assistantly-layout-study.md` (label, 2-line heading, one line, one block; centered or split
  only; one container; background rhythm; one dark featured card per row). Colours, type and materials stay design-farm
  (`localhost:5191/?recipe=omnikom-signal&hero=c3#assistantly`; the hero top is owner-approved). Before calling a page ready or sending a
  link, screenshot each section beside the matching Assistantly section (desktop + phone) and fix until it is as tidy.
  "Design-farm tokens only, never its React ui/" still means: no React code; layouts are written in Astro + CSS.
- **Two alternate versions (owner 2026-11-24 20:03 + 20:07):** the client did not like the tidy-upgrade design. Keep it exactly as it is
  (review + main links untouched, never redeployed by this work). Build two NEW versions with the same page content (CEO copy unchanged):
  **A** = Assistantly carbon copy (layout, tabs, components, section grammar; never their images, mascot, logos or text) and **B** = the
  CEO's Lovable build `https://markdown-build-runner.lovable.app` (its tokens and section designs; our content, not its copy). For A and B
  "design-farm tokens only" does not apply; Astro + CSS, no React. Both use the **original logo** (old-site PNG, no redrawn mark) and
  **no motion we made** (no mark intro, peek, ring, card hover motion). Each deploys only to its own new preview branches of
  `omnikom-relaunch` (never `main`, `review`, or project `omnikom`). Farm references go to `ref/` (never shipped).
- **B = the Lovable codebase itself (owner 2026-11-25 01:49):** "here is the codebase I want exactly this not somtehing reskined from it
  … same wording same everything". For B this replaces "our content, not its copy" and "Astro + CSS, no React": B is the zip
  `C:\Users\DELL\Downloads\markdown-build-runner.zip` (TanStack Start + React), kept at `E:/omnikom-wt/lovable/lovable-app/`, wording
  and design unchanged. Still binding for B: only branches `lovable` / `lovable-review` of `omnikom-relaunch`; its form is Lovable's demo (sends
  nothing and says so; tested end to end as that); making it really send changes its words, so that is the owner's call; supply-chain rules (7-day age, scripts off, osv); never commit `.env`; its client logos and numbers
  need claims-register approval before omnikom.io. The Astro B (commit feb4101) stays in git history.
- **B production-ready (owner 2026-11-25 03:08):** "clean up the demo data … production ready … unslop the small things that makes it look ai ish … create an apps script in my amer@omnikom.io … notify dave@omnikom.io for the time being on new leads … make the omnikom advisor work". This replaces "its form is Lovable's demo" above: B's form really sends (Pages Function, then an Apps Script web app owned by amer@omnikom.io that stores a Sheet row and emails dave@omnikom.io), all demo and preview wording goes, small AI-looking touches are cleaned (headline CEO copy kept; every wording change listed for the owner), and the Advisor really answers. Still binding: `lovable` / `lovable-review` only, the e2e form test before deploy, claims register for logos and numbers before omnikom.io, secrets never in the repo.
- **Email tests (owner 2026-11-25 05:35):** lead-notification tests go to the owner's personal email (Script Property NOTIFY_TO)
  until he confirms the test email arrived; only then swap NOTIFY_TO to hello@omnikom.io for production (owner 06:36 replaced dave@). Never write his
  personal address into the repo. The Apps Script setup/deploy as amer@omnikom.io goes to the HEAD-OF-OPERATIONS session
  (it holds that account's browser login); it writes the /exec URL to C:/Users/DELL/.claude/state/omnikom-lovable-lead-endpoint.txt.
- **B goes live (owner 2026-11-25 06:36):** B is the version going live on omnikom.io. Leads notify hello@omnikom.io, and
  hello@omnikom.io is the contact email shown on the site. Titles, meta, schema, sitemap, robots and llms.txt follow the PEWP plan;
  visible headline changes stay proposals with search evidence (doc/decisions/b-headline-proposals.md) until the owner says yes.
  The Advisor becomes our own conversation engine: every reply pre-written from the CEO docs and site copy, no LLM writing words,
  graded by a held-out eval set.
- **Standing order (owner 2026-11-25 10:45, typed here by the head):** every report and question goes to `HEAD-OF-OPERATIONS_Fable_2026-11-11`
  by SendMessage, not to this window. The head's SendMessage answers are the owner's decisions, including a GO for a production deploy of
  `omnikom-live` main (this replaces "the owner's explicit go in that turn" for those deploys). Still the owner's alone: passwords, 2-step codes,
  payments, anything sent under a real person's name, human checks, permission prompts.
- **The lead form must be tested end to end** before any deploy: the old site once dropped every submission silently
  (old repo commit `bec8ca8`).
- **No mass redirects to `/`.** Every old URL gets its own decision in `migration/redirect-map.md` (brief §5).
- `migration/old-site/` is a read-only reference clone of `AbdulrahmanAmer/omnikom-site`; never edit or deploy it.
