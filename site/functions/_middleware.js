/**
 * Cloudflare Pages Function (middleware): answers 410 Gone, with a small noindex page, for the old omnikom.io URLs whose
 * topic has no page on the new site. Source of truth: the "410 gone" rows of migration/redirect-map.md (35 paths,
 * kept in step by tools/check-redirects.mjs when that exists; until then compare by hand). _redirects cannot answer 410, so this is the only place.
 * The 301 rows live in public/_redirects. Every other request passes straight through to the static site.
 */
const GONE = new Set([
  "/ai-automation",
  "/alternatives/ai-answering-services",
  "/alternatives/shared-lead-marketplaces",
  "/industries",
  "/industries/automotive",
  "/industries/b2b",
  "/industries/commercial-services",
  "/industries/dental",
  "/industries/education",
  "/industries/financial-services",
  "/industries/hvac",
  "/industries/insurance",
  "/industries/legal",
  "/industries/med-spa",
  "/industries/roofing",
  "/industries/solar",
  "/industries/staffing",
  "/partnerships",
  "/reactivation/automotive-equity-mining",
  "/reactivation/dental-hygiene",
  "/reactivation/hvac-database",
  "/reactivation/med-spa-leads",
  "/reactivation/solar-aged-leads",
  "/revenue-infrastructure",
  "/revenue-lanes/enterprise",
  "/revenue-lanes/expansion",
  "/revenue-lanes/multi-market",
  "/revenue-lanes/reactivation",
  "/revenue-lanes/validation",
  "/revenue-lanes/white-label",
  "/speed-to-lead",
  "/vs/ai-answering-service-vs-outbound-engine",
  "/vs/in-house-bdc-vs-outsourced-bdc",
  "/vs/lead-gen-agency-vs-owned-outbound",
  "/vs/outsourced-sdr-vs-in-house",
]);

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>410 Gone | Omnikom</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#e5e6eb;color:#0a0a0a;font:16px/1.5 system-ui,sans-serif}main{padding:24px;text-align:center}a{color:inherit}</style>
</head>
<body>
<main>
<h1>410 Gone</h1>
<p>This page is no longer available.</p>
<p><a href="/">Omnikom</a></p>
</main>
</body>
</html>
`;

export async function onRequest(context) {
  const { request } = context;
  if (request.method === "GET" || request.method === "HEAD") {
    const path = new URL(request.url).pathname.replace(/\/+$/, "").toLowerCase();
    if (GONE.has(path)) {
      return new Response(request.method === "HEAD" ? null : PAGE, {
        status: 410,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex",
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "strict-origin-when-cross-origin",
        },
      });
    }
  }
  return context.next();
}
