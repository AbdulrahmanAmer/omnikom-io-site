// Parses the intent library text (see data-*.ts for the format) into typed intents. Pure, no side effects.

import type { AskKey } from "./slots";

export interface Cond {
  key: string;
  value?: string | undefined;
}

export interface Variant {
  when: Cond[];
  text: string;
}

export interface Intent {
  id: string;
  label: string;
  next: string[];
  yes?: string | undefined;
  form: boolean;
  svc?: string | undefined;
  ask?: AskKey | undefined;
  variants: Variant[];
  phrasings: string[];
}

const ASKS = new Set<string>(["callers", "market", "biz", "crm", "team"]);

export function parseLibrary(sources: readonly string[]): Intent[] {
  const out: Intent[] = [];
  let cur: Intent | undefined;
  for (const src of sources) {
    for (const rawLine of src.split("\n")) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("## ")) {
        cur = {
          id: line.slice(3).trim(),
          label: "",
          next: [],
          form: false,
          variants: [],
          phrasings: [],
        };
        out.push(cur);
        continue;
      }
      if (!cur) throw new Error("advisor library: line outside an intent: " + line);
      if (line.startsWith("+ ")) {
        const m = /^\+ (\w+)(?::\s*(.*))?$/.exec(line);
        const key = m?.[1];
        const value = (m?.[2] ?? "").trim();
        if (key === "form") cur.form = true;
        else if (key === "label") cur.label = value;
        else if (key === "next")
          cur.next = value
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean);
        else if (key === "yes") cur.yes = value;
        else if (key === "svc") cur.svc = value;
        else if (key === "ask") {
          if (!ASKS.has(value))
            throw new Error("advisor library: bad ask " + value + " in " + cur.id);
          cur.ask = value as AskKey;
        } else throw new Error("advisor library: unknown setting in " + cur.id + ": " + line);
        continue;
      }
      if (line.startsWith(">")) {
        const m = /^>(?:([a-z_=,]+)>)?\s?(.*)$/.exec(line);
        const when: Cond[] = (m?.[1] ?? "")
          .split(",")
          .filter(Boolean)
          .map((c) => {
            const [key = "", value] = c.split("=");
            return { key, value };
          });
        cur.variants.push({ when, text: (m?.[2] ?? "").trim() });
        continue;
      }
      if (line.startsWith("- ")) {
        cur.phrasings.push(line.slice(2).trim());
        continue;
      }
      throw new Error("advisor library: cannot read line in " + cur.id + ": " + line);
    }
  }
  return out;
}
