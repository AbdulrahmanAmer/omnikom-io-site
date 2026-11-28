/* Cloudflare Pages Function: /api/advisor-report (the Advisor's session report, omnikom.io only). The code is code/main
   factory/advisor/report/endpoint.mjs, copied byte for byte with its sha256 pinned (src/lib/advisor/). The report is OFF unless the
   environment variable ADVISOR_REPORT_ON is "1": without it this answers 204 and stores nothing (head 20:40, until C4's redact.mjs
   pin is swapped). Production never sets it. */
import { onRequest as store } from "../../../src/lib/advisor/report/endpoint.mjs";

export function onRequest(context) {
  if (context.env?.ADVISOR_REPORT_ON !== "1") return new Response(null, { status: 204 });
  return store(context);
}
