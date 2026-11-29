#!/usr/bin/env node
// AI-LABEL: every built page with the chat says the Advisor is automated before the first message
// (California B&P Code 17940-17943). Usage: node deploy/check-ai-label.mjs <public dir>
import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const AI_LABEL = "Omnikom Advisor \u00b7 automated assistant";

export function checkAiLabel(dir) {
  const problems = [];
  const pages = [];
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(join(dir, name), "utf8");
    const spans = [...html.matchAll(/<span class="assistant-mode"[^>]*>([^<]*)<\/span>/g)];
    if (spans.length === 0) continue;
    pages.push(name);
    for (const m of spans)
      if (m[1] !== AI_LABEL) problems.push(name + ": chat label reads " + JSON.stringify(m[1]));
  }
  if (!pages.includes("index.html")) problems.push("index.html: no chat label found");
  return { pages, problems };
}

const main =
  process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
if (main) {
  const dir = process.argv[2];
  if (!dir) {
    console.error("usage: node deploy/check-ai-label.mjs <public dir>");
    process.exit(2);
  }
  const { pages, problems } = checkAiLabel(dir);
  for (const p of problems) console.log("AI-LABEL FAIL " + p);
  console.log(
    problems.length
      ? "AI-LABEL FAIL (" + problems.length + ")"
      : "AI-LABEL PASS " + pages.join(", "),
  );
  process.exit(problems.length ? 1 : 0);
}
