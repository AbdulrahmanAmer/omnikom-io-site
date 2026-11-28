// @vitest-environment node
// The founder-copy CI job must check the built founder page: it needs the build, downloads the site-public artifact and
// passes founder.html to deploy/check-founder-copy.mjs (run with no argument the script prints its usage and exits 2).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ci = readFileSync(new URL("../../../.github/workflows/ci.yml", import.meta.url), "utf8");
const job = ci.split(/^ {2}founder-copy:\n/m)[1]?.split(/^ {2}\w[\w-]*:\n/m)[0] ?? "";

describe("ci founder-copy job", () => {
  it("is in the workflow", () => {
    expect(job).not.toBe("");
  });
  it("waits for the build and downloads the built site", () => {
    expect(job).toMatch(/needs: build/);
    expect(job).toMatch(/download-artifact@/);
    expect(job).toMatch(/name: site-public/);
  });
  it("passes the built founder.html to the check", () => {
    expect(job).toMatch(/check-founder-copy\.mjs "\$RUNNER_TEMP\/out\/public\/founder\.html"/);
  });
});
