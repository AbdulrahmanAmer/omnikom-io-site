import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The mobile menu's own chevron turns up while the menu is open. A group chevron inside it turns up only when that group is open.
describe("mobile menu chevrons", () => {
  const css = readFileSync("src/styles.css", "utf8");
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: (m[1] ?? "").trim(),
    body: m[2] ?? "",
  }));

  it("turns only the menu button chevron when the menu opens, never the group chevrons inside it", () => {
    const open = rules.filter(
      (r) => r.selector.includes(".mobile-nav[open]") && /rotate/.test(r.body),
    );
    expect(open.length).toBeGreaterThan(0);
    for (const r of open) {
      expect(r.selector, r.selector).toMatch(/\.mobile-nav\[open\]\s*>\s*summary\s+svg/);
    }
  });

  it("turns a group chevron when that group is open", () => {
    const group = rules.filter((r) => r.selector.includes(".mobile-nav-group[open]"));
    expect(group.some((r) => /rotate\(180deg\)/.test(r.body))).toBe(true);
  });
});
