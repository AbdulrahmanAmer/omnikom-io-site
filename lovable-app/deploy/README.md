# Static hosting for the Lovable build (Omnikom version B)

The app is the CEO's Lovable codebase, unchanged in wording and design. Its Cloudflare Worker build is 4.3 MB
compressed (over the 3 MB free Workers limit), so the preview links serve the app's own server-rendered HTML as static
pages on Cloudflare Pages (project `omnikom-relaunch`, branches `lovable` / `lovable-review` only).

1. `bun install --ignore-scripts` (bunfig: 7-day minimum release age), then `bun run build`.
2. Run the built worker: `wrangler dev --config .output/server/wrangler.json --compatibility-date 2026-11-23 --port 8850 --local`.
3. `node deploy/prerender.mjs http://127.0.0.1:8850 .output/public <out>/public` saves every page, the 404 page and one
   `/get-started?interest=…` page per value the site links to.
4. Copy `deploy/functions` to `<out>/functions`; append the security headers below to `<out>/public/_headers`.
5. Check: `wrangler pages dev public` in `<out>`, the render gate, and `node deploy/check.mjs form <url>`.

Functions:
- `get-started.js`: serves the matching prerendered page for `?interest=`; without it a page opened from a
  "Build My Team" link throws React error #418 (hydration mismatch) and redraws.
- `api/public/site-helper.js`: answers like the app does with no `LOVABLE_API_KEY` (401, "Omnikom Advisor is not
  available yet."). The AI part of the Advisor needs an AI key to work; the scripted enquiry works without one.

Headers appended:
```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/__variants/*
  X-Robots-Tag: noindex
```
