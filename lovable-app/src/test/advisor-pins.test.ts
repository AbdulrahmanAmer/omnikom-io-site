// @vitest-environment node
// The Advisor engine, its omnikom-io pack and the session-report files are byte-for-byte copies of code/main factory/advisor/
// (job C3-SWAP). The pins live in ONE data file, src/lib/advisor/pins.json. A change comes from code/main, never from an edit here.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(__dirname, "..", "lib", "advisor");
const pins = JSON.parse(readFileSync(join(DIR, "pins.json"), "utf8")) as {
  source: string;
  files: Record<string, string>;
};

function walk(dir: string, base = ""): string[] {
  return readdirSync(dir).flatMap((n) => {
    const rel = base ? base + "/" + n : n;
    return statSync(join(dir, n)).isDirectory() ? walk(join(dir, n), rel) : [rel];
  });
}

describe("advisor copies match their pins", () => {
  it("pins the 18 files and names its source commit", () => {
    expect(Object.keys(pins.files)).toHaveLength(18);
    expect(pins.source).toMatch(/^code\/main [0-9a-f]{7,40}:factory\/advisor\/$/);
  });
  for (const [name, sha] of Object.entries(pins.files)) {
    it(name + " sha256 equals its pin", () => {
      const bytes = readFileSync(join(DIR, name));
      expect(name + " " + createHash("sha256").update(bytes).digest("hex")).toBe(name + " " + sha);
    });
  }
  it("no second copy: every .mjs and .json in the folder is pinned", () => {
    const unpinned = walk(DIR).filter(
      (f) => /\.(mjs|json)$/.test(f) && f !== "pins.json" && !(f in pins.files),
    );
    expect(unpinned).toEqual([]);
    expect(existsSync(join(__dirname, "..", "lib", "advisor-report", "pins.json"))).toBe(false);
  });
  it("every relative import of a pinned .mjs is itself pinned", () => {
    const missing: string[] = [];
    for (const name of Object.keys(pins.files).filter((f) => f.endsWith(".mjs"))) {
      const src = readFileSync(join(DIR, name), "utf8");
      for (const m of src.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)) {
        const rel = m[1];
        if (rel === undefined) continue;
        const target = join(name, "..", rel).replace(/\\/g, "/");
        if (!(target in pins.files)) missing.push(name + " imports " + target);
      }
    }
    expect(missing).toEqual([]);
  });
  it("the Pages Function wraps the pinned endpoint", () => {
    const fn = readFileSync(
      join(__dirname, "..", "..", "deploy", "functions", "api", "advisor-report.js"),
      "utf8",
    );
    expect(fn).toContain('from "../../../src/lib/advisor/report/endpoint.mjs"');
  });
});
