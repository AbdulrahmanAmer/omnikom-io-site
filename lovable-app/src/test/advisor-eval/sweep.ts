import { TUNING } from "../../lib/advisor-engine/engine";
import { pct, scoreAll } from "./scorer";
const out: Array<[string, number, number, number, number]> = [];
for (const answer of [0.45, 0.5, 0.55, 0.6, 0.65])
  for (const margin of [0.03, 0.05, 0.08, 0.12])
    for (const sure of [0.7, 0.8, 0.9])
      for (const clarify of [0.3, 0.38]) {
        Object.assign(TUNING, { answer, margin, sure, clarify });
        const s = scoreAll();
        out.push([
          [answer, margin, sure, clarify].join("/"),
          s.correct,
          s.clarify,
          s.fallback,
          s.wrong,
        ]);
      }
out.sort((a, b) => b[1] - b[4] * 4 - (a[1] - a[4] * 4));
for (const [k, c, cl, f, w] of out.slice(0, 12))
  console.log(
    k,
    "correct",
    pct(c, 620),
    "clar",
    pct(cl, 620),
    "fb",
    pct(f, 620),
    "wrong",
    pct(w, 620),
  );
