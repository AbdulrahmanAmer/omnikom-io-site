#!/usr/bin/env node
/**
 * build.mjs: the one entry for building and previewing the site. npm runs package scripts through cmd on Windows, so the
 * env flags are set here, not inline in package.json.
 *
 *   node scripts/build.mjs production      astro build -> dist/          (default build; what PEWP GT-013 runs)
 *   node scripts/build.mjs preview         astro build -> dist-preview/  PUBLIC_SHOW_PROPOSED=1 PUBLIC_ALLOW_PLACEHOLDERS=1
 *   node scripts/build.mjs serve-preview   astro preview of dist-preview/ on 127.0.0.1:5193 (PORT=<n> to change)
 *
 * Production strips both flags even if the shell has them set, so a stray export can never leak proposed claims or
 * placeholder photos into dist/.
 */
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const astro = resolve(site, "node_modules/astro/bin/astro.mjs");
const mode = process.argv[2];
const MODES = ["production", "preview", "serve-preview"];
if (!MODES.includes(mode)) {
  console.error(`build.mjs: mode must be one of ${MODES.join(" | ")} (got ${mode ?? "nothing"})`);
  process.exit(2);
}

const env = { ...process.env };
delete env.PUBLIC_SHOW_PROPOSED;
delete env.PUBLIC_ALLOW_PLACEHOLDERS;
if (mode !== "production") {
  env.PUBLIC_SHOW_PROPOSED = "1";
  env.PUBLIC_ALLOW_PLACEHOLDERS = "1";
}
console.log(`build.mjs: ${mode} (PUBLIC_SHOW_PROPOSED=${env.PUBLIC_SHOW_PROPOSED ?? "unset"}, PUBLIC_ALLOW_PLACEHOLDERS=${env.PUBLIC_ALLOW_PLACEHOLDERS ?? "unset"})`);

/** Every built .html file under dir. */
function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

/**
 * CSP script hashes. public/_headers holds the placeholder __SCRIPT_HASHES__ in script-src; after the build this puts the
 * SHA-256 of every inline executable <script> found in the built HTML in its place, so script-src needs no 'unsafe-inline'
 * and no 'unsafe-eval'. JSON-LD (type="application/ld+json") is data, not script, and needs none. Fails the build when the
 * placeholder is missing or no inline script was found (a CSP that silently allows nothing would break every page).
 */
function injectScriptHashes(outDir) {
  const headersFile = join(outDir, "_headers");
  let headers = readFileSync(headersFile, "utf8");
  if (!headers.includes("__SCRIPT_HASHES__")) throw new Error(`build.mjs: ${headersFile} has no __SCRIPT_HASHES__ placeholder; the CSP cannot allow the inline scripts.`);
  const hashes = new Set();
  for (const f of htmlFiles(outDir)) {
    const html = readFileSync(f, "utf8");
    for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1] ?? "";
      if (/\ssrc\s*=/i.test(attrs)) continue;
      const type = attrs.match(/\stype\s*=\s*["']?([^"'\s>]+)/i)?.[1]?.toLowerCase();
      if (type && type !== "module" && type !== "text/javascript") continue;
      if (!m[2].trim()) continue;
      hashes.add("'sha256-" + createHash("sha256").update(m[2], "utf8").digest("base64") + "'");
    }
  }
  if (!hashes.size) throw new Error("build.mjs: no inline <script> found in the built HTML; refusing to write a CSP with an empty hash list.");
  headers = headers.replaceAll("__SCRIPT_HASHES__", [...hashes].sort().join(" "));
  writeFileSync(headersFile, headers);
  console.log(`build.mjs: CSP: ${hashes.size} inline script hash(es) written to ${headersFile}`);
}

if (mode === "serve-preview") {
  const port = process.env.PORT || "5193";
  // no-timeout: a preview server runs until the user stops it
  const child = spawn(process.execPath, [astro, "preview", "--port", port, "--host", "127.0.0.1"], { cwd: site, env, stdio: "inherit" });
  child.on("exit", (code) => process.exit(code ?? 1));
} else {
  const r = spawnSync(process.execPath, [astro, "build"], { cwd: site, env, stdio: "inherit", timeout: 600_000 });
  if (r.error) console.error(`build.mjs: ${r.error.message}`);
  if (r.status === 0) {
    try {
      injectScriptHashes(join(site, mode === "production" ? "dist" : "dist-preview"));
    } catch (e) {
      console.error(String(e instanceof Error ? e.message : e));
      process.exit(1);
    }
  }
  process.exit(r.status ?? 1);
}
