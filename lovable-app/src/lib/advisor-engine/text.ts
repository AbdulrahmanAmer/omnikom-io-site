// Text handling for the Advisor engine: normalising what a visitor typed, light stemming, a synonym
// lexicon, and typo tolerance (Damerau-Levenshtein distance, with an edit budget that grows with word length).
// Nothing here knows about Omnikom; it only turns messy typing into comparable tokens. No dependencies.

const CONTRACTIONS: Record<string, string> = {
  "what's": "what is",
  whats: "what is",
  "that's": "that is",
  thats: "that is",
  "it's": "it is",
  "who's": "who is",
  "how's": "how is",
  hows: "how is",
  "there's": "there is",
  "here's": "here is",
  "let's": "let us",
  lets: "let us",
  "i'm": "i am",
  im: "i am",
  "i've": "i have",
  ive: "i have",
  "i'll": "i will",
  "i'd": "i would",
  "you're": "you are",
  youre: "you are",
  "you've": "you have",
  "you'll": "you will",
  "you'd": "you would",
  "we're": "we are",
  "we've": "we have",
  "we'll": "we will",
  "they're": "they are",
  "can't": "can not",
  cant: "can not",
  cannot: "can not",
  "won't": "will not",
  wont: "will not",
  "don't": "do not",
  dont: "do not",
  "doesn't": "does not",
  doesnt: "does not",
  "didn't": "did not",
  didnt: "did not",
  "isn't": "is not",
  isnt: "is not",
  "aren't": "are not",
  arent: "are not",
  "wasn't": "was not",
  "haven't": "have not",
  havent: "have not",
  "hasn't": "has not",
  "shouldn't": "should not",
  "wouldn't": "would not",
  "couldn't": "could not",
  "ain't": "is not",
  gonna: "going to",
  wanna: "want to",
  gotta: "have to",
  lemme: "let me",
  gimme: "give me",
  kinda: "kind of",
  u: "you",
  ur: "your",
  r: "are",
  y: "why",
  n: "and",
  pls: "please",
  plz: "please",
  thx: "thanks",
  thnx: "thanks",
  tnx: "thanks",
  ty: "thanks",
  tysm: "thanks",
  b4: "before",
  abt: "about",
  bc: "because",
  cuz: "because",
  cos: "because",
  rn: "right now",
  idk: "i do not know",
  info: "information",
  ppl: "people",
  biz: "business",
  vs: "versus",
  v: "versus",
  pricey: "expensive",
  tho: "though",
  thru: "through",
  "w/": "with",
  "w/o": "without",
  msg: "message",
  convo: "conversation",
};

/** Words that carry no meaning for matching. Question words and negations are kept on purpose. */
export const STOP = new Set(
  (
    "the a an is are am was were be been to of in on at it this that these those and or but so just really very " +
    "please would could can will shall may might should do does did have has had i me my we us our you your yours " +
    "there here with as by from if then than also about like want need looking interested wondering curious know " +
    "tell ask question questions quick let get got give some any"
  ).split(" "),
);

/** Openers that add nothing when a real question follows. */
const FILLERS = [
  /^(hey|hi|hello|hiya|howdy|yo|sup|ok|okay|well|so|um+|uh+|hmm+|alright|and|also|but|then)\b[ ,!.]*/,
  /^(i was wondering|i am wondering|just wondering|wondering|i wanted to know|i want to know|i would like to know|i would like to ask|i have a question|quick question|one question|another question|can i ask|can you tell me|could you tell me|do you know|just curious|i am curious|i am just curious|tell me|let me know|please tell me|please)\b[ ,:.]*/,
  /^(if|whether)\b[ ,]*/,
];

export function expandContractions(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’´]/g, "'")
    .replace(/&/g, " and ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const bare = w.replace(/^[^a-z0-9$#/]+|[^a-z0-9$#/]+$/g, "");
      return CONTRACTIONS[bare] ?? w;
    })
    .join(" ");
}

export function stripFillers(text: string): string {
  let t = text.trim();
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const re of FILLERS) {
      const next = t.replace(re, "");
      if (
        next !== t &&
        next.trim().length > 0 &&
        /[a-z0-9]/.test(next) &&
        next.split(/\s+/).some((w) => !STOP.has(w.replace(/[^a-z0-9]/g, "")))
      ) {
        t = next.trim();
        changed = true;
      }
    }
    if (!changed) break;
  }
  return t;
}

/** One-way suffix stripper: callers -> caller, pricing -> pric, prices -> pric, included -> includ. */
export function stem(word: string): string {
  let w = word;
  if (w.length <= 3 || /[0-9#$]/.test(w)) return w;
  if (w.length > 4 && w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (!/(ss|us|is)$/.test(w)) {
    if (w.length > 4 && /(ches|shes|sses|xes|zes)$/.test(w)) w = w.slice(0, -2);
    else if (w.length > 3 && w.endsWith("s")) w = w.slice(0, -1);
  }
  if (w.length > 4 && w.endsWith("ly")) w = w.slice(0, -2);
  if (w.length > 3 && w.endsWith("e")) w = w.slice(0, -1);
  if (w.length > 3 && /(.)\1$/.test(w) && !/(ll|ss)$/.test(w)) w = w.slice(0, -1);
  return w;
}

/** Optimal-string-alignment distance (Damerau-Levenshtein with adjacent transpositions); gives up above max. */
export function damerau(a: string, b: string, max = 3): number {
  if (a === b) return 0;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  const d: number[][] = [];
  for (let i = 0; i <= la; i++) d.push(new Array<number>(lb + 1).fill(0));
  const at = (i: number, j: number) => (d[i] as number[])[j] as number;
  for (let i = 0; i <= la; i++) (d[i] as number[])[0] = i;
  for (let j = 0; j <= lb; j++) (d[0] as number[])[j] = j;
  for (let i = 1; i <= la; i++) {
    let rowMin = max + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      let v = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + cost);
      if (
        i > 1 &&
        j > 1 &&
        a.charCodeAt(i - 1) === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === b.charCodeAt(j - 1)
      ) {
        v = Math.min(v, at(i - 2, j - 2) + 1);
      }
      (d[i] as number[])[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
  }
  return at(la, lb);
}

/** How many edits a word of this length may be off by and still be read as a known word. */
export function editBudget(length: number): number {
  if (length <= 4) return 0;
  if (length <= 7) return 1;
  return 2;
}

export class Vocabulary {
  private readonly freq = new Map<string, number>();
  private byLength = new Map<number, string[]>();

  add(word: string, count = 1) {
    this.freq.set(word, (this.freq.get(word) ?? 0) + count);
  }

  seal() {
    this.byLength = new Map();
    for (const w of this.freq.keys()) {
      const list = this.byLength.get(w.length) ?? [];
      list.push(w);
      this.byLength.set(w.length, list);
    }
  }

  has(word: string) {
    return this.freq.has(word);
  }

  count(word: string) {
    return this.freq.get(word) ?? 0;
  }

  /** The closest known word within the edit budget, or undefined. Ties go to the more common word. */
  nearest(word: string, minFreq = 1): string | undefined {
    const budget = editBudget(word.length);
    if (budget === 0 || /[0-9#$]/.test(word)) return undefined;
    let best: string | undefined;
    let bestDist = budget + 1;
    let bestFreq = 0;
    for (let len = word.length - budget; len <= word.length + budget; len++) {
      for (const cand of this.byLength.get(len) ?? []) {
        const f = this.freq.get(cand) ?? 0;
        if (f < minFreq || /[0-9#$]/.test(cand)) continue;
        const dist = damerau(word, cand, budget);
        if (dist > budget) continue;
        if (dist === 2 && cand[0] !== word[0]) continue;
        if (dist < bestDist || (dist === bestDist && f > bestFreq)) {
          best = cand;
          bestDist = dist;
          bestFreq = f;
        }
      }
    }
    return best;
  }

  /** "howmuch" -> ["how", "much"] when both halves are known words. */
  split(word: string): [string, string] | undefined {
    if (word.length < 6) return undefined;
    for (let i = 3; i <= word.length - 3; i++) {
      const a = word.slice(0, i);
      const b = word.slice(i);
      if (this.has(a) && this.has(b)) return [a, b];
    }
    return undefined;
  }
}

/**
 * Synonym groups: the first word is the canonical form. Words are written the way people type them; the
 * lexicon stems both sides so "pricing", "prices" and "priced" all land on the same token.
 */
export const LEXICON_GROUPS = [
  "price: cost pricing priced fee fees rate rates charge charged charges",
  "quote: quotes proposal estimate",
  "pay: paying payment payments paid",
  "pricey: expensive costly",
  "afford: affordable budget cheap cheaper cheapest",
  "caller: callers rep reps seat seats telemarketer sdr",
  "call: calling dial dialing telemarket outbound",
  "phone: phones telephone cell mobile",
  "seller: sellers homeowner homeowners owner owners prospect prospects",
  "lead: leads",
  "setup: onboard onboarding kickoff",
  "start: starting begin launch signup join",
  "hire: hiring recruit employ",
  "guarantee: guaranteed warranty promise assure ensure",
  "include: included includes including cover covers covered",
  "contract: contracts commitment term terms lock locked minimum cancel cancellation cancelling renew renewal",
  "legal: legally lawful illegal compliance compliant comply regulation regulations law laws rules",
  "dnc: registry",
  "sms: text texts texting texted mms",
  "email: emails emailing",
  "human: person someone somebody representative operator",
  "hello: hi hey hiya howdy yo sup greetings hellooo helo",
  "thanks: thank appreciated cheers",
  "bye: goodbye cya farewell",
  "yes: yeah yep yup yea absolutely definitely",
  "no: nope nah",
  "okay: ok okey alright cool fine",
  "isa: isas",
  "followup: followups nurture nurturing",
  "market: markets territory territories area areas region location locations county counties",
  "zone: zones timezone timezones eastern central mountain pacific est cst mst pst",
  "inhouse: internal",
  "worker: employee employees",
  "va: vas assistant assistants freelancer freelancers upwork fiverr",
  "script: scripts",
  "report: reports reporting dashboard analytics metrics stats statistics",
  "record: records database skiptrace",
  "list: lists",
  "privacy: private secure security safe confidential",
  "time: timeline duration quickly fast soon asap days weeks months",
  "monthly: month",
  "tool: tools software platform app technology tech system",
  "dialer: dialers diallers",
  "refund: refunds",
  "trial: demo",
  "discount: discounts coupon promo promotion bulk volume",
  "wholesal: wholesaler wholesalers wholesaling wholesale",
  "investor: investors investing invest flipper flipping flip",
  "brokerage: brokerages broker brokers",
  "agent: agents realtor realtors",
  "wrong: broken bug glitch",
  "scam: scammy fraud fake sketchy shady legit legitimate",
  "weather: forecast rain snow",
  "much: many",
  "service: services offer offers offering offerings",
  "transaction: transactions tc escrow paperwork",
  "appointment: appointments meeting meetings booking book schedule scheduling",
];

/** Raw words whose stem would collide with another meaning; mapped as typed, never stemmed. */
export const RAW_LEXICON: Record<string, string> = {
  recording: "recordcall",
  recordings: "recordcall",
  recorded: "recordcall",
  recorder: "recordcall",
  texting: "sms",
  calls: "call",
  called: "call",
  call: "call",
  dnc: "dnc",
  tcpa: "tcpa",
  crm: "crm",
  isa: "isa",
  cold: "cold",
  fub: "crm",
  marketing: "marketing",
  marketer: "marketing",
  marketers: "marketing",
  advertising: "marketing",
  advertise: "marketing",
  wat: "what",
  wut: "what",
  // head CP11: "performs", "perform", "performed" were split into "per" + "form" and pulled the form answers
  perform: "perform",
  performs: "perform",
  performed: "perform",
  hw: "how",
  u: "you",
  ur: "your",
  r: "are",
  y: "why",
  thx: "thanks",
  tnx: "thanks",
  plz: "please",
  pls: "please",
  yall: "you",
  ya: "you",
  gonna: "going",
  wanna: "want",
  gotta: "must",
  info: "information",
};

export interface Lexicon {
  map: Map<string, string>;
}

export function buildLexicon(): Lexicon {
  const map = new Map<string, string>();
  for (const line of LEXICON_GROUPS) {
    const [canon, rest] = line.split(": ");
    if (!canon || !rest) continue;
    const target = stem(canon);
    map.set(target, target);
    for (const w of rest.split(" ")) map.set(stem(w), target);
  }
  return { map };
}
