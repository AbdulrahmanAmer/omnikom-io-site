// Writes deploy/lib/knowledge.json (Omnikom Advisor's instructions and no-AI answers) from the site's own text.
// Run with bun from lovable-app: bun deploy/build-knowledge.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { advisorFacts, helperInstructions } from "../src/lib/helper-knowledge.server.ts";

const dir = new URL("./lib/", import.meta.url);
mkdirSync(dir, { recursive: true });
const out = new URL("knowledge.json", dir);
writeFileSync(
  out,
  JSON.stringify({ instructions: helperInstructions, facts: advisorFacts }, null, 1) + "\n",
);
console.log(
  "wrote",
  out.pathname,
  helperInstructions.length,
  "chars,",
  advisorFacts.length,
  "facts",
);
