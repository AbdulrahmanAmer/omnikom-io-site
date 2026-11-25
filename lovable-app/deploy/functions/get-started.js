// Serves the app's own prerendered page for each ?interest= value the site links to,
// so a page opened straight from such a link starts with the same boxes ticked as the app would render.
const VARIANTS = new Set([
  "cold-calling",
  "isa-follow-up",
  "isa",
  "marketing",
  "transaction-support",
  "transaction",
  "production-team",
  "not-sure",
]);
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const interest = url.searchParams.get("interest");
  if (interest && VARIANTS.has(interest)) {
    const res = await context.env.ASSETS.fetch(new URL("/__variants/get-started/" + interest, url));
    if (res.ok) return new Response(res.body, { status: 200, headers: res.headers });
  }
  return context.next();
}
