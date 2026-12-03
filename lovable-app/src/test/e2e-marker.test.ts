// @vitest-environment node
// The e2e lead the team sends is marked exactly as the order says (M344): "TEST Omnikom check - please ignore".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("deploy/e2e-form.mjs test lead", () => {
  it("is named exactly 'TEST Omnikom check - please ignore'", () => {
    const src = readFileSync(new URL("../../deploy/e2e-form.mjs", import.meta.url), "utf8");
    const m = /const TEST = \{\s*name: "([^"]*)"/.exec(src);
    expect(m, "const TEST = { name: ... } not found").not.toBeNull();
    expect(m![1]).toBe("TEST Omnikom check - please ignore");
  });
});
