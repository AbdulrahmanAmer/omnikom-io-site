// Scores a visitor message against every intent's phrasings: tf-idf cosine blended with phrasing coverage, after
// normalising the text (contractions, masked places and numbers, stemming, synonyms, typo repair).

import type { Intent } from "./library";
import { CUES } from "./cues";
import { maskNames } from "./slots";
import {
  RAW_LEXICON,
  STOP,
  Vocabulary,
  buildLexicon,
  expandContractions,
  stem,
  stripFillers,
} from "./text";

const NUMBER_WORDS = new Set([
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "fifteen",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "couple",
  "dozen",
  "several",
]);

/** The words a message is made of, with numbers, money, places and CRMs replaced by placeholders. */
const STEP_NUM: Record<string, string> = {
  "1": "1",
  one: "1",
  first: "1",
  "1st": "1",
  "2": "2",
  two: "2",
  second: "2",
  "2nd": "2",
  "3": "3",
  three: "3",
  third: "3",
  "3rd": "3",
  "4": "4",
  four: "4",
  fourth: "4",
  "4th": "4",
  "5": "5",
  five: "5",
  fifth: "5",
  "5th": "5",
  last: "5",
  final: "5",
};

function markSteps(raw: string): string {
  return raw
    .toLowerCase()
    .replace(
      /\b(?:step|stage|phase)\s+(?:no\.?\s*|number\s+|#)?(1|2|3|4|5|one|two|three|four|five)\b/g,
      (_m, n: string) => " step" + (STEP_NUM[n] ?? n) + " ",
    )
    .replace(
      /\b(1st|2nd|3rd|4th|5th|first|second|third|fourth|fifth|last|final)\s+(?:step|stage|phase)\b/g,
      (_m, n: string) => " step" + (STEP_NUM[n] ?? n) + " ",
    );
}

export function words(raw: string): string[] {
  raw = markSteps(raw);
  const expanded = expandContractions(maskNames(raw))
    .replace(/\bcalls?\s+record(?:ing|ings|ed|s)?\b/g, " recordcall ")
    .replace(
      /\brecord(?:ing|ed|s)?\s+(?:of\s+)?(?:the\s+|my\s+|our\s+|all\s+|your\s+|these\s+)?(?:phone\s+)?calls?\b/g,
      " recordcall ",
    );
  const out: string[] = [];
  for (const piece of expanded.split(/\s+/)) {
    if (!piece) continue;
    for (const part of piece.split(/(?<=\d)-(?=\d)/)) {
      let w = part.replace(/'/g, "");
      if (/^\$[\d,.]+k?$/.test(w)) w = "#usd";
      else if (/^\d{1,3}(,\d{3})+$/.test(w) || /^\d{4,}$/.test(w) || /^\d+k$/.test(w)) w = "#big";
      else if (/^\d+$/.test(w)) w = "#n";
      else w = w.replace(/^[^a-z0-9#$]+|[^a-z0-9#$]+$/g, "");
      if (!w) continue;
      for (const sub of w.split(/[^a-z0-9#$]+/)) {
        if (!sub) continue;
        out.push(NUMBER_WORDS.has(sub) ? "#n" : sub);
      }
    }
  }
  return out;
}

export interface Ranked {
  id: string;
  score: number;
}

export interface Ranking {
  ranked: Ranked[];
  /** how much weighted evidence the best phrasing shared with the message */
  mass: number;
  tokens: string[];
  unknown: number;
  /** words that only matched after typo repair */
  repaired: number;
  /** the best intent got there with a hand-written cue */
  cued?: boolean;
}

interface Phrasing {
  intent: string;
  tokens: string[];
  norm: number;
  sum: number;
}

const UNKNOWN_WEIGHT = 1.1;

/** Small-talk intents whose phrasings are one or two words; a long message that merely contains "yes" is not one. */
const SHORT_CHAT = new Set([
  "chat.yes",
  "chat.no",
  "chat.ok",
  "chat.thanks",
  "chat.bye",
  "chat.lol",
  "chat.test",
  "chat.wait",
  "chat.sorry",
  "chat.howareyou",
  "chat.compliment",
]);

export class Matcher {
  /** Hand-written cues on or off (off is for measuring how much they carry). */
  useCues = true;
  private readonly lex = buildLexicon().map;
  private readonly vocab = new Vocabulary();
  private readonly phrasings: Phrasing[] = [];
  private readonly idf = new Map<string, number>();
  private readonly labels = new Map<string, string>();
  private readonly intentIds: string[];
  private readonly tf = new Map<string, Map<string, number>>();
  private readonly defaultIdf: number;
  /** words that mark a message as being about the business, not small talk */
  private readonly domain = new Set<string>();

  constructor(intents: readonly Intent[]) {
    this.intentIds = intents.map((i) => i.id);
    // 1. vocabulary of the words the library itself uses
    const rawByPhrasing: Array<{ intent: string; words: string[] }> = [];
    for (const intent of intents) {
      for (const text of intent.phrasings) {
        const ws = words(text).filter((w) => !STOP.has(w) && !w.startsWith("#"));
        for (const w of ws) this.vocab.add(w);
        rawByPhrasing.push({ intent: intent.id, words: ws });
      }
    }
    for (const line of buildLexiconWords()) this.vocab.add(line, 2);
    this.vocab.seal();
    // 2. document frequency per intent
    const df = new Map<string, Set<string>>();
    for (const item of rawByPhrasing) {
      const toks = new Set<string>();
      for (const w of item.words) {
        const word = w;
        toks.add(this.token(word));
      }
      for (const t of toks) {
        const set = df.get(t) ?? new Set<string>();
        set.add(item.intent);
        df.set(t, set);
      }
    }
    const n = intents.length;
    for (const [t, set] of df)
      this.idf.set(t, Math.max(0.05, Math.log((n + 1) / (set.size + 0.5))));
    this.defaultIdf = UNKNOWN_WEIGHT;
    const chatOnly = new Map<string, boolean>();
    for (const intent of intents) {
      const isChat = intent.id.startsWith("chat.");
      for (const text of intent.phrasings) {
        for (const w of words(text)) {
          if (STOP.has(w) || w.startsWith("#")) continue;
          const t = this.token(w);
          chatOnly.set(t, (chatOnly.get(t) ?? true) && isChat);
        }
      }
    }
    for (const [t, only] of chatOnly)
      if (!only && (this.idf.get(t) ?? 0) >= 1.2) this.domain.add(t);
    // 3. phrasings as weighted token sets (placeholders kept: "#n" matters in "how much for #n callers")
    for (const intent of intents) {
      this.labels.set(normKey(intent.label), intent.id);
      for (const text of intent.phrasings) {
        const toks = new Set<string>();
        const all = words(text);
        const useful = all.filter((w) => !STOP.has(w));
        for (const w of useful.length ? useful : all) toks.add(this.token(w));
        const tokens = [...toks];
        if (!tokens.length) continue;
        let sq = 0;
        let sum = 0;
        for (const t of tokens) {
          const wt = this.weight(t);
          sq += wt * wt;
          sum += wt;
        }
        this.phrasings.push({ intent: intent.id, tokens, norm: Math.sqrt(sq), sum });
        for (const t of tokens) {
          const per = this.tf.get(t) ?? new Map<string, number>();
          per.set(intent.id, (per.get(intent.id) ?? 0) + 1);
          this.tf.set(t, per);
        }
      }
    }
  }

  private token(w: string): string {
    if (w.startsWith("#")) return w;
    const raw = RAW_LEXICON[w];
    if (raw) return raw;
    const s = stem(w);
    return this.lex.get(s) ?? s;
  }

  private weight(t: string): number {
    return this.idf.get(t) ?? this.defaultIdf;
  }

  /** The intent whose button label is exactly this text, if any. */
  byLabel(text: string): string | undefined {
    return this.labels.get(normKey(text));
  }

  /** Words of a message after repair and synonym mapping. Unknown words are returned as "?word". */
  tokens(raw: string): { tokens: string[]; unknown: number; repaired: number } {
    const toks = new Set<string>();
    let unknown = 0;
    let repaired = 0;
    const all = words(raw);
    const useful = all.filter((w) => !STOP.has(w));
    for (const w of useful.length ? useful : all) {
      let word = w;
      if (
        !w.startsWith("#") &&
        !this.vocab.has(w) &&
        !this.lex.has(stem(w)) &&
        !(w in RAW_LEXICON)
      ) {
        const split = this.vocab.split(w);
        if (split) {
          for (const part of split) if (!STOP.has(part)) toks.add(this.token(part));
          continue;
        }
        const near = this.vocab.nearest(w, 1);
        if (near && !(near[0] !== w[0] && w.length <= 5)) {
          word = near;
          repaired++;
        }
      }
      const t = this.token(word);
      if (useful.length && w in RAW_LEXICON && STOP.has(t)) continue;
      if (!this.idf.has(t) && !t.startsWith("#")) unknown++;
      toks.add(t);
    }
    return { tokens: [...toks], unknown, repaired };
  }

  rank(raw: string, boost: Record<string, number> = {}): Ranking {
    const text = stripFillers(expandContractions(maskNames(raw)));
    const { tokens, unknown, repaired } = this.tokens(text);
    if (!tokens.length) return { ranked: [], mass: 0, tokens, unknown, repaired };
    const q = new Set(tokens);
    let qsq = 0;
    for (const t of tokens) {
      const wt = this.weight(t);
      qsq += wt * wt;
    }
    const qnorm = Math.sqrt(qsq);
    const best = new Map<string, number>();
    for (const p of this.phrasings) {
      let o1 = 0;
      let o2 = 0;
      for (const t of p.tokens) {
        if (q.has(t)) {
          const wt = this.weight(t);
          o1 += wt;
          o2 += wt * wt;
        }
      }
      if (o1 === 0) continue;
      const cos = o2 / (qnorm * p.norm);
      const cov = o1 / p.sum;
      const score = Math.sqrt(cos * cov);
      if (score > (best.get(p.intent) ?? 0)) {
        best.set(p.intent, score);
      }
    }
    let wsum = 0;
    for (const t of tokens) wsum += this.weight(t);
    const cueDelta = new Map<string, number>();
    const lower = raw.toLowerCase().replace(/[\u2018\u2019]/g, "'");
    if (this.useCues) {
      for (const [re, id, delta] of CUES) {
        if (re.test(lower)) cueDelta.set(id, (cueDelta.get(id) ?? 0) + delta);
      }
    }
    for (const [id, d] of cueDelta) if (d > 0 && !best.has(id)) best.set(id, 0.3);
    const rawWords = raw.trim().split(/\s+/).length;
    const hasDomain = tokens.some((t) => this.domain.has(t));
    const asking =
      /\?/.test(raw) ||
      /^(?:what|how|why|where|who|when|which|do|does|did|can|could|is|are|will|would|should|if|tell|explain)\b/i.test(
        raw.trim(),
      );
    const ranked: Ranked[] = [];
    for (const [id, phrase] of best) {
      let ev = 0;
      for (const t of tokens)
        ev += this.weight(t) * (1 - Math.pow(0.5, this.tf.get(t)?.get(id) ?? 0));
      const qcov = wsum ? ev / wsum : 0;
      const score = Math.sqrt(phrase * qcov);
      const sc = score;
      const cue = cueDelta.get(id) ?? 0;
      const bump = (boost[id] ?? 0) + cue;
      const total = cue > 0 ? Math.max(sc + bump, 0.4 + cue) : sc + bump;
      // small talk only wins when the message is basically small talk
      const talk =
        SHORT_CHAT.has(id) && hasDomain
          ? asking
            ? rawWords >= 4
              ? 0.35
              : rawWords === 3
                ? 0.6
                : 1
            : rawWords >= 8
              ? 0.35
              : rawWords >= 6
                ? 0.6
                : 1
          : 1;
      ranked.push({ id, score: Math.max(0, Math.min(1, total * talk)) });
    }
    ranked.sort((a, b) => b.score - a.score);
    const top = ranked[0];
    let mass = 0;
    if (top) {
      // evidence behind the winning intent: its best phrasing's overlap
      for (const p of this.phrasings) {
        if (p.intent !== top.id) continue;
        let o1 = 0;
        for (const t of p.tokens) if (q.has(t)) o1 += this.weight(t);
        if (o1 > mass) mass = o1;
      }
    }
    return {
      ranked,
      mass,
      tokens,
      unknown,
      repaired,
      cued: !!top && (cueDelta.get(top.id) ?? 0) > 0,
    };
  }

  get size() {
    return {
      intents: this.intentIds.length,
      phrasings: this.phrasings.length,
      vocabulary: this.idf.size,
    };
  }
}

function normKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9$]+/g, " ")
    .trim();
}

import { LEXICON_GROUPS } from "./text";

function buildLexiconWords(): string[] {
  const out: string[] = [];
  for (const line of LEXICON_GROUPS) {
    const [canon, rest] = line.split(": ");
    if (!canon || !rest) continue;
    out.push(canon, ...rest.split(" "));
  }
  return out;
}
