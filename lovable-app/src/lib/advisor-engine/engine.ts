// The Advisor's dialogue engine: slots, follow-ups, multi-intent answers, confidence bands. Everything it says
// comes from the pre-written intent library; nothing is generated. Pure functions over an explicit state object.

import type { AdvisorHandoff } from "../advisor-script";
import { DATA_CHAT } from "./data-chat";
import { DATA_FIT } from "./data-fit";
import { DATA_HOW } from "./data-how";
import { DATA_PRICE } from "./data-price";
import { DATA_SERVICES } from "./data-services";
import { parseLibrary, type Intent } from "./library";
import { payLike } from "./cues";
import { Matcher } from "./matcher";
import {
  EMAIL_RE,
  PHONE_RE,
  bareCount,
  extractSlots,
  findMarkets,
  money,
  namedService,
  type AskKey,
  type Slots,
} from "./slots";
import { CLAIMS } from "../claims";

/** Seat totals (n x $1,299) are claims-register C-26; the switch lives in src/lib/claims.ts. */
export const QUOTE_SEAT_TOTALS = CLAIMS.seatTotals;
/** Mutable copy of the switches so a test can prove that turning one off removes the claim. */
export const FLAGS = { seatTotals: QUOTE_SEAT_TOTALS, records: CLAIMS.recordsAllowance };
export const CALLER_PRICE = 1299;

export const TUNING = {
  answer: 0.5,
  margin: 0.06,
  sure: 0.85,
  tie: 0.02,
  clarify: 0.35,
  mass: 1.0,
  family: 0.6,
};

export type Band = "answer" | "clarify" | "fallback";

export interface AdvisorState {
  slots: Slots;
  lastIntent?: string | undefined;
  lastAsk?: AskKey | undefined;
  yes?: string | undefined;
  pending?: string[] | undefined;
  asked: string[];
  fallbacks: number;
  lastText?: string | undefined;
  lastChoices?: string[] | undefined;
  /** the visitor's previous message: a repeat is only called a repeat when they asked the same thing (head CP4 H9) */
  lastInput?: string | undefined;
  interest?: string | undefined;
  unanswered?: string | undefined;
  turns: number;
}

export interface EngineReply {
  text: string;
  choices: string[];
  showContactLink: boolean;
  handoff?: AdvisorHandoff | undefined;
  band: Band;
  intents: string[];
}

export function initialState(): AdvisorState {
  return { slots: {}, asked: [], fallbacks: 0, turns: 0 };
}

const VAGUE = new Set([
  "right",
  "do",
  "about",
  "good",
  "how",
  "compar",
  "help",
  "thing",
  "what",
  "think",
  "mor",
  "information",
  "bad",
  "better",
  "one",
  "tell",
  "mean",
]);
/** "is that included", "can u do that for me": a question about something never named. */
const DEICTIC_ASK =
  /^(?:is|are|does|do|will|can|could)\s+(?:that|this|it|those|they|them)\s+(?:included|covered|extra|free|available|possible|allowed|monthly|enough|negotiable|required|mandatory|optional|standard|guaranteed)\W*$|\b(?:can|could) (?:you|u) do (?:that|this|it)(?: for me)?\W*$/i;
const DEFAULT_MENU = ["price.base", "svc.overview", "how.overview"];
const CONTENT_FIRST = /^(?:price|svc|how|crm|comp|who|mkt|cmp|res|start|trust|human)\./;

const SLOT_FALLBACK: Record<string, string> = {
  "slot.callers": "price.calc",
  "slot.team": "price.team_size",
  "slot.market": "mkt.state",
  "slot.crm": "crm.integrate",
};

export class Engine {
  readonly intents: Intent[];
  private readonly byId = new Map<string, Intent>();
  private readonly matcher: Matcher;

  constructor(
    sources: readonly string[] = [DATA_PRICE, DATA_SERVICES, DATA_HOW, DATA_FIT, DATA_CHAT],
  ) {
    this.intents = parseLibrary(sources);
    for (const i of this.intents) this.byId.set(i.id, i);
    this.matcher = new Matcher(this.intents.filter((i) => i.id !== "privacy.pii"));
  }

  get stats() {
    return this.matcher.size;
  }

  intent(id: string): Intent | undefined {
    return this.byId.get(id);
  }

  /** Match a message without touching any state (used by the scorer and tests). */
  rank(message: string, boost?: Record<string, number>) {
    return this.matcher.rank(message, boost);
  }

  /** Record slots from text the visitor typed elsewhere (the guided flows) without answering it. */
  observe(state: AdvisorState, message: string, asked?: AskKey): AdvisorState {
    return { ...state, slots: mergeSlots(state.slots, extractSlots(message, asked)) };
  }

  respond(prev: AdvisorState, rawMessage: string): { state: AdvisorState; reply: EngineReply } {
    const out = this.respondTo(prev, rawMessage);
    if (out.reply.band === "answer" || !SPANISH.test(rawMessage)) return out;
    return this.inSpanish(prev, rawMessage);
  }

  /** A message in Spanish we could not answer: the site works with US markets in English (head CP4 H13). */
  private inSpanish(
    prev: AdvisorState,
    rawMessage: string,
  ): { state: AdvisorState; reply: EngineReply } {
    const message = rawMessage.replace(/\s+/g, " ").trim().slice(0, 300);
    const state: AdvisorState = { ...prev, turns: prev.turns + 1, asked: [...prev.asked] };
    const intent = this.must("who.international");
    if (ASKS_LANGUAGE.test(message)) {
      const out = this.finish(state, [intent], "answer", message);
      return {
        state: out.state,
        reply: { ...out.reply, showContactLink: true, handoff: this.handoffFor(out.state, intent) },
      };
    }
    // we cannot read the question itself, so this stays a fallback: the language line and the link
    return this.fallback(state, message, this.render(intent, state));
  }

  private respondTo(prev: AdvisorState, rawMessage: string): { state: AdvisorState; reply: EngineReply } {
    const whole = rawMessage.replace(/\s+/g, " ").trim();
    const message = focusOn(whole);
    let state: AdvisorState = { ...prev, turns: prev.turns + 1, asked: [...prev.asked] };

    if (!message) return this.fallback(state, "");

    // personal contact details do not belong in the chat
    if (EMAIL_RE.test(whole) || PHONE_RE.test(whole)) {
      return this.finish(state, [this.byId.get("privacy.pii") as Intent], "answer", message);
    }

    this.lastMessage = message;
    // what the visitor says about themselves counts from the whole message, the story included
    const slotsNow = extractSlots(whole.slice(0, 600), state.lastAsk);
    state = { ...state, slots: mergeSlots(state.slots, slotsNow) };

    // "how much?" right after a service topic asks that service's price, even when it reads like a chip label (head CP4 H9)
    const svcPrice = this.servicePrice(state, message);
    if (svcPrice) return this.finish(state, [this.must(svcPrice)], "answer", message);

    // a button label is an exact intent
    const byLabel = this.matcher.byLabel(message);
    if (byLabel) return this.finish(state, [this.must(byLabel)], "answer", message);

    // picking from a clarify question: "the first one", "2"
    if (state.pending?.length) {
      const pick = ordinalPick(message, state.pending.length);
      const id = pick === undefined ? undefined : state.pending[pick];
      if (id) return this.finish(state, [this.must(id)], "answer", message);
    }

    // a bare number or place answers the question we just asked, or adjusts the last topic
    const follow = this.followUp(state, message, slotsNow);
    if (follow) {
      const count = bareCount(message);
      if (count && follow !== "slot.team") {
        state = {
          ...state,
          slots: mergeSlots(state.slots, { n: count.n, nHigh: count.nHigh, callers: count.text }),
        };
      } else if (count) {
        state = { ...state, slots: mergeSlots(state.slots, { team: count.text }) };
      }
      return this.finish(state, [this.must(follow)], "answer", message);
    }

    // "the second one" with nothing to pick from
    if (
      !state.pending?.length &&
      /^(?:the |and the |and )?(?:first|second|third|last|other|1st|2nd|3rd) (?:one|option|choice)\W*$/i.test(
        message,
      )
    ) {
      return this.finish(
        state,
        DEFAULT_MENU.map((id) => this.must(id)),
        "clarify",
        message,
      );
    }

    // too vague to answer with no topic yet: "is it good", "how does that compare"
    if (!/^(?:price|svc|how|crm|comp|who|mkt|cmp|res|slot)/.test(state.lastIntent ?? "")) {
      const probe = this.matcher.tokens(message).tokens;
      if (
        probe.length &&
        (probe.every((t) => VAGUE.has(t)) ||
          (probe.filter((t) => !VAGUE.has(t)).length <= 1 && DEICTIC_ASK.test(message))) &&
        /\b(?:it|that|this|those|they|them|these|thing|something|think|info|more)\b/i.test(message)
      ) {
        return this.finish(
          state,
          DEFAULT_MENU.map((id) => this.must(id)),
          "clarify",
          message,
        );
      }
    }

    // match: whole message first, then clauses
    const boost = contextBoost(state, this.byId);
    const segments = splitClauses(message);
    if (segments.length >= 2) {
      const picked: string[] = [];
      for (const seg of segments) {
        const prev = picked[picked.length - 1];
        if (prev) {
          const f = this.followUp(
            { ...state, lastIntent: prev },
            seg,
            extractSlots(seg, undefined),
          );
          if (f && !picked.includes(f) && CONTENT_FIRST.test(f)) {
            picked.push(f);
            continue;
          }
        }
        const r = this.matcher.rank(seg, boost);
        const b = band(r);
        if (b.band === "answer" && b.id && CONTENT_FIRST.test(b.id) && !picked.includes(b.id)) {
          if (!isQuestion(seg)) continue;
          picked.push(b.id);
        }
      }
      if (picked.length >= 2) {
        return this.finish(
          state,
          picked.slice(0, 2).map((id) => this.must(id)),
          "answer",
          message,
        );
      }
    }

    const ranking = this.matcher.rank(message, boost);
    const odd = ranking.repaired + ranking.unknown;
    if (!ranking.cued && odd >= 2 && odd / Math.max(1, ranking.tokens.length) >= 0.7) {
      return this.fallback(state, message);
    }
    const decided = band(ranking);
    if (decided.band === "answer" && decided.id) {
      const preferred = this.preferSlot(ranking, decided.id, decided.top?.score ?? 0, slotsNow);
      const remapped = this.slotRemap(preferred, slotsNow, state);
      return this.finish(state, [this.must(remapped)], "answer", message, ranking);
    }

    // the visitor told us something about themselves and asked nothing we understood
    const slotIntent = this.slotStatement(slotsNow, state.lastAsk);
    if (
      slotIntent &&
      decided.band === "clarify" &&
      decided.options.includes(slotIntent) &&
      !isQuestion(message)
    ) {
      return this.finish(state, [this.must(slotIntent)], "answer", message, ranking);
    }
    const topScore = decided.top?.score ?? 0;
    if (
      slotIntent &&
      !(decided.band === "clarify" && (isQuestion(message) ? topScore >= 0.4 : topScore > 0.55))
    ) {
      return this.finish(
        state,
        [this.must(this.slotRemap(slotIntent, slotsNow, state))],
        "answer",
        message,
        ranking,
      );
    }

    if (decided.band === "clarify") {
      const options = decided.options.map((id) => this.must(id));
      // head CP5 (a): a pay-like question that falls to a menu always offers the not-published answer
      if (payLike(message) && !decided.options.includes("info.unpublished")) options.push(this.must("info.unpublished"));
      return this.finish(state, options, "clarify", message, ranking);
    }
    return this.fallback(state, message);
  }

  private must(id: string): Intent {
    const intent = this.byId.get(id);
    if (!intent) throw new Error("advisor: unknown intent " + id);
    return intent;
  }

  /** "we need 3 callers" ties between a price question and a slot statement; the statement wins on a tie. */
  private preferSlot(
    ranking: { ranked: Array<{ id: string; score: number }> },
    id: string,
    top: number,
    now: Partial<Slots>,
  ): string {
    const want = this.slotStatement(now, undefined);
    if (!want || id === want || askish(this.lastMessage)) return id;
    const hit = ranking.ranked.find((r) => r.id === want);
    return hit && top - hit.score <= 0.03 ? want : id;
  }

  private lastMessage = "";

  /** A price question with nothing else in it, asked right after a non-cold-calling service topic. */
  private servicePrice(state: AdvisorState, message: string): string | undefined {
    if (!isBarePriceAsk(message)) return undefined;
    const last = state.lastIntent ?? "";
    let svc = /^(?:svc|price)\./.test(last) ? this.byId.get(last)?.svc : undefined;
    if (!svc && !/^(?:svc|price)\./.test(last)) svc = state.interest;
    if (svc === "production-team") return "price.team";
    if (svc === "isa" || svc === "marketing" || svc === "transaction") return "price.other_services";
    return undefined;
  }

  private slotRemap(id: string, now: Partial<Slots>, state: AdvisorState): string {
    if (id === "slot.callers" && now.n === undefined) return "price.calc";
    if (id === "slot.team" && state.slots.team === undefined) return "price.team_size";
    if (id === "slot.market" && (!state.slots.market || askish(this.lastMessage)))
      return "mkt.state";
    if (id === "slot.crm" && (!state.slots.crm || askish(this.lastMessage))) return "crm.integrate";
    return id;
  }

  private slotStatement(now: Partial<Slots>, asked?: AskKey): string | undefined {
    if (now.n !== undefined) return "slot.callers";
    if (now.crm) return "slot.crm";
    if (now.markets?.length) return "slot.market";
    if (now.team) return "slot.team";
    if (now.biz) return "slot.biz";
    if (
      asked === "callers" ||
      asked === "team" ||
      asked === "market" ||
      asked === "crm" ||
      asked === "biz"
    )
      return undefined;
    return undefined;
  }

  private followUp(state: AdvisorState, message: string, now: Partial<Slots>): string | undefined {
    const count = bareCount(message);
    const last = state.lastIntent ?? "";
    if (count) {
      if (state.lastAsk === "team") return "slot.team";
      // a number right after the caller-count price fills the caller count instead of repeating the price (head CP4 H9)
      if (last === "price.calc") return "slot.callers";
      if (
        state.lastAsk === "callers" ||
        last.startsWith("price.") ||
        last === "slot.callers" ||
        last === "svc.cold"
      ) {
        return "price.calc";
      }
      return undefined;
    }
    const msg = message
      .toLowerCase()
      .replace(/[?!.,]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (msg.split(" ").length <= 9) {
      const limits =
        /\b(?:not do|cannot|can'?t|cant|limits?|limited|not included|isn'?t included|excluded|restrictions?|don'?t do|won'?t do|not allowed|not cover)\b/;
      if (limits.test(msg)) {
        if (/^svc\.isa/.test(last)) return "svc.isa_limits";
        if (/^svc\.transaction/.test(last)) return "svc.transaction_limits";
        if (/^svc\.marketing/.test(last)) return "svc.marketing_notincl";
      }
      if (
        /^(?:svc\.(?:production_team|team_dedicated)|price\.team)/.test(last) &&
        /\bdedicated\b|\b(?:just|only) (?:for )?(?:me|us|mine)\b|\bmine alone\b|\bexclusive\b/.test(
          msg,
        )
      )
        return "svc.team_dedicated";
      const sib =
        /^(?:(?:ok|okay|and|so|then)\s+)*(?:(?:what|how) about\s+)?(?:for\s+|about\s+)?(?:the\s+|a\s+|an\s+)?(isa|tc|transaction coordinator|transaction coordination|marketing|production team|production)(?:\s+(?:one|then|price|cost))?$/.exec(
          msg,
        );
      if (sib?.[1] && /^(?:price|svc|how)\./.test(last)) {
        const w = sib[1];
        const isTeam = w.startsWith("production");
        if (last.startsWith("price.")) return isTeam ? "price.team" : "price.other_services";
        if (w === "isa") return "svc.isa";
        if (w.startsWith("t")) return "svc.transaction";
        if (w === "marketing") return "svc.marketing";
        return "svc.production_team";
      }
      const step = /^how\.step(\d)$/.exec(last);
      if (
        step &&
        /^(?:(?:ok|okay|and|so|then)\s+)*(?:the\s+|what'?s\s+|whats\s+)?(?:next(?:\s+(?:one|step))?|after that|then what|what next|what happens next)$/.test(
          msg,
        )
      ) {
        const n = Number(step[1]);
        if (n < 5) return "how.step" + String(n + 1);
      }
      if (
        state.slots.crm &&
        /^(?:crm|slot\.crm)/.test(last) &&
        /\b(?:leads?|sellers?|contacts?|data|records?)\b/.test(msg) &&
        /\b(?:there|it|that|over|in it|into it)\b/.test(msg)
      )
        return "crm.handoff";
      if (
        (last.startsWith("mkt.") || last.startsWith("comp.")) &&
        state.lastAsk !== "market" &&
        (now.markets?.length ?? 0) >= 2
      )
        return "mkt.multi";
    }
    // consent rules for recording, asked right after the recording answer (head CP4 H9)
    if (
      last === "comp.recording" &&
      msg.split(" ").length <= 16 &&
      /\b(?:consent|two[- ]party|all[- ]party|one[- ]party|both (?:sides|parties|people)|everyone|agree\w*)\b/.test(msg)
    )
      return "comp.recording";
    if (
      state.slots.market &&
      /^(?:do|can|will|would) you (?:cover|serve|work in|call in|operate in|work there|cover that|cover it)\b.*\b(?:it|there|that|them)?\??$/i.test(
        message,
      ) &&
      /\b(?:it|there|that|them)\b/i.test(message) &&
      (last.startsWith("mkt.") || last.startsWith("comp.") || last === "slot.market")
    )
      return "mkt.state";
    if (
      last.startsWith("svc.") &&
      /\bhow much\b[^.?!]*\b(?:that|it|this)\b|\b(?:what does|what would) (?:that|it|this) (?:cost|come to)\b|\b(?:and )?(?:the )?(?:price|cost)\??$|\bwhat about (?:the )?(?:price|cost)\b/i.test(
        message,
      )
    ) {
      if (/^svc\.(?:isa|marketing|transaction)/.test(last)) return "price.other_services";
      if (/^svc\.(?:production|team)/.test(last)) return "price.team";
      if (/^svc\.cold/.test(last)) return "price.base";
    }
    if (
      state.slots.n !== undefined &&
      /\b(?:come to|add up|total|cost|be)\b\??$|\bhow much (?:is|would|will) (?:that|it|this)\b/i.test(
        message,
      ) &&
      /\b(?:that|it|this)\b/i.test(message) &&
      (last.startsWith("price.") || last === "slot.callers" || last.startsWith("svc.cold"))
    )
      return "price.calc";
    if (
      state.slots.crm &&
      last === "slot.crm" &&
      /\b(?:does|will|can|would) (?:that|it|this)\b[^.?!]*\b(?:work|integrate|connect|sync)\b/i.test(
        message,
      )
    )
      return "crm.integrate";
    const placeContext =
      last.startsWith("mkt.") ||
      last.startsWith("comp.") ||
      last === "slot.market" ||
      state.lastAsk === "market";
    if (placeContext && findMarkets(message).length && now.markets?.length) {
      const stripped = message
        .toLowerCase()
        .replace(
          /\b(?:and|what about|how about|what if|in|for|then|so|the|a|area|market|state|city|metro|county|do you|you|work|cover|operate|serve|also|too|there|me|my|is|it|available|ok|okay)\b/g,
          " ",
        )
        .replace(/[^a-z\s]/g, " ");
      const left = this.matcher.tokens(stripped).tokens.filter((t) => !t.startsWith("#"));
      const rest = left.filter((t) => t.length > 2);
      if (rest.length <= 1 && stripped.trim().split(/\s+/).length <= 4) {
        if (state.lastAsk === "market") return "slot.market";
        if (last.startsWith("comp.")) return last;
        return "mkt.state";
      }
    }
    return undefined;
  }

  private fallback(
    state: AdvisorState,
    message: string,
    override?: string,
  ): { state: AdvisorState; reply: EngineReply } {
    const n = state.fallbacks;
    const usual =
      n === 0
        ? "I'm not sure I understood that one. Pick a topic below, or the Get Started form puts your question in front of the team."
        : n === 1
          ? "I'm still not catching it, sorry. Try different words, pick a topic, or email hello@omnikom.io and the team will answer directly."
          : "I can't answer that from what Omnikom has published. The team can, so the Get Started form or hello@omnikom.io is the quickest route.";
    const text = override ?? usual;
    const choices = n === 0 ? DEFAULT_MENU : ["price.base", "svc.overview", "human.talk"];
    const next: AdvisorState = {
      ...state,
      fallbacks: n + 1,
      lastIntent: "fallback",
      lastAsk: undefined,
      yes: undefined,
      pending: undefined,
      lastText: text,
      lastInput: message,
      unanswered: message.slice(0, 120) || state.unanswered,
    };
    next.interest = this.followService(next, message);
    const labels = choices.map((id) => this.must(id).label);
    next.lastChoices = labels;
    return {
      state: next,
      reply: {
        text,
        choices: labels,
        showContactLink: true,
        handoff: this.handoffFor(next, undefined, true),
        band: "fallback",
        intents: [],
      },
    };
  }

  private finish(
    state: AdvisorState,
    list: Intent[],
    kind: Band,
    message: string,
    ranking?: { ranked: Array<{ id: string; score: number }> },
  ): { state: AdvisorState; reply: EngineReply } {
    void ranking;
    let next: AdvisorState = { ...state, fallbacks: 0, pending: undefined, unanswered: undefined };

    if (kind === "clarify") {
      const labels = list.map((i) => i.label);
      const text = "I want to get this right. Which of these is closest to what you mean?";
      const form = list.some((i) => i.form);
      next = {
        ...next,
        interest: this.followService(next, message),
        lastIntent: "clarify",
        pending: list.map((i) => i.id),
        lastAsk: undefined,
        yes: undefined,
        lastText: text,
        lastChoices: labels,
        lastInput: message,
      };
      return {
        state: next,
        // a menu that offers a Get Started answer also shows the link, so a buyer is never one click from it (head H8)
        // and that link names the service, like every other link (head CP4)
        reply: {
          text,
          choices: labels,
          showContactLink: form,
          handoff: form ? this.handoffFor(next) : undefined,
          band: "clarify",
          intents: [],
        },
      };
    }

    let primary = list[0] as Intent;

    // yes / no / repeat / ok resolve against the conversation
    if (primary.id === "chat.yes" && next.yes && this.byId.has(next.yes))
      primary = this.must(next.yes);
    let repeated = false;
    if (primary.id === "chat.repeat" && next.lastText) {
      const text = next.lastText;
      const choices = next.lastChoices ?? [];
      return {
        state: { ...next, lastText: text },
        reply: { text, choices, showContactLink: false, band: "answer", intents: ["chat.repeat"] },
      };
    }
    const shown = primary.id === list[0]?.id ? list : [primary, ...list.slice(1)];

    const parts: string[] = [];
    let form = false;
    for (const intent of shown) {
      parts.push(this.render(intent, next));
      form = form || intent.form;
    }
    let text = parts.join("\n\n");
    if (text === next.lastText && !primary.id.startsWith("chat.") && sameAsk(message, state.lastInput))
      repeated = true;
    if (repeated) text = "To repeat: " + text;
    const last = shown[shown.length - 1] as Intent;

    next.interest = this.followService(next, message, last.svc ?? shown.find((i) => i.svc)?.svc);
    for (const i of shown) if (!next.asked.includes(i.id)) next.asked.push(i.id);

    const ends = /\?\s*$/.test(parts[parts.length - 1] ?? "");
    const ids = last.next.filter((id) => this.byId.has(id));
    const fresh = ids.filter((id) => !next.asked.includes(id));
    const pool = (
      fresh.length >= 2 ? fresh : [...fresh, ...ids.filter((id) => !fresh.includes(id))]
    ).slice(0, 3);
    const choiceIds = pool.length ? pool : DEFAULT_MENU;
    const labels = choiceIds.map((id) => this.must(id).label);

    next = {
      ...next,
      lastIntent: last.id,
      lastAsk: ends ? last.ask : undefined,
      yes: ends ? last.yes : undefined,
      lastText: text,
      lastChoices: labels,
      lastInput: message,
    };
    return {
      state: next,
      reply: {
        text,
        choices: labels,
        showContactLink: form,
        handoff: form ? this.handoffFor(next, last) : undefined,
        band: "answer",
        intents: shown.map((i) => i.id),
      },
    };
  }

  /** Picks the variant the known slots allow and fills the placeholders. */
  private render(intent: Intent, state: AdvisorState): string {
    const s = state.slots;
    const has = (key: string, value?: string): boolean => {
      if (key === "n") return s.n !== undefined && FLAGS.seatTotals;
      if (key === "records") return FLAGS.records;
      const v = (s as Record<string, unknown>)[key];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) return false;
      return value === undefined ? true : v === value;
    };
    let chosen = intent.variants.find(
      (v) => v.when.length > 0 && v.when.every((c) => has(c.key, c.value)),
    );
    chosen ??= intent.variants.find((v) => v.when.length === 0) ?? intent.variants[0];
    let text = chosen?.text ?? "";
    text = this.fill(text, state);
    if (/\{[a-z_]+\}/.test(text)) {
      const alt = SLOT_FALLBACK[intent.id];
      const base = alt ? this.byId.get(alt) : undefined;
      const plain = base?.variants.find((v) => v.when.length === 0 && !/\{[a-z_]+\}/.test(v.text));
      text =
        plain?.text ??
        this.byId.get("price.base")?.variants[0]?.text ??
        BASE_PRICE_LINE;
    }
    if (!FLAGS.seatTotals) text = scrubTotals(text);
    return text;
  }

  private fill(text: string, state: AdvisorState): string {
    const s = state.slots;
    let out = text;
    if (s.n !== undefined) {
      const hi = s.nHigh;
      const more = /or more/.test(s.callers ?? "");
      const shown = hi ? s.n + " to " + hi : more ? s.n + " or more" : String(s.n);
      const total = hi
        ? money(s.n * CALLER_PRICE) + " to " + money(hi * CALLER_PRICE)
        : more
          ? "at least " + money(s.n * CALLER_PRICE)
          : money(s.n * CALLER_PRICE);
      out = out
        .replace(/\{callers\}/g, shown)
        .replace(/\{callers_noun\}/g, hi || s.n !== 1 ? "callers" : "caller")
        .replace(/\{total\}/g, total);
    }
    if (s.market) out = out.replace(/\{market\}/g, s.market);
    if (s.crm) out = out.replace(/\{crm\}/g, s.crm);
    if (s.team) out = out.replace(/\{team\}/g, s.team);
    return out;
  }

  /** The service the Get Started link names (head CP4): a service named in this message, then the answer's own service,
   * then the one already known, then a bare word about callers, then a service asked about; production-team only when
   * none of those is known (handoffFor's default). */
  private followService(state: AdvisorState, message: string, svc?: string): string | undefined {
    const named = namedService(message);
    return named.strong ?? svc ?? state.interest ?? named.weak ?? state.slots.services?.[0];
  }

  private handoffFor(state: AdvisorState, intent?: Intent, asking = false): AdvisorHandoff {
    const s = state.slots;
    const lines: string[] = [];
    if (s.callers) lines.push("Callers: " + s.callers);
    if (s.team) lines.push("Team size: " + s.team);
    if (s.crm) lines.push("CRM: " + s.crm);
    if (asking && state.unanswered) lines.push("Question: " + state.unanswered);
    return {
      interest: intent?.svc ?? state.interest ?? "production-team",
      businessType: s.biz,
      markets: s.markets?.length ? s.markets.join(", ") : undefined,
      notes: lines.length ? "From Omnikom Advisor. " + lines.join(". ") + "." : undefined,
    };
  }
}

/** The published price line: the fallback whenever a reply loses every sentence. */
const BASE_PRICE_LINE =
  "Dedicated cold calling starts from $1,299 a month for one dedicated caller. Final scope, hours and data allowance are set in your agreement.";

/** With seat totals off (claims register C-26), no reply may carry a dollar amount other than the published $1,299,
 * whatever the caller count: drop every sentence holding another amount or an unfilled {total}. */
function scrubTotals(text: string): string {
  const sentences = text
    .split(/(?<=[.?])\s+/)
    .filter((s) => !/\$(?!1,299\b)\d|\{total\}/.test(s));
  return sentences.join(" ") || BASE_PRICE_LINE;
}

function mergeSlots(prev: Slots, now: Partial<Slots>): Slots {
  const out: Slots = { ...prev };
  for (const [k, v] of Object.entries(now)) {
    if (v === undefined) continue;
    if (k === "markets") {
      const merged = [...new Set([...(prev.markets ?? []), ...(v as string[])])];
      out.markets = merged.slice(-4);
    } else if (k === "services") {
      out.services = [...new Set([...(prev.services ?? []), ...(v as string[])])];
    } else if (k === "n") {
      out.n = v as number;
      out.nHigh = now.nHigh;
    } else (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

/** Spanish (head CP4 H13): an inverted question mark, an ñ, or a few common words. */
const SPANISH = /¿|ñ|\b(?:hola|cuánto|cuanto|necesito|hablan|quiero|español)\b/i;
const ASKS_LANGUAGE = /\b(?:hablan|habla|hablas|español|espanol|spanish|inglés|ingles|english|idioma)\b/i;

const PRICE_WORD = /\b(?:how much|cost|costs|price|prices|pricing|priced|charge|rate|rates|fee|fees)\b/;
const PRICE_FILLER =
  /\b(?:ok|okay|and|so|then|great|cool|nice|thanks|sure|what|what's|whats|how|much|is|are|does|do|would|will|it|its|it's|that|that's|this|the|a|cost|costs|price|prices|pricing|priced|be|run|come|to|for|about|on|me|us|you|your|charge|rate|rates|fee|fees|of|roughly|ballpark|monthly|month|per)\b/g;

/** "how much?", "what does it cost?", "and the fee?": a price question that names nothing else. */
function isBarePriceAsk(message: string): boolean {
  const m = message.toLowerCase().replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim();
  if (!PRICE_WORD.test(m)) return false;
  return m.replace(PRICE_FILLER, " ").trim() === "";
}

function sameAsk(a: string, b: string | undefined): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  return b !== undefined && norm(a) === norm(b);
}

function contextBoost(state: AdvisorState, byId: Map<string, Intent>): Record<string, number> {
  const boost: Record<string, number> = {};
  const last = state.lastIntent ? byId.get(state.lastIntent) : undefined;
  for (const id of last?.next ?? []) boost[id] = 0.04;
  if (state.yes) boost["chat.yes"] = 0.1;
  return boost;
}

/** Neighbouring intents whose replies say nearly the same thing: a near tie between them is not worth a question. */
const FAMILIES: string[][] = [
  [
    "price.base",
    "price.starting",
    "price.calc",
    "price.multiple",
    "price.monthly",
    "price.per_caller",
  ],
  ["crm.replace", "crm.integrate", "crm.handoff", "crm.tools", "crm.data", "crm.none"],
  ["chat.frustrated", "chat.abuse"],
  ["svc.cold_reports", "how.reporting"],
];
/** Inside a family, a near tie goes to the family's first (most general) intent. */
function familyLead(
  ranked: Array<{ id: string; score: number }>,
  id: string,
  score: number,
): string {
  const fam = FAMILIES.find((f) => f.includes(id));
  if (!fam) return id;
  let best = id;
  for (const x of ranked) {
    if (score - x.score > 0.03) break;
    if (fam.includes(x.id) && fam.indexOf(x.id) < fam.indexOf(best)) best = x.id;
  }
  return best;
}
function sameFamily(x: string, y: string): boolean {
  return FAMILIES.some((f) => f.includes(x) && f.includes(y));
}

export interface Decision {
  band: Band;
  id?: string;
  top?: { id: string; score: number };
  options: string[];
}

export function band(r: {
  ranked: Array<{ id: string; score: number }>;
  mass: number;
  cued?: boolean;
}): Decision {
  const [a, b] = r.ranked;
  // thin evidence (one common word) is not enough, unless a hand-written cue vouches for it or the score stands clear
  const thin =
    r.mass < TUNING.mass &&
    !(r.cued && (a?.score ?? 0) >= 0.6) &&
    !((a?.score ?? 0) >= 0.9 && (a?.score ?? 0) - (b?.score ?? 0) >= 0.1);
  if (!a || thin) return { band: "fallback", options: [] };
  // a slot statement ("we are in Dallas") and the question it resembles are resolved later by preferSlot
  const rival = r.ranked
    .slice(1)
    .find(
      (x) =>
        !(isSlot(x.id) !== isSlot(a.id) && a.score - x.score <= 0.03) &&
        !(a.score >= TUNING.family && sameFamily(a.id, x.id)),
    );
  const margin = a.score - (rival?.score ?? 0);
  void b;
  if (
    a.score >= TUNING.answer &&
    (margin >= TUNING.margin || (a.score >= TUNING.sure && margin >= TUNING.tie))
  ) {
    return { band: "answer", id: familyLead(r.ranked, a.id, a.score), top: a, options: [] };
  }
  if (a.score >= TUNING.clarify) {
    const options = r.ranked
      .filter((x) => x.score >= a.score - 0.16)
      .slice(0, 3)
      .map((x) => x.id);
    if (options.length >= 2) return { band: "clarify", top: a, options };
    if (a.score >= TUNING.answer) return { band: "answer", id: a.id, top: a, options: [] };
    return { band: "fallback", top: a, options: [] };
  }
  return { band: "fallback", top: a, options: [] };
}

const QUESTION_START =
  /^(?:what|whats|what's|how|hows|how's|why|where|wheres|where's|who|whos|who's|when|which|do|does|can|could|is|are|will|would|should|tell|explain)\b/i;
/**
 * Long messages (head CP4 H14): a story followed by a question is matched on the question sentences, and past
 * 300 characters the end is kept rather than the start, because that is where the question usually is.
 */
function focusOn(whole: string): string {
  let text = whole;
  if (whole.length > 140) {
    const sentences = whole.split(/(?<=[.!?])\s+/).filter(Boolean);
    const asks = sentences.filter((s) => isQuestion(s));
    if (asks.length && asks.length < sentences.length) text = asks.join(" ");
  }
  return clipEnd(text, 300);
}

function clipEnd(text: string, max: number): string {
  if (text.length <= max) return text;
  const sentences = text.split(/(?<=[.!?])\s+/);
  let out = "";
  for (let i = sentences.length - 1; i >= 0; i--) {
    const next = out ? (sentences[i] ?? "") + " " + out : (sentences[i] ?? "");
    if (next.length > max) break;
    out = next;
  }
  return out || text.slice(-max);
}

function isQuestion(seg: string): boolean {
  return (
    /\?\s*$/.test(seg) || QUESTION_START.test(seg.replace(/^(?:and|also|then|so|but)\s+/i, ""))
  );
}

/** A question without a question mark or opener: "rural market in montana, will it work". */
function askish(seg: string): boolean {
  return (
    isQuestion(seg) ||
    /\b(?:will|would|does|do|can|could|is|are)\s+(?:it|you|that|this|they)\b/i.test(seg)
  );
}

function isSlot(id: string): boolean {
  return id.startsWith("slot.");
}

const SPLIT =
  /(?<=[?.!;])\s+|\s+(?:and also|also|plus|and then|as well as)\s+|\s+and\s+(?=(?:what|whats|what's|how|hows|how's|do|does|can|is|are|why|where|who|when|which|will|would|any|is there|are there)\b)|,\s+(?=(?:what|whats|what's|how|hows|how's|do|does|can|is|are|why|where|who|when|which|will|would)\b)/i;

export function splitClauses(message: string): string[] {
  return message
    .split(SPLIT)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 2);
}

const ORDINALS: Array<[RegExp, number]> = [
  [/^(?:the )?(?:first|1st|1|one|top)(?: one)?$/, 0],
  [/^(?:the )?(?:second|2nd|2|two)(?: one)?$/, 1],
  [/^(?:the )?(?:third|3rd|3|three|last)(?: one)?$/, 2],
];

function ordinalPick(message: string, count: number): number | undefined {
  const t = message
    .toLowerCase()
    .replace(/[.!?]+$/g, "")
    .trim();
  for (const [re, idx] of ORDINALS) if (re.test(t) && idx < count) return idx;
  return undefined;
}

let shared: Engine | undefined;
export function getEngine(): Engine {
  shared ??= new Engine();
  return shared;
}
