// @vitest-environment node
// The deploy script is the only way to deploy omnikom.io (head order 2026-11-27 20:37): it refuses a deploy that would carry
// no Pages Functions (the 405 fault of deploy afdbd964) and probes POST /api/lead after every deploy.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// @ts-ignore plain JS module, no type declarations
import { checkDeploy, parseArgs, probeLead } from "../../deploy/deploy.mjs";

const HAS_ALL = () => true;
const base = { buildDir: "B", branch: "guard-test", production: false, deployDir: "D" };
const noFunctions = (p: string) => !p.replace(/\\/g, "/").endsWith("functions/api/lead.js");

describe("deploy guard", () => {
  it("passes a preview deploy that carries the functions", () => {
    const r = checkDeploy(base, { exists: HAS_ALL, isDir: () => true });
    expect(r).toEqual({ ok: true, problems: [] });
  });

  it("refuses a deploy with no functions/api/lead.js where wrangler reads it", () => {
    const r = checkDeploy(base, { exists: noFunctions, isDir: () => true });
    expect(r.ok).toBe(false);
    expect(r.problems.join(" ")).toMatch(/REFUSED, no Pages Functions/);
    expect(r.problems.join(" ")).toMatch(/405/);
  });

  it("refuses branch main without --production, and --production on another branch", () => {
    const m = checkDeploy({ ...base, branch: "main" }, { exists: HAS_ALL, isDir: () => true });
    expect(m.ok).toBe(false);
    expect(m.problems.join(" ")).toMatch(/add --production/);
    const p = checkDeploy({ ...base, production: true }, { exists: HAS_ALL, isDir: () => true });
    expect(p.ok).toBe(false);
    const ok = checkDeploy({ ...base, branch: "main", production: true }, { exists: HAS_ALL, isDir: () => true });
    expect(ok.ok).toBe(true);
  });

  it("needs a branch and a build dir with an index.html", () => {
    expect(checkDeploy({ ...base, branch: undefined }, { exists: HAS_ALL, isDir: () => true }).ok).toBe(false);
    expect(checkDeploy({ ...base, buildDir: undefined }, { exists: HAS_ALL, isDir: () => true }).ok).toBe(false);
    const noIndex = (p: string) => !p.endsWith("index.html");
    expect(checkDeploy(base, { exists: noIndex, isDir: () => true }).ok).toBe(false);
  });

  it("parses the arguments", () => {
    const a = parseArgs(["out/public", "--branch", "x", "--production"]);
    expect(a).toMatchObject({ buildDir: "out/public", branch: "x", production: true });
    expect(parseArgs(["--probe", "https://a.example"]).probe).toBe("https://a.example");
    expect(parseArgs(["--nope"]).error).toMatch(/unknown option/);
  });

  it("the script itself exits 2 and says why when the working dir has no functions (no network, no wrangler)", () => {
    const dir = mkdtempSync(join(tmpdir(), "deploy-guard-"));
    try {
      mkdirSync(join(dir, "build"), { recursive: true });
      writeFileSync(join(dir, "build", "index.html"), "<html></html>");
      mkdirSync(join(dir, "cwd"), { recursive: true });
      const r = spawnSync(
        process.execPath,
        ["deploy/deploy.mjs", join(dir, "build"), "--branch", "guard-test", "--deploy-dir", join(dir, "cwd")],
        // WRANGLER_BIN points nowhere: even a broken guard can never reach wrangler and deploy from this test
        { encoding: "utf8", timeout: 30000, env: { ...process.env, WRANGLER_BIN: join(dir, "no-wrangler.js") } },
      );
      expect(r.status).toBe(2);
      expect(r.stderr).toMatch(/REFUSED, no Pages Functions/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("deploy probe", () => {
  const answer = (status: number) => async () => new Response("x", { status });
  const noWait = async () => {};

  it("passes on HTTP 400 and sends an empty JSON body by POST", async () => {
    let seen: { url?: string; init?: RequestInit } = {};
    const f = async (url: string, init: RequestInit) => {
      seen = { url, init };
      return new Response("{}", { status: 400 });
    };
    const r = await probeLead("https://x.omnikom-live.pages.dev/", { fetchImpl: f, sleep: noWait });
    expect(r.ok).toBe(true);
    expect(seen.url).toBe("https://x.omnikom-live.pages.dev/api/lead");
    expect(seen.init?.method).toBe("POST");
    expect(seen.init?.body).toBe("{}");
  });

  it("fails loudly on 405 (functions missing), 200, 404 and network errors", async () => {
    for (const s of [405, 200, 404, 500]) {
      const r = await probeLead("https://x", { fetchImpl: answer(s), sleep: noWait });
      expect(r.ok).toBe(false);
      expect(r.message).toMatch(new RegExp("PROBE FAIL.*HTTP " + s));
    }
    const boom = async () => {
      throw new Error("offline");
    };
    expect((await probeLead("https://x", { fetchImpl: boom, sleep: noWait })).ok).toBe(false);
  });

  it("keeps trying a fresh deployment, then passes once it answers 400", async () => {
    let n = 0;
    const f = async () => new Response("x", { status: ++n < 3 ? 404 : 400 });
    const r = await probeLead("https://x", { fetchImpl: f, tries: 5, sleep: noWait });
    expect(r.ok).toBe(true);
    expect(n).toBe(3);
  });
});
