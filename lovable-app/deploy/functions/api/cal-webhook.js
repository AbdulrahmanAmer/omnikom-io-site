/* Cloudflare Pages Function: POST /api/cal-webhook (Cal.com booking webhook). The logic and its notes are in
   deploy/lib/cal-webhook.js, so unit tests can load it without the Pages runtime. */
export { onRequestPost } from "../../lib/cal-webhook.js";
