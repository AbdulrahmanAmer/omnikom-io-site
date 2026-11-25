// bun run src/test/advisor-eval/holdout.ts   scores the second, fresh holdout (written after tuning on the first set)
import { Engine } from "../../lib/advisor-engine/engine";
import { report, scoreAll, type EvalItem } from "./scorer";
import holdout2 from "./holdout-2.json";
import holdout3 from "./holdout-3.json";
import holdout4 from "./holdout-4.json";

const which = process.argv[2] === "4" ? holdout4 : process.argv[2] === "3" ? holdout3 : holdout2;
const s = scoreAll(new Engine(), which as EvalItem[]);
console.log(report(s, 1000));
