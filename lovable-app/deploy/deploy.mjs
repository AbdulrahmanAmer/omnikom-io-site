#!/usr/bin/env node
/* The ONLY way to deploy omnikom.io (Pages project omnikom-live). Head order 2026-11-27 20:37, after deploy afdbd964 went
   out without its Pages Functions and answered POST /api/lead with 405 for two minutes.

   Usage:  node deploy/deploy.mjs <build dir (the assembled "public")> --branch <name> [--production]
           node deploy/deploy.mjs --probe <deployment url>
   - Refuses (exit 2) when the deploy would carry no Pages Functions: wrangler reads functions/ from its working directory, so
     deploy/functions/api/lead.js must exist there. It always runs wrangler with cwd = lovable-app/deploy.
   - Branch "main" (production) only with --production, and --production only with branch main.
   - Runs wrangler without CLOUDFLARE_API_TOKEN (the saved OAuth login of the account that holds omnikom-live).
   - After the deploy it POSTs an empty JSON body to <deployment url>/api/lead; anything but HTTP 400 is a failure (exit 1).
   Env:    WRANGLER_BIN (path to wrangler's bin/wrangler.js; default: the one the deploy chain uses).
   Test-only: --deploy-dir <dir> replaces the working directory, so a tester can point at a folder with no functions. */
import { spawnSync } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const PROJECT = "omnikom-live";
export const ACCOUNT_ID = "a0ef90789c7de98e163d05c5b741154b";
export const DEFAULT_WRANGLER =
  "C:/Users/DELL/AppData/Local/Temp/claude/13ab118317c9d844/301a29ca-7276-4be3-802b-bee8706a1633/scratchpad/b1-wrangler-lock/node_modules/wrangler/bin/wrangler.js";
export const DEPLOY_DIR = dirname(fileURLToPath(import.meta.url));

export function parseArgs(argv) {
  const out = { buildDir: undefined, branch: undefined, production: false, probe: undefined, deployDir: DEPLOY_DIR };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--branch") out.branch = argv[++i];
    else if (a === "--production") out.production = true;
    else if (a === "--probe") out.probe = argv[++i];
    else if (a === "--deploy-dir") out.deployDir = resolve(argv[++i] || "");
    else if (a.startsWith("--")) return { error: "unknown option " + a };
    else if (out.buildDir === undefined) out.buildDir = a;
    else return { error: "more than one build dir given" };
  }
  return out;
}

/** Everything that must be true before wrangler runs. Returns { ok, problems[] }. */
export function checkDeploy(args, { exists = existsSync, isDir = (p) => statSync(p).isDirectory() } = {}) {
  const problems = [];
  if (!args.buildDir) problems.push("no build dir given");
  else if (!exists(args.buildDir) || !isDir(args.buildDir)) problems.push("build dir does not exist: " + args.buildDir);
  else if (!exists(join(args.buildDir, "index.html"))) problems.push("build dir has no index.html: " + args.buildDir);
  if (!args.branch || !/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(args.branch)) problems.push("--branch <name> is required (letters, digits, dashes)");
  if (args.branch === "main" && !args.production) problems.push("branch main is production: add --production");
  if (args.production && args.branch !== "main") problems.push("--production only goes with --branch main");
  const lead = join(args.deployDir, "functions", "api", "lead.js");
  if (!exists(lead))
    problems.push(
      "REFUSED, no Pages Functions: " + lead + " is missing. wrangler reads functions/ from its working directory, so this deploy would answer POST /api/lead with 405.",
    );
  return { ok: problems.length === 0, problems };
}

/** POST an empty JSON body to <url>/api/lead. Passes only on HTTP 400 (the function is there and rejects the empty lead). */
export async function probeLead(url, { fetchImpl = fetch, tries = 1, delayMs = 5000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const target = url.replace(/\/+$/, "") + "/api/lead";
  let last = "no answer";
  for (let n = 1; n <= tries; n++) {
    try {
      const r = await fetchImpl(target, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
        signal: AbortSignal.timeout(20000),
      });
      last = "HTTP " + r.status;
      if (r.status === 400) return { ok: true, status: 400, message: "PROBE PASS: POST " + target + " -> HTTP 400" };
    } catch (e) {
      last = "error " + (e?.message || e);
    }
    if (n < tries) await sleep(delayMs);
  }
  return { ok: false, status: last, message: "PROBE FAIL: POST " + target + " -> " + last + " (expected HTTP 400; the deployment has no working /api/lead)" };
}

function git(args) {
  const r = spawnSync("git", args, { cwd: DEPLOY_DIR, encoding: "utf8", timeout: 20000 });
  return r.status === 0 ? r.stdout.trim() : "";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) {
    console.error("deploy.mjs: " + args.error);
    return 2;
  }
  if (args.probe) {
    const p = await probeLead(args.probe);
    console.log(p.message);
    return p.ok ? 0 : 1;
  }
  const chk = checkDeploy(args);
  if (!chk.ok) {
    for (const p of chk.problems) console.error("deploy.mjs: " + p);
    return 2;
  }
  const wrangler = process.env.WRANGLER_BIN || DEFAULT_WRANGLER;
  if (!existsSync(wrangler)) {
    console.error("deploy.mjs: wrangler not found at " + wrangler + " (set WRANGLER_BIN)");
    return 2;
  }
  const env = { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT_ID, WRANGLER_SEND_METRICS: "false", CI: "true" };
  delete env.CLOUDFLARE_API_TOKEN;
  const wargs = [wrangler, "pages", "deploy", resolve(args.buildDir), "--project-name", PROJECT, "--branch", args.branch, "--commit-dirty=true"];
  const sha = git(["rev-parse", "--short", "HEAD"]);
  if (sha) wargs.push("--commit-hash", sha);
  console.log("deploy.mjs: wrangler pages deploy " + resolve(args.buildDir) + " --project-name " + PROJECT + " --branch " + args.branch + " (cwd " + args.deployDir + ")");
  const r = spawnSync(process.execPath, wargs, { cwd: args.deployDir, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 900000 });
  const text = (r.stdout || "") + (r.stderr || "");
  process.stdout.write(text);
  if (r.status !== 0) {
    console.error("deploy.mjs: wrangler failed with exit " + r.status);
    return 1;
  }
  const url = (text.match(/https:\/\/[0-9a-f]{8}\.omnikom-live\.pages\.dev/) || [])[0];
  if (!url) {
    console.error("deploy.mjs: deployed, but no deployment url found in wrangler's output; run --probe <url> yourself");
    return 1;
  }
  const p = await probeLead(url, { tries: 8, delayMs: 5000 });
  console.log(p.message);
  if (!p.ok) {
    console.error("deploy.mjs: DEPLOY FAILED THE PROBE. Branch " + args.branch + " now serves a build whose /api/lead does not answer 400.");
    return 1;
  }
  console.log("deploy.mjs: deployed " + url + " (branch " + args.branch + ")");
  return 0;
}

const isMain = (() => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1] || "").toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
  }
})();
if (isMain) {
  main().then(
    (code) => process.exit(code),
    (e) => {
      console.error("deploy.mjs crashed: " + (e?.stack || e));
      process.exit(1);
    },
  );
}
