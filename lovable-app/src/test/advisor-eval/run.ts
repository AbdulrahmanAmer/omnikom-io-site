// bun run src/test/advisor-eval/run.ts [--all]   prints the scores and the worst misses
import { ITEMS, pct, report, scoreAll } from "./scorer";

const all = process.argv.includes("--all");
const s = scoreAll();
console.log(report(s, all ? 1000 : 20));
const byPrefix = new Map<string, { n: number; ok: number }>();
for (const r of s.results) {
  const e = Array.isArray(r.item.expect) ? "multi" : (r.item.expect.split("|")[0] ?? "");
  const key = e.includes(".") ? (e.split(".")[0] ?? "") : e;
  const cur = byPrefix.get(key) ?? { n: 0, ok: 0 };
  cur.n++;
  if (r.outcome === "correct") cur.ok++;
  byPrefix.set(key, cur);
}
console.log("\nby group:");
for (const [k, v] of [...byPrefix].sort())
  console.log("  " + k.padEnd(10) + v.ok + "/" + v.n + "  " + pct(v.ok, v.n));
void ITEMS;
