// POST /api/public/site-helper: Omnikom Advisor. Logic in deploy/lib/advisor.js.
import knowledge from "../../../lib/knowledge.json";
import { handleAdvisor } from "../../../lib/advisor.js";

export const onRequestPost = ({ request, env }) => handleAdvisor(request, env, knowledge);
