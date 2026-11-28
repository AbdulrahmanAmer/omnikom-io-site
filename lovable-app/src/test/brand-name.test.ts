// head M314 (2026-11-25 22:35): Google must treat "Omnikom" as its own brand. Never use Omnicom's name as ours, in markup or in copy.
// Scans every source and public file that can reach a page (src/ outside src/test, public/, deploy/_redirects and _headers).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) return p.replace(/\\/g, "/") === "src/test" ? [] : files(p);
    return /\.(tsx?|jsx?|json|txt|xml|md|html|css)$/.test(f) ? [p] : [];
  });
}

describe("the brand is Omnikom, never Omnicom", () => {
  const all = [...files("src"), ...files("public"), "deploy/_redirects", "deploy/_headers"].filter((f) => {
    try { return statSync(f).isFile(); } catch { return false; }
  });
  it("scans the files that build the pages", () => {
    expect(all.length).toBeGreaterThan(2000);
  });
  it("no file says Omnicom", () => {
    const hits = all.filter((f) => /omnicom/i.test(readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });
});
