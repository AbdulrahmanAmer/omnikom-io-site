// Scores the Advisor engine against the held-out eval set. Used by the vitest gate and by run.ts (bun).

import { Engine, initialState, type AdvisorState } from "../../lib/advisor-engine/engine";
import type { Band } from "../../lib/advisor-engine/engine";
import evalSet from "./eval-set.json";

export interface EvalItem {
  id: string;
  message?: string;
  turns?: string[];
  /** "a|b" alternates; array = ordered intents of a multi-intent answer; "clarify" = not answered; "fallback" = fallback band */
  expect: string | string[];
  slots?: Record<string, string | number>;
}

export type Outcome = "correct" | "clarify" | "fallback" | "wrong";

export interface ItemResult {
  item: EvalItem;
  outcome: Outcome;
  band: Band;
  intents: string[];
  got: string;
  top: string;
  topScore: number;
  slotNote: string;
}

export interface Summary {
  total: number;
  correct: number;
  clarify: number;
  fallback: number;
  wrong: number;
  results: ItemResult[];
}

export const ITEMS = evalSet as EvalItem[];

/**
 * Intents whose replies carry the same answer, so either counts as right. Documented aliases (round 2):
 *   price.calc = price.multiple (both give the per-caller rate and the n x $1,299 total for the caller count).
 */
export const ALIASES: string[][] = [["price.calc", "price.multiple"]];

function matches(alts: string, id: string | undefined): boolean {
  if (!id) return false;
  const ok = alts.split("|");
  if (ok.includes(id)) return true;
  return ALIASES.some((g) => g.includes(id) && g.some((x) => ok.includes(x)));
}

function slotsMatch(state: AdvisorState, want: EvalItem["slots"]): string {
  if (!want) return "";
  const s = state.slots;
  for (const [k, v] of Object.entries(want)) {
    if (k === "n") {
      if (s.n !== v) return "n=" + String(s.n) + " want " + String(v);
    } else if (k === "market") {
      const all = [s.market, ...(s.markets ?? [])];
      if (!all.some((x) => x === String(v) || (x ?? "").startsWith(String(v) + ",")))
        return "market=" + String(s.market) + " want " + String(v);
    } else {
      const got = (s as Record<string, unknown>)[k];
      if (got !== v) return k + "=" + String(got) + " want " + String(v);
    }
  }
  return "";
}

export function runItem(engine: Engine, item: EvalItem): ItemResult {
  const turns = item.turns ?? [item.message ?? ""];
  let state = initialState();
  let reply = engine.respond(state, turns[0] ?? "").reply;
  state = engine.respond(initialState(), turns[0] ?? "").state;
  // replay properly: respond once per turn, carrying state
  state = initialState();
  for (const turn of turns) {
    const r = engine.respond(state, turn);
    state = r.state;
    reply = r.reply;
  }
  const last = turns[turns.length - 1] ?? "";
  const ranked = engine.rank(last).ranked[0];
  const base = {
    item,
    band: reply.band,
    intents: reply.intents,
    got: reply.band === "answer" ? reply.intents.join("+") : reply.band,
    top: ranked?.id ?? "",
    topScore: ranked?.score ?? 0,
  };
  const slotNote = slotsMatch(state, item.slots);
  const expect = item.expect;

  let ok = false;
  if (expect === "clarify") ok = reply.band !== "answer";
  else if (expect === "fallback") ok = reply.band === "fallback";
  else if (Array.isArray(expect)) {
    ok =
      reply.band === "answer" &&
      expect.length === reply.intents.length &&
      expect.every((alts, i) => matches(alts, reply.intents[i]));
  } else ok = reply.band === "answer" && matches(expect, reply.intents[0]);

  if (ok && !slotNote) return { ...base, outcome: "correct", slotNote };
  if (reply.band === "clarify") return { ...base, outcome: "clarify", slotNote };
  if (reply.band === "fallback") return { ...base, outcome: "fallback", slotNote };
  return { ...base, outcome: "wrong", slotNote };
}

export function scoreAll(engine: Engine = new Engine(), items: EvalItem[] = ITEMS): Summary {
  const results = items.map((i) => runItem(engine, i));
  const count = (o: Outcome) => results.filter((r) => r.outcome === o).length;
  return {
    total: results.length,
    correct: count("correct"),
    clarify: count("clarify"),
    fallback: count("fallback"),
    wrong: count("wrong"),
    results,
  };
}

export function pct(n: number, total: number): string {
  return ((100 * n) / total).toFixed(1) + "%";
}

export function report(s: Summary, worst = 20): string {
  const lines: string[] = [];
  lines.push("items:                 " + s.total);
  lines.push("correct:               " + s.correct + "  " + pct(s.correct, s.total));
  lines.push("clarify (asked):       " + s.clarify + "  " + pct(s.clarify, s.total));
  lines.push("fallback:              " + s.fallback + "  " + pct(s.fallback, s.total));
  lines.push("confidently wrong:     " + s.wrong + "  " + pct(s.wrong, s.total));
  const bad = s.results
    .filter((r) => r.outcome !== "correct")
    .sort((a, b) => {
      const w = (r: ItemResult) => (r.outcome === "wrong" ? 2 : 1);
      return w(b) - w(a) || b.topScore - a.topScore;
    })
    .slice(0, worst);
  lines.push("", "worst " + bad.length + " misses (wrong first, then by top score):");
  for (const r of bad) {
    const turns = r.item.turns ?? [r.item.message ?? ""];
    lines.push(
      "  " +
        r.item.id +
        " [" +
        r.outcome +
        "] " +
        JSON.stringify(turns.join(" || ")) +
        "\n      want " +
        JSON.stringify(r.item.expect) +
        "  got " +
        r.got +
        (r.slotNote ? "  slots: " + r.slotNote : "") +
        "  top=" +
        r.top +
        ":" +
        r.topScore.toFixed(2),
    );
  }
  return lines.join("\n");
}
