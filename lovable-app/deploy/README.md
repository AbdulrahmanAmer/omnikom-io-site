# Hosting the Lovable build (Omnikom version B)

The app is the CEO's Lovable codebase. Its Cloudflare Worker build is over the 3 MB free Workers limit, so the preview
links serve the app's own server-rendered HTML as static pages on Cloudflare Pages (project `omnikom-relaunch`, branches
`lovable` / `lovable-review` only), with small Pages Functions for the parts that need a server.

## Deploying: one script, nothing else
`node deploy/deploy.mjs <out>/public --branch <name>` (production: `--branch main --production`, only on the head's go) runs wrangler from
`lovable-app/deploy` without `CLOUDFLARE_API_TOKEN`, refuses a deploy that would carry no Pages Functions
(`functions/api/lead.js` missing: the 405 fault of deploy afdbd964), and after every deploy POSTs an empty JSON body to
`<deployment url>/api/lead`, failing unless the answer is HTTP 400. `node deploy/deploy.mjs --probe <url>` runs the probe alone.
Tests: `src/test/deploy-guard.test.ts`.

## Build and check (all of it before any deploy)
1. `bun install --ignore-scripts` (bunfig.toml: no package younger than 7 days), then `bun run build`.
2. `node deploy/assemble.mjs <out>`: runs the built worker on port 8850, saves every page with `deploy/prerender.mjs`
   into `<out>/public`, appends the security headers below, then stops the worker and deletes
   `.wrangler/deploy/config.json` (nitro's redirect, which would make `wrangler pages` run the Worker instead of
   `deploy/functions`).
3. Gates: `tsc --noEmit`, `bun run test` (unit tests, including the lead and Advisor servers),
   `node integrations/apps-script/test-code.mjs`, then the end-to-end form test `node deploy/e2e-form.mjs`
   (real browser, real Pages Functions, a stand-in lead sheet; steps A1-A7, B, C). The form must pass it before any deploy:
   the old site once dropped every submission silently (old repo commit bec8ca8).
4. Before a deploy, also `bun run test:mutation` (StrykerJS, see stryker.config.mjs) and the render gate, with
   screenshots from `node deploy/check.mjs shots`.

## Pages Functions (`deploy/functions`, logic in `deploy/lib`)
- `api/lead.js` -> `lib/lead.js`: the Get Started form. Checks the fields, the spam check (Turnstile) and the rate
  limit, then sends the lead to the Apps Script lead sheet (`integrations/apps-script`). The visitor sees "sent" only
  when the sheet answered `ok:true`. Stores the consent answer with its wording version and exact words
  (`lib/consent.js`, which the form also renders).
- `get-started.js`: serves the matching prerendered page for `?interest=`; without it a page opened from a
  "Build My Team" link throws React error #418 (hydration mismatch) and redraws.

## Secrets (encrypted Pages secrets on the preview environment, never in the repo or the site files)
| name | used by | |
|---|---|---|
| `TURNSTILE_SECRET` | lead | the spam check's secret key |
| `LOVABLE_LEAD_ENDPOINT` | lead | the Apps Script web app URL |
| `LEAD_SHARED_SECRET` | lead | the same value as the Apps Script's SHARED_SECRET property |
| `LEAD_RATE_LIMIT` | lead | optional override |

After each deploy, scan every served file for `sk-ant-` (the key must never reach a browser).

## Headers appended
```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/__variants/*
  X-Robots-Tag: noindex
```
