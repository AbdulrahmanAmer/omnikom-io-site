// @vitest-environment node
// The four Advisor report files are copies of code/main factory/advisor/report/ (HANDOVER-omnikom-io-report.md section 1, R2
// ruling 1: "a check that the copy equals the release; never a second source"). The pins live in ONE data file, pins.json.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const DIR = join(__dirname, "..", "lib", "advisor-report");
const pins = JSON.parse(readFileSync(join(DIR, "pins.json"), "utf8")) as {
  source: string;
  files: Record<string, string>;
};

describe("advisor report copies match their pins", () => {
  it("pins the four files and names its source", () => {
    expect(Object.keys(pins.files).sort()).toEqual([
      "collect.mjs",
      "endpoint.mjs",
      "policy.mjs",
      "redact.mjs",
    ]);
    expect(pins.source).toMatch(/^code\/main [0-9a-f]{7,40}:factory\/advisor\/report\/$/);
  });
  for (const [name, sha] of Object.entries(pins.files)) {
    it(name + " sha256 equals its pin", () => {
      const bytes = readFileSync(join(DIR, name));
      expect(name + " " + createHash("sha256").update(bytes).digest("hex")).toBe(name + " " + sha);
    });
  }
  it("the Pages Function re-exports the pinned endpoint", () => {
    const fn = readFileSync(
      join(__dirname, "..", "..", "deploy", "functions", "api", "advisor-report.js"),
      "utf8",
    );
    expect(fn).toContain(
      'export { onRequest } from "../../../src/lib/advisor-report/endpoint.mjs";',
    );
  });
});
