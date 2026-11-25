import { Engine } from "../../lib/advisor-engine/engine";
import { scoreAll } from "./scorer";
const e = new Engine();
const s = scoreAll(e);
const only = process.argv[2];
for (const r of s.results) {
  if (r.outcome === "correct") continue;
  if (only && r.outcome !== only) continue;
  const turns = r.item.turns ?? [r.item.message ?? ""];
  const last = turns[turns.length - 1] ?? "";
  const rk = e.rank(last);
  console.log(
    r.item.id.slice(1) +
      " " +
      r.outcome[0] +
      " " +
      JSON.stringify(turns.join(" || ")) +
      " W=" +
      JSON.stringify(r.item.expect) +
      " G=" +
      r.got +
      (r.slotNote ? " S:" + r.slotNote : "") +
      "\n    " +
      rk.tokens.join(",") +
      " | " +
      rk.ranked
        .slice(0, 3)
        .map((x) => x.id + ":" + x.score.toFixed(2))
        .join(" "),
  );
}
