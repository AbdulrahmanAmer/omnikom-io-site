import { Engine } from "../../lib/advisor-engine/engine";
import { Matcher } from "../../lib/advisor-engine/matcher";
const e = new Engine();
const m = new Matcher(e.intents.filter((i) => i.id !== "privacy.pii"));
const seen = new Map<string, Set<string>>();
for (const it of e.intents) {
  if (it.id === "privacy.pii") continue;
  for (const p of [...it.phrasings, it.label]) {
    const key = m.tokens(p).tokens.slice().sort().join(" ");
    const set = seen.get(key) ?? new Set<string>();
    set.add(it.id);
    seen.set(key, set);
  }
}
for (const [k, v] of seen)
  if (v.size > 1) console.log(JSON.stringify(k) + "  ->  " + [...v].join(", "));
