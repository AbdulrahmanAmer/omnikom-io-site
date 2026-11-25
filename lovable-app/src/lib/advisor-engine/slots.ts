// What the visitor has told the Advisor so far, pulled out of free text: how many callers, team size, where they
// work, what kind of business they run, which CRM, which services they asked about. Pure functions, no state.

export type Biz = "team" | "brokerage" | "investor" | "wholesaler";
export type AskKey = "callers" | "market" | "biz" | "crm" | "team";

export interface Slots {
  /** callers as a number (the low end of a range) */
  n?: number | undefined;
  nHigh?: number | undefined;
  /** callers as the visitor said it ("3", "2 to 4", "a few") */
  callers?: string | undefined;
  /** team size as the visitor said it */
  team?: string | undefined;
  /** the market in focus ("Dallas, TX", "Texas") and every market mentioned */
  market?: string | undefined;
  markets?: string[] | undefined;
  biz?: Biz | undefined;
  crm?: string | undefined;
  /** interest codes of the services asked about: cold-calling, isa, marketing, transaction, production-team */
  services?: string[] | undefined;
}

const WORD_NUMBERS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  eighteen: 18,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  dozen: 12,
  couple: 2,
  pair: 2,
  single: 1,
};

const NUM = "(?:\\d{1,3}|" + Object.keys(WORD_NUMBERS).join("|") + ")";

export function numberOf(word: string): number | undefined {
  const w = word.toLowerCase();
  if (/^\d+$/.test(w)) return Number(w);
  return WORD_NUMBERS[w];
}

const STATES: Array<[string, string]> = [
  ["alabama", "AL"],
  ["alaska", "AK"],
  ["arizona", "AZ"],
  ["arkansas", "AR"],
  ["california", "CA"],
  ["colorado", "CO"],
  ["connecticut", "CT"],
  ["delaware", "DE"],
  ["florida", "FL"],
  ["georgia", "GA"],
  ["hawaii", "HI"],
  ["idaho", "ID"],
  ["illinois", "IL"],
  ["indiana", "IN"],
  ["iowa", "IA"],
  ["kansas", "KS"],
  ["kentucky", "KY"],
  ["louisiana", "LA"],
  ["maine", "ME"],
  ["maryland", "MD"],
  ["massachusetts", "MA"],
  ["michigan", "MI"],
  ["minnesota", "MN"],
  ["mississippi", "MS"],
  ["missouri", "MO"],
  ["montana", "MT"],
  ["nebraska", "NE"],
  ["nevada", "NV"],
  ["new hampshire", "NH"],
  ["new jersey", "NJ"],
  ["new mexico", "NM"],
  ["new york", "NY"],
  ["north carolina", "NC"],
  ["north dakota", "ND"],
  ["ohio", "OH"],
  ["oklahoma", "OK"],
  ["oregon", "OR"],
  ["pennsylvania", "PA"],
  ["rhode island", "RI"],
  ["south carolina", "SC"],
  ["south dakota", "SD"],
  ["tennessee", "TN"],
  ["texas", "TX"],
  ["utah", "UT"],
  ["vermont", "VT"],
  ["virginia", "VA"],
  ["washington dc", "DC"],
  ["washington d c", "DC"],
  ["washington", "WA"],
  ["west virginia", "WV"],
  ["wisconsin", "WI"],
  ["wyoming", "WY"],
  ["district of columbia", "DC"],
];

/** Abbreviations that are also ordinary words: only read as states in "Dallas, TX" or "in TX" form. */
const AMBIGUOUS_ABBR = new Set([
  "OR",
  "IN",
  "ME",
  "OK",
  "HI",
  "ID",
  "OH",
  "LA",
  "PA",
  "DE",
  "MA",
  "AL",
  "CO",
  "DC",
]);

const CITIES: Array<[string, string]> = [
  ["dallas", "Dallas, TX"],
  ["fort worth", "Fort Worth, TX"],
  ["dfw", "Dallas-Fort Worth, TX"],
  ["houston", "Houston, TX"],
  ["austin", "Austin, TX"],
  ["san antonio", "San Antonio, TX"],
  ["el paso", "El Paso, TX"],
  ["phoenix", "Phoenix, AZ"],
  ["scottsdale", "Scottsdale, AZ"],
  ["tucson", "Tucson, AZ"],
  ["mesa", "Mesa, AZ"],
  ["atlanta", "Atlanta, GA"],
  ["savannah", "Savannah, GA"],
  ["miami", "Miami, FL"],
  ["orlando", "Orlando, FL"],
  ["tampa", "Tampa, FL"],
  ["jacksonville", "Jacksonville, FL"],
  ["fort lauderdale", "Fort Lauderdale, FL"],
  ["south florida", "South Florida"],
  ["charlotte", "Charlotte, NC"],
  ["raleigh", "Raleigh, NC"],
  ["durham", "Durham, NC"],
  ["nashville", "Nashville, TN"],
  ["memphis", "Memphis, TN"],
  ["knoxville", "Knoxville, TN"],
  ["chicago", "Chicago, IL"],
  ["detroit", "Detroit, MI"],
  ["cleveland", "Cleveland, OH"],
  ["columbus", "Columbus, OH"],
  ["cincinnati", "Cincinnati, OH"],
  ["indianapolis", "Indianapolis, IN"],
  ["minneapolis", "Minneapolis, MN"],
  ["kansas city", "Kansas City"],
  ["st louis", "St. Louis, MO"],
  ["saint louis", "St. Louis, MO"],
  ["denver", "Denver, CO"],
  ["colorado springs", "Colorado Springs, CO"],
  ["salt lake city", "Salt Lake City, UT"],
  ["las vegas", "Las Vegas, NV"],
  ["henderson", "Henderson, NV"],
  ["reno", "Reno, NV"],
  ["los angeles", "Los Angeles, CA"],
  ["san diego", "San Diego, CA"],
  ["san francisco", "San Francisco, CA"],
  ["bay area", "Bay Area, CA"],
  ["san jose", "San Jose, CA"],
  ["sacramento", "Sacramento, CA"],
  ["inland empire", "Inland Empire, CA"],
  ["seattle", "Seattle, WA"],
  ["tacoma", "Tacoma, WA"],
  ["portland", "Portland, OR"],
  ["boise", "Boise, ID"],
  ["albuquerque", "Albuquerque, NM"],
  ["oklahoma city", "Oklahoma City, OK"],
  ["tulsa", "Tulsa, OK"],
  ["new orleans", "New Orleans, LA"],
  ["baton rouge", "Baton Rouge, LA"],
  ["birmingham", "Birmingham, AL"],
  ["huntsville", "Huntsville, AL"],
  ["louisville", "Louisville, KY"],
  ["lexington", "Lexington, KY"],
  ["pittsburgh", "Pittsburgh, PA"],
  ["philadelphia", "Philadelphia, PA"],
  ["philly", "Philadelphia, PA"],
  ["baltimore", "Baltimore, MD"],
  ["boston", "Boston, MA"],
  ["new york city", "New York, NY"],
  ["nyc", "New York, NY"],
  ["brooklyn", "Brooklyn, NY"],
  ["long island", "Long Island, NY"],
  ["newark", "Newark, NJ"],
  ["buffalo", "Buffalo, NY"],
  ["hartford", "Hartford, CT"],
  ["providence", "Providence, RI"],
  ["milwaukee", "Milwaukee, WI"],
  ["omaha", "Omaha, NE"],
  ["des moines", "Des Moines, IA"],
  ["little rock", "Little Rock, AR"],
  ["charleston", "Charleston, SC"],
  ["greenville", "Greenville, SC"],
  ["richmond", "Richmond, VA"],
  ["virginia beach", "Virginia Beach, VA"],
  ["norfolk", "Norfolk, VA"],
  ["honolulu", "Honolulu, HI"],
  ["anchorage", "Anchorage, AK"],
  ["san marcos", "San Marcos, TX"],
  ["cape coral", "Cape Coral, FL"],
  ["fort myers", "Fort Myers, FL"],
  ["st petersburg", "St. Petersburg, FL"],
  ["akron", "Akron, OH"],
  ["toledo", "Toledo, OH"],
  ["dayton", "Dayton, OH"],
  ["madison", "Madison, WI"],
  ["spokane", "Spokane, WA"],
  ["fresno", "Fresno, CA"],
  ["bakersfield", "Bakersfield, CA"],
  ["stockton", "Stockton, CA"],
  ["tri state", "the tri-state area"],
  ["tri-state", "the tri-state area"],
  ["metro atlanta", "Atlanta, GA"],
];

const CRMS: Array<[string, string]> = [
  ["follow up boss", "Follow Up Boss"],
  ["followupboss", "Follow Up Boss"],
  ["fub", "Follow Up Boss"],
  ["gohighlevel", "GoHighLevel"],
  ["go high level", "GoHighLevel"],
  ["high level", "GoHighLevel"],
  ["ghl", "GoHighLevel"],
  ["podio", "Podio"],
  ["kvcore", "kvCORE"],
  ["kv core", "kvCORE"],
  ["boomtown", "BoomTown"],
  ["salesforce", "Salesforce"],
  ["hubspot", "HubSpot"],
  ["zoho", "Zoho"],
  ["pipedrive", "Pipedrive"],
  ["resimpli", "REsimpli"],
  ["lofty", "Lofty"],
  ["chime", "Chime"],
  ["real geeks", "Real Geeks"],
  ["realgeeks", "Real Geeks"],
  ["sierra interactive", "Sierra Interactive"],
  ["liondesk", "LionDesk"],
  ["wise agent", "Wise Agent"],
  ["top producer", "Top Producer"],
  ["brivity", "Brivity"],
  ["propertybase", "Propertybase"],
  ["airtable", "Airtable"],
  ["insightly", "Insightly"],
  ["jungo", "Jungo"],
  ["google sheets", "a spreadsheet"],
  ["google sheet", "a spreadsheet"],
  ["spreadsheet", "a spreadsheet"],
  ["spreadsheets", "a spreadsheet"],
  ["excel", "a spreadsheet"],
];

const escapeRe = (s: string) => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
const alt = (pairs: Array<[string, string]>) =>
  pairs
    .map(([k]) => k)
    .sort((a, b) => b.length - a.length)
    .map((k) => escapeRe(k).replace(/ /g, "[ -]"))
    .join("|");

const STATE_NAME_RE = new RegExp("\\b(" + alt(STATES) + ")\\b", "gi");
const CITY_RE = new RegExp("\\b(" + alt(CITIES) + ")\\b", "gi");
const CRM_RE = new RegExp("\\b(" + alt(CRMS) + ")\\b", "gi");
const ABBR_RE = /(?:^|[\s,(])([A-Z]{2})(?=$|[\s,.)?!])/g;
const STATE_BY_NAME = new Map(STATES.map(([n, a]) => [n, a]));
const STATE_ABBRS = new Set(STATES.map(([, a]) => a));
const ABBR_NAME = new Map<string, string>();
for (const [n, a] of STATES)
  if (!ABBR_NAME.has(a))
    ABBR_NAME.set(
      a,
      n.replace(/\b\w/g, (c) => c.toUpperCase()).replace("Washington Dc", "Washington, DC"),
    );
const CITY_BY_NAME = new Map(CITIES.map(([n, d]) => [n, d]));
const CRM_BY_NAME = new Map(CRMS.map(([n, d]) => [n, d]));
const norm = (s: string) => s.toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ");

export function findMarkets(raw: string): string[] {
  const found: Array<{ at: number; text: string }> = [];
  for (const m of raw.matchAll(CITY_RE)) {
    const text = CITY_BY_NAME.get(norm(m[0]));
    if (text) found.push({ at: m.index ?? 0, text });
  }
  const cityStates = new Set(found.map((f) => f.text.split(", ")[1]).filter(Boolean));
  for (const m of raw.matchAll(STATE_NAME_RE)) {
    const name = norm(m[0]);
    const abbr = STATE_BY_NAME.get(name);
    if (!abbr) continue;
    if (name === "washington" && /\bwashington\s+(?:d\.?c|dc)\b/i.test(raw)) continue;
    if (cityStates.has(abbr) && found.some((f) => f.text.endsWith(", " + abbr))) continue;
    const display = abbr === "DC" ? "Washington, DC" : (ABBR_NAME.get(abbr) ?? name);
    found.push({ at: m.index ?? 0, text: display });
  }
  for (const m of raw.matchAll(ABBR_RE)) {
    const abbr = m[1] ?? "";
    if (!STATE_ABBRS.has(abbr)) continue;
    const before = raw.slice(0, (m.index ?? 0) + (m[0].length - abbr.length));
    const cued = /(?:\bin|,)\s*$/i.test(before);
    if (AMBIGUOUS_ABBR.has(abbr) && !cued) continue;
    if (!AMBIGUOUS_ABBR.has(abbr) && abbr !== abbr.toUpperCase()) continue;
    if (found.some((f) => f.text.endsWith(", " + abbr) || f.text === ABBR_NAME.get(abbr))) continue;
    found.push({ at: m.index ?? 0, text: ABBR_NAME.get(abbr) ?? abbr });
  }
  found.sort((a, b) => a.at - b.at);
  return [...new Set(found.map((f) => f.text))].slice(0, 4);
}

export function findCrm(raw: string): string | undefined {
  for (const m of raw.matchAll(CRM_RE)) {
    const hit = CRM_BY_NAME.get(norm(m[0]));
    if (hit) return hit;
  }
  return undefined;
}

/** Replaces places and CRM names with placeholders so "do you work in Ohio" and "...in Texas" compare equal. */
export function maskNames(raw: string): string {
  return raw
    .replace(CITY_RE, " #loc ")
    .replace(STATE_NAME_RE, " #loc ")
    .replace(ABBR_RE, (full, abbr: string) => {
      if (!STATE_ABBRS.has(abbr) || AMBIGUOUS_ABBR.has(abbr)) return full;
      return full.replace(abbr, " #loc ");
    })
    .replace(CRM_RE, " #crm ");
}

interface Count {
  n: number;
  nHigh?: number;
  text: string;
}

const COUNT_RANGE = new RegExp("\\b(" + NUM + ")\\s*(?:-|to|or|and)\\s*(" + NUM + ")\\b");
const COUNT_ONE = new RegExp("\\b(" + NUM + ")\\b");

function countFrom(text: string): Count | undefined {
  const t = text.toLowerCase().replace(/[–—]/g, "-");
  if (/\b(?:a few|several|a handful)\b/.test(t)) return undefined;
  const range = COUNT_RANGE.exec(t);
  if (range) {
    const a = numberOf(range[1] ?? "");
    const b = numberOf(range[2] ?? "");
    if (a !== undefined && b !== undefined && b > a)
      return { n: a, nHigh: b, text: a + " to " + b };
  }
  const plus =
    /\b(\d{1,3})\s*\+/.exec(t) ??
    /\b(NUM)\s+or more\b/.exec(
      t.replace(new RegExp("\\b(" + NUM + ")\\b(?= or more)", "g"), "NUM"),
    );
  if (plus && /^\d+$/.test(plus[1] ?? ""))
    return { n: Number(plus[1]), text: plus[1] + " or more" };
  const orMore = new RegExp("\\b(" + NUM + ")\\s+or more\\b").exec(t);
  if (orMore) {
    const n = numberOf(orMore[1] ?? "");
    if (n !== undefined) return { n, text: n + " or more" };
  }
  if (/\b(?:a|the)?\s*couple\b/.test(t)) return { n: 2, text: "a couple" };
  if (/\bjust\s+me\b|\bsolo\b|\bby myself\b|\bonly me\b/.test(t)) return { n: 1, text: "just me" };
  const one = COUNT_ONE.exec(t);
  if (one) {
    const n = numberOf(one[1] ?? "");
    if (n !== undefined) return { n, text: String(n) };
  }
  return undefined;
}

const CALLER_UNIT =
  "(?:dedicated\\s+|full[- ]time\\s+|cold\\s+|extra\\s+|additional\\s+|more\\s+)*(?:cal+[ea]?rs?|callers?|seats?|cold callers?|reps?|dialers?)";
const CALLER_RE = new RegExp(
  "(.{0,24})\\b(" +
    NUM +
    "(?:\\s*(?:-|to|or|and)\\s*" +
    NUM +
    ")?(?:\\s*\\+|\\s+or more)?|a couple(?: of)?|a single|single|a pair of)\\s+" +
    CALLER_UNIT,
  "i",
);
const TEAM_UNIT =
  "(?:agents?|realtors?|people|team members|members|employees|licensed (?:agents|professionals)|salespeople|sales reps?|acquisitions? (?:managers?|reps?|specialists?|professionals?)|loan officers?|staff|assistants)";
const TEAM_RE = new RegExp(
  "\\b(" + NUM + "(?:\\s*(?:-|to)\\s*" + NUM + ")?\\s*\\+?)\\s+" + TEAM_UNIT,
  "i",
);
const TEAM_OF_RE = new RegExp(
  "\\bteam of (" + NUM + "(?:\\s*(?:-|to)\\s*" + NUM + ")?\\s*\\+?)",
  "i",
);

export function findCallers(raw: string): Count | undefined {
  const m = CALLER_RE.exec(raw);
  if (!m) return undefined;
  const phrase = m[2] ?? "";
  if (/couple/i.test(phrase)) return { n: 2, text: "a couple" };
  if (/single/i.test(phrase)) return { n: 1, text: "1" };
  return countFrom(phrase);
}

export function findTeamSize(raw: string): string | undefined {
  const m = TEAM_OF_RE.exec(raw) ?? TEAM_RE.exec(raw);
  if (m) {
    const c = countFrom(m[1] ?? "");
    if (c) return c.text;
  }
  const of =
    /\b(\d{1,3}|[a-z]+)\s+(?:of us|people|agents|members|staff|employees|folks|on (?:my|our) team)\b/i.exec(
      raw,
    );
  if (of) {
    const c = countFrom(of[1] ?? "");
    if (c) return c.text;
  }
  if (
    /\b(?:just me|solo|by myself|only me|one[- ]person|one[- ]man|it is just me|just myself)\b/i.test(
      raw,
    )
  )
    return "just me";
  return undefined;
}

/** A message that is only a count: "5", "three", "2-4", "what about 5?", "and 3 callers". */
export function bareCount(raw: string): Count | undefined {
  const t = raw
    .toLowerCase()
    .replace(/[?!.]+/g, " ")
    .replace(
      /\b(?:and|what about|how about|what if|if|for|then|so|okay|ok|maybe|like|around|about|roughly|approximately|probably|say|let us say|i would say|i guess|more|just)\b/g,
      " ",
    )
    .replace(/\b(?:dedicated|full[- ]time)\b/g, " ")
    .replace(/\b(?:callers?|seats?|reps?|of them|please)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!t || t.split(" ").length > 4) return undefined;
  if (!/^[\d\s\-–a-z+]+$/.test(t)) return undefined;
  if (/^(?:a couple|couple|a few|several)$/.test(t) && /couple/.test(t))
    return { n: 2, text: "a couple" };
  if (
    !new RegExp(
      "^(?:" +
        NUM +
        "|a couple|a single|single)(?:\\s*(?:-|to|or)\\s*" +
        NUM +
        ")?\\s*\\+?(?:\\s+or more)?$",
    ).test(t)
  )
    return undefined;
  return countFrom(t);
}

export function findBiz(raw: string, anyMention = false): Biz | undefined {
  const t = raw.toLowerCase();
  const type = (s: string): Biz | undefined => {
    if (/wholesal/.test(s)) return "wholesaler";
    if (
      /investor|investing|flipp|flip\b|acquisition|cash buyer|buy houses|buy and hold|landlord|real estate investment/.test(
        s,
      )
    )
      return "investor";
    if (/brokerage|broker\b|brokers\b|managing broker/.test(s)) return "brokerage";
    if (/agent|realtor|realty|real estate team|\bteam\b|listing/.test(s)) return "team";
    return undefined;
  };
  if (anyMention) return type(t);
  if (/\bi (?:wholesale|flip)\b|\bwe (?:wholesale|flip|buy houses)\b/.test(t)) return type(t);
  const a =
    /\b(?:i am|i'm|im|we are|we're|i run|i own|i operate|i manage|we run|we own|we operate|i work as|i work for|as an?|i do|part of an?|i have an?|we have an?)\b([^.?!]{0,40}?)\b(wholesal\w*|investor\w*|investing|flipp\w*|acquisitions?|brokerage|broker|agent|realtor|real estate team|team)\b/.exec(
      t,
    );
  if (a && !/\b(?:looking for|want|need|hire)\b/.test(a[1] ?? "")) return type(a[2] ?? "");
  const b =
    /\b(?:my|our)\s+(?:own\s+)?(brokerage|team|agents|wholesale \w+|investment \w+|acquisitions? \w+|real estate (?:team|business|company))\b/.exec(
      t,
    );
  if (b && !/\b(?:your|you)\b/.test(t.slice(0, b.index))) return type(b[1] ?? "");
  return undefined;
}

export function findServices(raw: string): string[] {
  const t = raw.toLowerCase();
  if (
    !/\b(?:need|want|looking for|interested in|help with|searching for|thinking (?:about|of)|start with|looking to)\b/.test(
      t,
    )
  )
    return [];
  const out: string[] = [];
  if (/cold call|callers?\b|seller prospecting|prospecting/.test(t)) out.push("cold-calling");
  if (/\bisas?\b|follow[ -]?up|lead conversion|nurtur/.test(t)) out.push("isa");
  if (/marketing|social media|content calendar|listing materials/.test(t)) out.push("marketing");
  if (/transaction|\btc\b|closing coordinat/.test(t)) out.push("transaction");
  if (/production team|complete team|full team|all four/.test(t)) out.push("production-team");
  return out;
}

/** The service a message names, for the Get Started link (head CP4). A strong name ("cold calling", "ISA") counts when the
 * message names exactly one service; a bare word about callers is weak and counts only when no service is known yet. */
export function namedService(raw: string): { strong?: string | undefined; weak?: string | undefined } {
  const t = raw.toLowerCase();
  const found: string[] = [];
  if (/\bcold[- ]?call(?:s|ing|ers?)?\b|\bseller prospecting\b/.test(t)) found.push("cold-calling");
  if (/\bisas?\b|\binside sales\b/.test(t)) found.push("isa");
  if (/\bmarketing\b/.test(t)) found.push("marketing");
  if (/\btransaction (?:coordinat\w*|support|admin\w*)\b|\btc\b/.test(t)) found.push("transaction");
  if (/\bproduction team\b|\bcomplete team\b/.test(t)) found.push("production-team");
  return {
    strong: found.length === 1 ? found[0] : undefined,
    weak: /\bcallers?\b/.test(t) ? "cold-calling" : undefined,
  };
}

export const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
export const PHONE_RE = /(?:\+?1[ .-]?)?\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/;

/** Everything the text says about the visitor, as a partial slot set. */
export function extractSlots(raw: string, asked?: AskKey): Partial<Slots> {
  const out: Partial<Slots> = {};
  const callers = findCallers(raw);
  if (callers) {
    out.n = callers.n;
    out.nHigh = callers.nHigh;
    out.callers = callers.text;
  }
  const team = findTeamSize(raw);
  if (team) out.team = team;
  const markets = findMarkets(raw);
  if (markets.length) {
    out.markets = markets;
    out.market = markets[markets.length - 1];
  }
  const biz = findBiz(raw, asked === "biz");
  if (biz) out.biz = biz;
  const crm = findCrm(raw);
  if (crm) out.crm = crm;
  const services = findServices(raw);
  if (services.length) out.services = services;
  if (asked === "callers" && out.n === undefined) {
    const bare = bareCount(raw);
    if (bare) {
      out.n = bare.n;
      out.nHigh = bare.nHigh;
      out.callers = bare.text;
    }
  }
  if (asked === "team" && out.team === undefined) {
    const bare = bareCount(raw);
    if (bare) out.team = bare.text;
  }
  return out;
}

const SIZE_FMT = new Intl.NumberFormat("en-US");
export const money = (n: number) => "$" + SIZE_FMT.format(n);
