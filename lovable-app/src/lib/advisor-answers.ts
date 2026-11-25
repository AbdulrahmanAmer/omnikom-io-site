// Omnikom Advisor's no-AI answers: picks the site's own answer that best fits a typed question.
// Used by the /api/public/site-helper function when no AI key is set or the AI service fails, so the
// Advisor always answers with Omnikom's published wording. No imports: the Pages Function bundles it.

export interface SiteFact {
  question: string;
  answer: string;
  /** words that point strongly at this fact */
  keywords?: string[];
}

const STOP = new Set(
  "a an and are as at be but by can could do does for from has have how i if in into is it its me my of on or our so that the their them then there these they this to us was we what when where which who why will with would you your yours about any get just tell want need please".split(
    " ",
  ),
);

const SYNONYMS: Record<string, string> = {
  cost: "price",
  costs: "price",
  pricing: "price",
  priced: "price",
  fee: "price",
  fees: "price",
  charge: "price",
  rate: "price",
  rates: "price",
  expensive: "price",
  cheap: "price",
  budget: "price",
  much: "price",
  month: "price",
  monthly: "price",
  dollars: "price",
  included: "include",
  includes: "include",
  including: "include",
  inclusion: "include",
  guaranteed: "guarantee",
  guarantees: "guarantee",
  promise: "guarantee",
  results: "guarantee",
  database: "crm",
  records: "crm",
  record: "data",
  system: "crm",
  onboarding: "setup",
  onboard: "setup",
  launch: "setup",
  begin: "setup",
  start: "setup",
  started: "setup",
  callers: "caller",
  calling: "caller",
  call: "caller",
  calls: "caller",
  cold: "caller",
  dialer: "caller",
  sellers: "seller",
  homeowners: "homeowner",
  owners: "homeowner",
  isas: "isa",
  nurture: "isa",
  conversion: "isa",
  transactions: "transaction",
  coordinator: "transaction",
  coordination: "transaction",
  closing: "transaction",
  marketer: "marketing",
  social: "marketing",
  listings: "marketing",
  ads: "marketing",
  services: "service",
  offer: "service",
  offers: "service",
  do: "service",
  markets: "market",
  states: "market",
  state: "market",
  territory: "market",
  hours: "schedule",
  time: "schedule",
  zones: "schedule",
  timezone: "schedule",
  teams: "team",
  brokerages: "brokerage",
  investors: "investor",
  wholesalers: "wholesaler",
  replace: "crm",
  dedicated: "dedicated",
  shared: "dedicated",
};

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .split(/[^a-z0-9$]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => SYNONYMS[w] ?? (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w));
}

export interface SiteAnswer {
  text: string;
  matched: boolean;
}

export const NO_MATCH_TEXT =
  "I can answer questions about pricing, what is included, our services, how setup works, and who we work with. For anything else, our team can help directly: [Get started](/get-started).";

export function answerFromSite(question: string, facts: SiteFact[]): SiteAnswer {
  const q = tokens(question.slice(0, 500));
  if (!q.length) return { text: NO_MATCH_TEXT, matched: false };
  let best: { fact: SiteFact; score: number } | undefined;
  for (const fact of facts) {
    const strong = new Set((fact.keywords ?? []).flatMap(tokens));
    const head = new Set(tokens(fact.question));
    const body = new Set(tokens(fact.answer));
    let score = 0;
    for (const w of new Set(q)) {
      if (strong.has(w)) score += 3;
      else if (head.has(w)) score += 2;
      else if (body.has(w)) score += 0.5;
    }
    if (!best || score > best.score) best = { fact, score };
  }
  if (!best || best.score < 2) return { text: NO_MATCH_TEXT, matched: false };
  return { text: best.fact.answer, matched: true };
}
