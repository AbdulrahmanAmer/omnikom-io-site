// The Lovable app's /api/public/site-helper answers this when LOVABLE_API_KEY is not set
// (src/lib/site-helper.server.ts). This host has no Lovable AI key, so it gives the same answer.
export function onRequestPost() {
  return Response.json({ message: 'Omnikom Advisor is not available yet.' }, { status: 401 });
}
