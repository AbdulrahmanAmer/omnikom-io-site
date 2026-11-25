#!/usr/bin/env node
/* Builds the static Pages output for version B from a finished "bun run build":
   runs the built Worker locally, saves every page with deploy/prerender.mjs, stops the Worker (whole process tree),
   appends the security headers, and removes nitro's .wrangler/deploy/config.json redirect (it makes "wrangler pages"
   load the Worker config instead of deploy/functions).
   Usage: node deploy/assemble.mjs <outDir>      (writes <outDir>/public; deploy and pages dev run from deploy/)
   Env:   WRANGLER_BIN (path to wrangler's bin/wrangler.js; else npx wrangler@4.163.0). Port 8850. */
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2] && resolve(process.argv[2]);
if (!out) {
  console.error("usage: node deploy/assemble.mjs <outDir>");
  process.exit(2);
}
const PORT = 8850;
const BASE = "http://127.0.0.1:" + PORT;
const redirect = join(APP, ".wrangler", "deploy", "config.json");
const env = { ...process.env, WRANGLER_SEND_METRICS: "false", NO_COLOR: "1" };
delete env.CLOUDFLARE_API_TOKEN;
const wargs = [
  "dev",
  "--config",
  ".output/server/wrangler.json",
  "--compatibility-date",
  "2026-11-23",
  "--port",
  String(PORT),
  "--ip",
  "127.0.0.1",
  "--local",
];
const child = process.env.WRANGLER_BIN
  ? spawn(process.execPath, [process.env.WRANGLER_BIN, ...wargs], {
      cwd: APP,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    })
  : spawn("npx --yes wrangler@4.163.0 " + wargs.join(" "), {
      cwd: APP,
      env,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
let log = "";
child.stdout.on("data", (d) => (log += d));
child.stderr.on("data", (d) => (log += d));
const stop = () => {
  if (process.platform === "win32")
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      stdio: "ignore",
      timeout: 15000,
    });
  else child.kill("SIGTERM");
};
let code = 1;
try {
  const until = Date.now() + 180000;
  let up = false;
  while (!up && Date.now() < until) {
    if (child.exitCode !== null) throw new Error("worker exited:\n" + log.slice(-2000));
    try {
      up = (await fetch(BASE + "/", { signal: AbortSignal.timeout(60000) })).status === 200;
    } catch {
      /* not up yet */
    }
    if (!up) await new Promise((r) => setTimeout(r, 1500));
  }
  if (!up) throw new Error("worker did not come up:\n" + log.slice(-2000));
  const pr = spawnSync(
    process.execPath,
    [
      join(APP, "deploy", "prerender.mjs"),
      BASE,
      join(APP, ".output", "public"),
      join(out, "public"),
    ],
    { encoding: "utf8", timeout: 300000 },
  );
  process.stdout.write(pr.stdout || "");
  process.stderr.write(pr.stderr || "");
  if (pr.status !== 0) throw new Error("prerender failed (exit " + pr.status + ")");
  const headers = join(out, "public", "_headers");
  const now = existsSync(headers) ? readFileSync(headers, "utf8") : "";
  if (!now.includes("X-Content-Type-Options"))
    appendFileSync(
      headers,
      "\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Strict-Transport-Security: max-age=31536000\n/__variants/*\n  X-Robots-Tag: noindex\nhttps://omnikom-relaunch.pages.dev/*\n  X-Robots-Tag: noindex\nhttps://:branch.omnikom-relaunch.pages.dev/*\n  X-Robots-Tag: noindex\nhttps://omnikom-live.pages.dev/*\n  X-Robots-Tag: noindex\nhttps://:branch.omnikom-live.pages.dev/*\n  X-Robots-Tag: noindex\n",
    );
  copyFileSync(join(APP, "deploy", "_redirects"), join(out, "public", "_redirects"));
  code = 0;
} catch (e) {
  console.error("FAIL  " + (e?.message || e));
} finally {
  stop();
  rmSync(redirect, { force: true });
}
console.log(code ? "assemble FAILED" : "assembled " + join(out, "public"));
process.exit(code);
