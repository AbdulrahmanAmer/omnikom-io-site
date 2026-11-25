// The Advisor accuracy gate. eval-set.json was written before tuning and is never edited to raise the score.
// holdout-2/3/4.json are later, fresh sets: they are looser regression floors. The engine was tuned on every set
// after its first run, so only each set's FIRST run was blind (see the report for those numbers).
import { describe, expect, it } from "vitest";

import { parseLibrary } from "@/lib/advisor-engine/library";
import { DATA_CHAT } from "@/lib/advisor-engine/data-chat";
import { DATA_FIT } from "@/lib/advisor-engine/data-fit";
import { DATA_HOW } from "@/lib/advisor-engine/data-how";
import { DATA_PRICE } from "@/lib/advisor-engine/data-price";
import { DATA_SERVICES } from "@/lib/advisor-engine/data-services";
import { Engine } from "@/lib/advisor-engine/engine";

import holdout2 from "./advisor-eval/holdout-2.json";
import holdout3 from "./advisor-eval/holdout-3.json";
import holdout4 from "./advisor-eval/holdout-4.json";
import { ITEMS, pct, report, scoreAll, type EvalItem } from "./advisor-eval/scorer";

const engine = new Engine();
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

describe("Advisor accuracy gate", () => {
  it("has at least 400 held-out messages", () => {
    expect(ITEMS.length).toBeGreaterThanOrEqual(400);
  });

  it("regression: the tuned eval set stays >= 90% correct with at most 2% confidently wrong (blind scores are reported separately)", () => {
    const s = scoreAll(engine);
    const correct = s.correct / s.total;
    const wrong = s.wrong / s.total;
    if (correct < 0.9 || wrong > 0.02) console.log(report(s, 20));
    expect(pct(s.correct, s.total)).toBeTruthy();
    expect(correct).toBeGreaterThanOrEqual(0.9);
    expect(wrong).toBeLessThanOrEqual(0.02);
  }, 120000);

  it("holds the later holdouts above their regression floors (80% correct, at most 5% confidently wrong)", () => {
    for (const set of [holdout2, holdout3, holdout4]) {
      const s = scoreAll(engine, set as EvalItem[]);
      if (s.correct / s.total < 0.8 || s.wrong / s.total > 0.05) console.log(report(s, 20));
      expect(s.correct / s.total).toBeGreaterThanOrEqual(0.8);
      expect(s.wrong / s.total).toBeLessThanOrEqual(0.05);
    }
  }, 120000);

  it("never lets an eval message equal a training phrasing (no copying)", () => {
    const training = new Set<string>();
    for (const intent of parseLibrary([DATA_PRICE, DATA_SERVICES, DATA_HOW, DATA_FIT, DATA_CHAT])) {
      for (const p of intent.phrasings) training.add(norm(p));
    }
    const copied: string[] = [];
    const sets = [ITEMS, holdout2 as EvalItem[], holdout3 as EvalItem[], holdout4 as EvalItem[]];
    for (const set of sets) {
      for (const item of set) {
        for (const turn of item.turns ?? [item.message ?? ""]) {
          if (training.has(norm(turn))) copied.push(item.id + ": " + turn);
        }
      }
    }
    expect(copied).toEqual([]);
  });
});
