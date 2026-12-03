// @vitest-environment node
// The handoff extractor (deploy/lib/handoff-copy.js, CLI deploy/handoff-copy.mjs): the md's page copy as JSON, editor notes out.
import { describe, expect, it } from "vitest";

import {
  CUTS,
  PHASE_PATHS,
  extractPages,
  firstDifference,
  renderJson,
  stripEmphasis,
  DEFERRED,
  type Cut,
  type Deferred,
} from "../../deploy/lib/handoff-copy.js";

const page = (body: string, path = "/solutions/x") =>
  "# 3. X — `" + path + "`\n\n" + body + "\n\n---\n\n# 4. NEXT — `/solutions/y`\n";
const withSeo = (body: string) =>
  body.includes("**SEO title:**") ? body : "**SEO title:** T\n\n**Meta description:** D\n\n" + body;
const one = (body: string, cuts?: Cut[], deferred?: Deferred[]) =>
  extractPages(page(withSeo(body)), ["/solutions/x"], cuts, deferred)[0]!;

describe("handoff-copy extractor", () => {
  it("takes the path from the heading and the SEO title and meta description from their lines", () => {
    const p = one(
      "**SEO title:** A title | Omnikom\n\n**Meta description:** A description.\n\n# The H1",
    );
    expect(p.path).toBe("/solutions/x");
    expect(p.seoTitle).toBe("A title | Omnikom");
    expect(p.metaDescription).toBe("A description.");
    expect(p.blocks).toEqual(["The H1"]);
  });

  it("drops the '## Final CTA' and '### Final CTA' labels (field labels, not page copy; md 1031)", () => {
    const p = one("## Final CTA\n\n### Not Sure?\n\nA closing line.\n\n### Final CTA\n\nMore.");
    expect(p.blocks).toEqual(["Not Sure?", "A closing line.", "More."]);
  });

  it("removes a bracketed editor note, also when it follows the text, and keeps the text", () => {
    const p = one(
      "A kept sentence. **[VERIFY BEFORE PUBLICATION: not copy.]**\n\n**[OPTIONAL, ONLY IF CONTRACTUALLY TRUE: “Up to 1 record.”]**\n\nAfter.",
    );
    expect(p.blocks).toEqual(["A kept sentence.", "After."]);
    expect(JSON.stringify(p)).not.toMatch(/VERIFY|OPTIONAL|Up to 1 record/);
  });

  it("drops a field label and keeps its text; labels Eyebrow and Final CTA are not copy", () => {
    const p = one(
      "### Eyebrow\nSOME EYEBROW\n\n**Primary CTA:** Do it  \n**Secondary CTA:** Or this\n\n**Trust line:** A · B\n\n### Final CTA\n\n## Closing\n\n**Go** · **Talk to us**",
    );
    expect(p.blocks).toEqual([
      "SOME EYEBROW",
      "Do it",
      "Or this",
      "A · B",
      "Closing",
      "Go",
      "Talk to us",
    ]);
  });

  it("keeps heading, list and paragraph order; a CTA line gives its label only; an FAQ line gives question then answer", () => {
    const p = one(
      "## Section\n\n### 1. Item\n\n- one\n- two\n\n**Target** — Agree on it.\n\n**CTA:** Request it → `/get-started?interest=x`\n\n## Things FAQs\n\n**Is it so?** Yes. It is.",
    );
    expect(p.blocks).toEqual([
      "Section",
      "1. Item",
      "one",
      "two",
      "Target — Agree on it.",
      "Request it",
      "Things FAQs",
      "Is it so?",
      "Yes. It is.",
    ]);
  });

  it("throws, naming the line, on a bracketed capital-letter marker it does not know", () => {
    expect(() => one("Fine.\n\n**[LAWYER SAYS NO: x]**")).toThrow(/LAWYER SAYS NO/);
  });

  it("throws too on a marker whose bracket is not closed on its line (a note cannot leak half removed)", () => {
    expect(() => one("Fine.\n\n**[LAWYER SAYS NO: not closed")).toThrow(/LAWYER SAYS NO/);
  });

  it("skips a table row and keeps a paragraph that starts with the word Implementation", () => {
    const p = one(
      "| a | b |\n|---|---|\n| c | d |\n\nImplementation takes two weeks. We agree it first.",
    );
    expect(p.blocks).toEqual(["Implementation takes two weeks. We agree it first."]);
  });

  it("cuts a named writer instruction from its md line and throws when the text is not there", () => {
    const cut: Cut = { mdLine: 9, text: " Keep it apart.", replaceWith: "", reason: "md 1896" };
    const body = "## S\n\nKept sentence. Keep it apart.";
    // md line 9 of page(withSeo(body)) is the paragraph line
    expect(one(body, [cut]).blocks).toEqual(["S", "Kept sentence."]);
    expect(() => one("## S\n\nKept sentence.", [cut])).toThrow(/cut not found on md line 9/);
  });

  it("lists the head cuts (md 353, 433, 1352, 1392) and not md 393", () => {
    expect(CUTS.map((c) => [c.mdLine, c.reason])).toEqual([
      [353, "md 1896"],
      [433, "md 1896"],
      [1352, "md 1896"],
      [1392, "md 1896"],
    ]);
    expect(CUTS.some((c) => /Do not assume/.test(c.text))).toBe(false);
  });

  it("strips emphasis and code marks only", () => {
    expect(stripEmphasis("A **bold** and `code` and _it_ word_x")).toBe(
      "A bold and code and it word_x",
    );
  });

  it("names the first differing block", () => {
    const a = [{ path: "/a", seoTitle: "t", metaDescription: "d", blocks: ["one", "two"] }];
    const b = [{ path: "/a", seoTitle: "t", metaDescription: "d", blocks: ["one", "twx"] }];
    expect(firstDifference(a, a)).toBeNull();
    expect(firstDifference(a, b)).toMatch(/block 2.*two.*twx/s);
    expect(renderJson(a).endsWith("\n")).toBe(true);
  });

  it("reads **Link:**, **Secondary:** and **Final CTA:** lines as their label, and a whole-line *italic* as plain text", () => {
    const p = one(
      "**CTA:** Build it  \n**Secondary:** See how\n\n*One · Two · Three*\n\n**Link:** Explore it → `/solutions/x`\n\n**Final CTA:** Go now",
    );
    expect(p.blocks).toEqual(["Build it", "See how", "One · Two · Three", "Explore it", "Go now"]);
  });

  it("leaves out a deferred md line by its number, and throws when that line is not the one named", () => {
    const d: Deferred = { mdLine: 7, startsWith: "## Proof", reason: "P3: no approved proof" };
    const body = "## Proof heading\n\nKept.";
    expect(one(body, [], [d]).blocks).toEqual(["Kept."]);
    expect(() => one("## Other\n\nKept.", [], [d])).toThrow(/deferred line md 7/);
  });

  it("defers only the proof teaser (md 189-197) and the editor notes of /get-started (md 1380, 1394-1398), and no Advisor prompt", () => {
    const lines = DEFERRED.map((d) => d.mdLine);
    for (const n of [124, 126, 127, 128, 129]) expect(lines).not.toContain(n);
    expect(lines).toEqual([189, 191, 193, 195, 197, 1380, 1394, 1396, 1398]);
    expect(DEFERRED.filter((d) => d.mdLine < 1000).every((d) => /P3/.test(d.reason))).toBe(true);
    expect(DEFERRED.filter((d) => d.mdLine > 1000).every((d) => /md 1896/.test(d.reason))).toBe(
      true,
    );
  });

  it("reads **Submit CTA:** and **Alternative CTA:** lines as their text without the label", () => {
    const p = one("**Submit CTA:** Send it\n\n**Alternative CTA:** Prefer a time? **Book it**");
    expect(p.blocks).toEqual(["Send it", "Prefer a time? Book it"]);
  });

  it("this phase lists the nine P1 pages, the home page, /solutions, /how-it-works, /pricing, /about, /faq, /get-started, /founder, /insights and its four guides", () => {
    expect(PHASE_PATHS).toEqual([
      "/solutions/cold-calling",
      "/solutions/isa-lead-conversion",
      "/solutions/real-estate-marketing",
      "/solutions/transaction-coordination",
      "/production-teams",
      "/who-we-help/real-estate-teams",
      "/who-we-help/brokerages",
      "/who-we-help/wholesalers",
      "/who-we-help/investors",
      "/",
      "/solutions",
      "/how-it-works",
      "/pricing",
      "/about",
      "/faq",
      "/get-started",
      "/founder",
      "/insights",
      "/insights/real-estate-cold-calling-team",
      "/insights/isa-vs-cold-caller",
      "/insights/real-estate-transaction-coordinator",
      "/insights/real-estate-team-marketing-support",
    ]);
  });
});
