// Structure of the Advisor's pre-written library: size, tone rules and links between intents.
import { describe, expect, it } from "vitest";

import { DATA_CHAT } from "@/lib/advisor-engine/data-chat";
import { DATA_FIT } from "@/lib/advisor-engine/data-fit";
import { DATA_HOW } from "@/lib/advisor-engine/data-how";
import { DATA_PRICE } from "@/lib/advisor-engine/data-price";
import { DATA_SERVICES } from "@/lib/advisor-engine/data-services";
import { parseLibrary } from "@/lib/advisor-engine/library";

const intents = parseLibrary([DATA_PRICE, DATA_SERVICES, DATA_HOW, DATA_FIT, DATA_CHAT]);
const ids = new Set(intents.map((i) => i.id));
const matchable = intents.filter((i) => i.id !== "privacy.pii");
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const replies = intents.flatMap((i) => i.variants.map((v) => ({ id: i.id, text: v.text })));

describe("Advisor library", () => {
  it("has at least 120 intents, each with at least 8 phrasings", () => {
    expect(intents.length).toBeGreaterThanOrEqual(120);
    const thin = matchable
      .filter((i) => i.phrasings.length < 8)
      .map((i) => i.id + ":" + i.phrasings.length);
    expect(thin).toEqual([]);
  });

  it("has unique ids and unique button labels, and every intent has a reply", () => {
    expect(ids.size).toBe(intents.length);
    const labels = matchable.map((i) => i.label.toLowerCase());
    expect(labels.every(Boolean)).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
    expect(intents.filter((i) => !i.variants.length).map((i) => i.id)).toEqual([]);
  });

  it("only points next and yes at intents that exist", () => {
    const broken: string[] = [];
    for (const i of intents) {
      for (const n of i.next) if (!ids.has(n)) broken.push(i.id + " -> " + n);
      if (i.yes && !ids.has(i.yes)) broken.push(i.id + " yes -> " + i.yes);
    }
    expect(broken).toEqual([]);
  });

  it("keeps replies short and plain: no em dashes, no exclamation marks, one question at most", () => {
    const bad: string[] = [];
    for (const r of replies) {
      const words = r.text.split(/\s+/).length;
      const sentences = r.text.split(/(?<=[.?!])\s+/).length;
      if (/[\u2014\u2013]/.test(r.text)) bad.push(r.id + " dash");
      if (r.text.includes("!")) bad.push(r.id + " exclamation");
      if ((r.text.match(/\?/g) ?? []).length > 1) bad.push(r.id + " questions");
      if (words > 80) bad.push(r.id + " words " + words);
      if (sentences > 4) bad.push(r.id + " sentences " + sentences);
      if (/\bas an ai\b/i.test(r.text)) bad.push(r.id + " as an AI");
      if (/\b(?:demo mode|preview|placeholder|lorem|sample data)\b/i.test(r.text))
        bad.push(r.id + " demo wording");
    }
    expect(bad).toEqual([]);
  });

  it("names only the published address and never a personal one", () => {
    const emails = new Set<string>();
    for (const r of replies)
      for (const m of r.text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi) ?? [])
        emails.add(m.toLowerCase());
    expect([...emails]).toEqual(["hello@omnikom.io"].filter((e) => emails.has(e)));
  });

  it("does not give two intents the same phrasing", () => {
    const owner = new Map<string, string>();
    const clash: string[] = [];
    for (const i of matchable) {
      for (const p of i.phrasings) {
        const k = norm(p);
        const other = owner.get(k);
        if (other && other !== i.id) clash.push(k + ": " + other + " / " + i.id);
        owner.set(k, i.id);
      }
    }
    expect(clash).toEqual([]);
  });
});
