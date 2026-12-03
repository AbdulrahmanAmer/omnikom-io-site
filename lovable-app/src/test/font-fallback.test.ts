import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// /founder shifted when Nunito Sans replaced Arial (e2e A15, CLS over 0.02). One fallback face per family, sized to the
// web font's metrics, sits second in the two font stacks, so the swap moves nothing (job OMNIKOM-IO-PHRASES, slice M).
const css = readFileSync(path.resolve(__dirname, "..", "styles.css"), "utf8");
// Prettier wraps long declarations: match the stacks on whitespace-collapsed text.
const flat = css.replace(/\s+/g, " ");
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1] ?? "");

describe("font fallbacks", () => {
  for (const fam of ["Nunito Fallback", "Nunito Sans Fallback"]) {
    it(fam + " is local Arial with size, ascent, descent and line-gap overrides", () => {
      const own = faces.filter((f) => f.includes('font-family: "' + fam + '"'));
      expect(own.length).toBeGreaterThan(0);
      for (const f of own) {
        expect(f).toMatch(/src: local\("Arial/);
        for (const d of ["size-adjust", "ascent-override", "descent-override", "line-gap-override"])
          expect(f, d).toMatch(new RegExp(d + ": [0-9.]+%;"));
      }
    });
  }

  it("puts each fallback second in its stack, and no rule names Nunito Sans with plain Arial after it", () => {
    expect(flat).toMatch(/--font-display: "Nunito", "Nunito Fallback",/);
    expect(flat).toMatch(/--font-sans: "Nunito Sans", "Nunito Sans Fallback",/);
    expect(flat).not.toMatch(/font-family: "Nunito Sans", Arial/);
  });
});
