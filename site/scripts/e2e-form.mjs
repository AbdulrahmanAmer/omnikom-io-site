#!/usr/bin/env node
/* ============================================================================
   End-to-end test of the lead form (owner B1). Serves a built site with `wrangler pages dev` and the real Pages
   Function from site/functions, drives it with Playwright (JS on and JS off) and with direct POSTs, and checks what the
   Function did from its own "[lead]" log lines (no PII in them).

   Usage:  node site/scripts/e2e-form.mjs [--dist <built dir>] [--no-real]
     --dist     the build to serve (default: site/dist). Serve a COPY when another builder may rebuild meanwhile.
     --no-real  skip the two tests that forward to the REAL sheet (use while developing; a full run makes exactly 2).
   Env:
     WRANGLER_BIN       path to wrangler's bin/wrangler.js (else: npx --yes wrangler@${WRANGLER_VERSION})
     PLAYWRIGHT_MODULE  file URL or path of playwright's index.mjs (default: the dna-website skill's copy)
   Ports: 8788 (site), 8789 (inspector); the mock sheet takes a free port.

   What a full run forwards to the real sheet (exactly 2 rows, both marked "delete me"):
     real-js     JS path, TURNSTILE_SECRET = Cloudflare's always-pass test secret.
     real-nojs   JavaScript off, TURNSTILE_SECRET unset (Turnstile needs JavaScript: with a secret, a JS-off visitor is
                 refused, which "mock-nojs-secret" proves; so the JS-off forward runs the transitional no-secret mode).
   Everything else talks to a local mock sheet whose answers the test picks (ok, 500, ok:false, HTML, slow).
   Prints PASS/FAIL per check; exits 1 on any FAIL (also on a crash), 0 otherwise.
   ========================================================================== */
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, existsSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const WRANGLER_VERSION = "4.163.0"; // 4.166.0 was 3 days old on 2026-11-23: the supply-chain 7-day rule says no
const SITE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argVal = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const DIST = resolve(argVal("--dist") || join(SITE, "dist"));
const NO_REAL = args.includes("--no-real");
const PORT = 8788;
const INSPECTOR = 8789;
const BASE = `http://127.0.0.1:${PORT}`;
const PW = process.env.PLAYWRIGHT_MODULE || "file:///C:/Users/DELL/.claude/skills/dna-website/node_modules/playwright/index.mjs";
const SECRET_PASS = "1x0000000000000000000000000000000AA";
const SECRET_FAIL = "2x0000000000000000000000000000000AA";
const DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX"; // what the test sitekey hands out
const TEST = {
  name: "TEST omnikom relaunch - delete me",
  email: "test+relaunch@example.com",
  phone: "555-0100",
  market: "TEST - delete me",
  details: "automated test, please delete",
};
const CONSENT_NAMES = ["consent_email", "consent_call", "consent_sms", "consent_ai"];
const CONSENT_DOC = resolve(SITE, "..", "doc", "consent", "consent-2026-11-24-v1.md");
const MSG = {
  notSent: "Your request was not sent.",
  verification: "Verification failed.",
  required: "This field is required.",
  email: "Enter a valid email address.",
};

let failures = 0;
let realForwards = 0;
const pass = (name, detail = "") => console.log(`PASS  ${name}${detail ? "  " + detail : ""}`);
const fail = (name, detail = "") => {
  failures++;
  console.log(`FAIL  ${name}${detail ? "  " + detail : ""}`);
};
const check = (name, cond, detail = "") => (cond ? pass(name, detail) : fail(name, detail));
const info = (s) => console.log(`      ${s}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- mock sheet
const mock = { mode: "ok", hits: [], delay: 0 };
const mockServer = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", async () => {
    const p = new URLSearchParams(body);
    mock.hits.push({ keys: [...p.keys()].sort(), get: (k) => p.get(k) });
    if (mock.delay) await sleep(mock.delay);
    if (mock.mode === "500") {
      res.writeHead(500, { "content-type": "application/json" });
      return res.end('{"ok":false,"error":"mock 500"}');
    }
    if (mock.mode === "okfalse") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end('{"ok":false}');
    }
    if (mock.mode === "html") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end("<html><body>Sign in</body></html>");
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end('{"ok":true}');
  });
});
await new Promise((r) => mockServer.listen(0, "127.0.0.1", r));
const MOCK_URL = `http://127.0.0.1:${mockServer.address().port}/exec`;

// ---------------------------------------------------------------- wrangler
let server = null;
const persist = mkdtempSync(join(tmpdir(), "b1-e2e-"));
async function startSite(label, bindings) {
  const wargs = ["pages", "dev", DIST, "--port", String(PORT), "--inspector-port", String(INSPECTOR), "--ip", "127.0.0.1",
    "--compatibility-date", "2026-11-01", "--persist-to", persist];
  for (const [k, v] of Object.entries(bindings)) wargs.push("--binding", `${k}=${v}`);
  const env = { ...process.env, WRANGLER_SEND_METRICS: "false", NO_COLOR: "1", FORCE_COLOR: "0" };
  const child = process.env.WRANGLER_BIN
    ? spawn(process.execPath, [process.env.WRANGLER_BIN, ...wargs], { cwd: SITE, env, stdio: ["ignore", "pipe", "pipe"] })
    : spawn(`npx --yes wrangler@${WRANGLER_VERSION} ${wargs.map((a) => JSON.stringify(a)).join(" ")}`, {
        cwd: SITE, env, shell: true, stdio: ["ignore", "pipe", "pipe"] });
  const s = { label, child, out: "", leads: [] };
  const onData = (d) => {
    s.out += d;
    for (const m of String(d).matchAll(/\[lead\] (\{.*\})/g)) {
      try { s.leads.push(JSON.parse(m[1])); } catch {}
    }
  };
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  server = s;
  const until = Date.now() + 90_000;
  while (Date.now() < until) {
    if (child.exitCode !== null) break;
    try {
      const r = await fetch(BASE + "/contact/", { signal: AbortSignal.timeout(5000) });
      if (r.ok) {
        info(`[${label}] wrangler ready (${Object.keys(bindings).join(", ") || "no bindings"})`);
        return s;
      }
    } catch {}
    await sleep(500);
  }
  console.log(s.out.slice(-3000));
  throw new Error(`wrangler for ${label} did not come up`);
}
async function stopSite() {
  if (!server) return;
  const pid = server.child.pid;
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore", timeout: 20_000 });
  else server.child.kill("SIGTERM");
  server = null;
  for (let i = 0; i < 40; i++) {
    try { await fetch(BASE + "/", { signal: AbortSignal.timeout(500) }); } catch { return; }
    await sleep(250);
  }
}
/** The next "[lead]" log line after `from` (Function log lines can trail the HTTP answer slightly). */
async function leadAfter(from, ms = 8000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if (server.leads.length > from) return server.leads[from];
    await sleep(100);
  }
  return null;
}
const showLead = (l) =>
  info(l ? `function: outcome=${l.outcome} status=${l.status} verify=${l.verify ?? "-"}${l.verify_codes ? " codes=" + l.verify_codes.join(",") : ""}` +
    ` upstream_status=${l.upstream_status ?? "-"} upstream_ok=${l.upstream_ok ?? "-"} upstream_body=${l.upstream_body ?? "-"} ms=${l.ms}` : "function: no [lead] log line");

// ---------------------------------------------------------------- direct POSTs
function body(over = {}, drop = []) {
  const o = { name: TEST.name, email: TEST.email, phone: TEST.phone, role: OPTS.role, market: TEST.market, callers: OPTS.callers, details: TEST.details,
    page: "/contact/?utm_source=e2e-test&utm_campaign=relaunch-test", seats: "3", "cf-turnstile-response": DUMMY_TOKEN, website: "", ...over };
  for (const k of drop) delete o[k];
  return o;
}
async function post(data, { json = true, asJsonBody = false } = {}) {
  const headers = { Accept: json ? "application/json" : "text/html", "content-type": asJsonBody ? "application/json" : "application/x-www-form-urlencoded" };
  const r = await fetch(BASE + "/api/lead", { method: "POST", headers, redirect: "manual", signal: AbortSignal.timeout(60_000),
    body: asJsonBody ? JSON.stringify(data) : new URLSearchParams(data) });
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch {}
  return { status: r.status, type: r.headers.get("content-type") || "", location: r.headers.get("location"), text, json: j };
}

// ---------------------------------------------------------------- browser
const { chromium } = await import(PW.startsWith("file:") ? PW : pathToFileURL(PW).href);
const browser = await chromium.launch();
let OPTS = { role: "", callers: "" };

async function openForm({ js = true, reduce = false, query = "?callers=3&utm_source=e2e-test&utm_campaign=relaunch-test" } = {}) {
  const ctx = await browser.newContext({ javaScriptEnabled: js, reducedMotion: reduce ? "reduce" : "no-preference", viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const seen = new Set();
  const consoleErrors = [];
  const apiCalls = [];
  page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text().slice(0, 160)));
  page.on("request", (r) => r.url().includes("/api/lead") && apiCalls.push(r.method()));
  if (js) await page.exposeFunction("__e2eSeen", (k) => seen.add(k));
  await page.goto(BASE + "/contact/" + query, { waitUntil: "load" });
  return { ctx, page, seen, consoleErrors, apiCalls };
}
/** Watches the form while it sends: disabled button, status text, mark states, live animations in the top document. */
async function watch(page) {
  await page.evaluate(() => {
    const form = document.querySelector("form[data-lead-form]");
    const btn = form.querySelector("button[type=submit]");
    const mark = form.querySelector(".lead__mark");
    const tick = () => {
      if (btn.disabled) window.__e2eSeen("disabled");
      if (form.querySelector("[data-lead-status]").textContent.trim()) window.__e2eSeen("status:" + form.querySelector("[data-lead-status]").textContent.trim());
      if (mark && mark.classList.contains("is-working")) window.__e2eSeen("working");
      if (mark && mark.classList.contains("ds-mark--done")) window.__e2eSeen("done");
      if (form.classList.contains("is-sending") && document.getAnimations().some((a) => a.playState === "running")) window.__e2eSeen("animating");
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
async function fill(page, { skip = [], tick = [] } = {}) {
  const f = "form[data-lead-form] ";
  for (const n of tick) await page.check(f + `input[name="${n}"]`);
  if (!skip.includes("name")) await page.fill(f + '[name="name"]', TEST.name);
  if (!skip.includes("email")) await page.fill(f + '[name="email"]', TEST.email);
  if (!skip.includes("phone")) await page.fill(f + '[name="phone"]', TEST.phone);
  if (!skip.includes("role")) await page.check(f + 'input[name="role"] >> nth=0');
  if (!skip.includes("market")) await page.fill(f + '[name="market"]', TEST.market);
  if (!skip.includes("callers") && !(await page.isChecked(f + 'input[name="callers"]:checked').catch(() => false)))
    await page.check(f + 'input[name="callers"] >> nth=0');
  if (!skip.includes("details")) await page.fill(f + '[name="details"]', TEST.details);
}
const submit = (page) => page.click('form[data-lead-form] button[type="submit"]');
async function alertText(page, ms = 45_000) {
  await page.waitForFunction(() => document.querySelector("[data-lead-alert]")?.textContent.trim().length > 0, null, { timeout: ms });
  return page.textContent("[data-lead-alert]");
}
async function stillIntact(page) {
  return page.evaluate((t) => {
    const f = document.querySelector("form[data-lead-form]");
    if (!f) return false; // navigated away (e.g. to /thank-you/)
    return f.elements.name.value === t.name && f.elements.email.value === t.email && f.elements.phone.value === t.phone &&
      f.elements.details.value === t.details && !f.querySelector("button[type=submit]").disabled;
  }, TEST);
}
const onThankYou = (page) => new URL(page.url()).pathname === "/thank-you/";

// ---------------------------------------------------------------- the runs
async function realJs() {
  await startSite("real-js", { TURNSTILE_SECRET: SECRET_PASS });
  const n = server.leads.length;
  const b = await openForm();
  await watch(b.page);
  await fill(b.page);
  await submit(b.page);
  let landed = false;
  try { await b.page.waitForURL("**/thank-you/", { timeout: 60_000 }); landed = true; } catch {}
  const l = await leadAfter(n);
  showLead(l);
  if (l && l.upstream_status !== undefined) realForwards++;
  check("real-js: browser lands on /thank-you/", landed && onThankYou(b.page), b.page.url());
  check("real-js: Function forwarded and the real sheet answered 2xx + ok:true", !!l && l.outcome === "ok" && l.upstream_ok === true && l.upstream_status >= 200 && l.upstream_status < 300);
  check("real-js: Turnstile was verified (not skipped)", !!l && l.verify === "turnstile");
  check("real-js: button disabled + \"Sending…\" + mark working, then done", ["disabled", "status:Sending…", "working", "done"].every((k) => b.seen.has(k)), [...b.seen].join(","));
  if (b.consoleErrors.length) info("console errors: " + b.consoleErrors.join(" | "));
  await b.ctx.close();
  await stopSite();
}

async function realNoJs() {
  await startSite("real-nojs", {});
  const n = server.leads.length;
  const b = await openForm({ js: false });
  await fill(b.page);
  await Promise.all([b.page.waitForNavigation({ timeout: 60_000 }).catch(() => {}), submit(b.page)]);
  const l = await leadAfter(n);
  showLead(l);
  if (l && l.upstream_status !== undefined) realForwards++;
  check("real-nojs: browser (JavaScript off) lands on /thank-you/", onThankYou(b.page), b.page.url());
  check("real-nojs: Function forwarded and the real sheet answered 2xx + ok:true", !!l && l.outcome === "ok" && l.status === 303 && l.upstream_ok === true && l.upstream_status >= 200 && l.upstream_status < 300);
  check("real-nojs: Turnstile skipped only because no secret is set", !!l && l.verify === "skipped");
  await b.ctx.close();
  await stopSite();
}

async function mockPassSecret() {
  await startSite("mock+secret", { TURNSTILE_SECRET: SECRET_PASS, LEAD_SHEET_ENDPOINT: MOCK_URL, LEAD_RATE_LIMIT: "1000" });

  // client-side checks: nothing is sent until the form is valid
  {
    const b = await openForm();
    await submit(b.page);
    await b.page.waitForTimeout(400);
    const st = await b.page.evaluate(() => {
      const nm = document.querySelector('form[data-lead-form] [name="name"]');
      const err = document.getElementById(nm.getAttribute("aria-describedby"));
      return { invalid: nm.getAttribute("aria-invalid"), err: err && !err.hidden ? err.textContent : "", focused: document.activeElement === nm };
    });
    check("client: empty submit sends nothing", b.apiCalls.length === 0, `api calls=${b.apiCalls.length}`);
    check("client: the error is tied to the field and the field is focused", st.invalid === "true" && st.err === MSG.required && st.focused, JSON.stringify(st));
    await b.page.fill('form[data-lead-form] [name="email"]', "x@y");
    await submit(b.page);
    await b.page.waitForTimeout(300);
    const emailErr = await b.page.evaluate(() => {
      const el = document.querySelector('form[data-lead-form] [name="email"]');
      return document.getElementById(el.getAttribute("aria-describedby")).textContent;
    });
    check("client: a malformed email gets its own message", emailErr === MSG.email, emailErr);
    await b.ctx.close();
  }
  // seat prefill from the seat selector
  for (const [q, want, seats] of [["?callers=3", "3", "3"], ["?callers=99", null, "10"], ["?callers=0", "1", "1"]]) {
    const b = await openForm({ query: q });
    const got = await b.page.evaluate(() => ({
      checked: document.querySelector('form[data-lead-form] input[name="callers"]:checked')?.value ?? null,
      options: [...document.querySelectorAll('form[data-lead-form] input[name="callers"]')].map((r) => r.value),
      seats: document.querySelector('form[data-lead-form] input[name="seats"]').value,
    }));
    const expect = want ?? got.options.filter((o) => /\+$/.test(o)).pop() ?? null;
    check(`client: ${q} preselects "${expect}" and posts seats=${seats}`, got.checked === expect && got.seats === seats, JSON.stringify(got));
    await b.ctx.close();
  }

  // positive control: the JS path through the mock (slow answer, so the sending state is observable)
  {
    mock.mode = "ok"; mock.delay = 1500;
    const h = mock.hits.length, n = server.leads.length;
    const b = await openForm();
    await watch(b.page);
    // Versions A/B (owner 2026-11-24 20:07: original logo, no motion we made) have no .lead__mark: there the check is
    // "disabled + Sending… + nothing animating"; with the mark (tidy-upgrade) the original check applies unchanged.
    const noMark = await b.page.evaluate(() => !document.querySelector("form[data-lead-form] .lead__mark"));
    const initial = await b.page.evaluate((names) => names.map((n) => ({ checked: document.querySelector(`input[name="${n}"]`).checked, required: document.querySelector(`input[name="${n}"]`).required })), CONSENT_NAMES);
    check("consent: four boxes, all unchecked and optional on load", initial.length === 4 && initial.every((x) => !x.checked && !x.required), JSON.stringify(initial));
    await fill(b.page, { tick: ["consent_email", "consent_sms"] });
    await submit(b.page);
    let landed = false;
    try { await b.page.waitForURL("**/thank-you/", { timeout: 45_000 }); landed = true; } catch {}
    const l = await leadAfter(n);
    showLead(l);
    const hit = mock.hits[h];
    check("consent: forwarded record has the ticked boxes, version, hash, time, IP, UA, page", !!hit && hit.get("consent_email") === "yes" && hit.get("consent_call") === "no" &&
      hit.get("consent_sms") === "yes" && hit.get("consent_ai") === "no" && hit.get("consent_version") === "2026-11-24-v1" && /^[0-9a-f]{16}$/.test(hit.get("consent_text_hash") || "") &&
      !Number.isNaN(Date.parse(hit.get("consent_at"))) && !!hit.get("consent_ip") && /Mozilla|Chrome/i.test(hit.get("consent_ua") || "") && /\/contact\/\?/.test(hit.get("consent_page") || ""),
      hit ? ["consent_email", "consent_call", "consent_sms", "consent_ai", "consent_version", "consent_text_hash", "consent_at", "consent_ip", "consent_page"].map((k) => k + "=" + hit.get(k)).join(" ") : "no hit");
    check("consent: the record is also at the front of needs/issue (the live sheet stores only those columns)", !!hit &&
      /^Source: omnikom-relaunch \| Consent 2026-11-24-v1 \[email,sms\] at \S+ ip \S+ txt [0-9a-f]{16} \|/.test(hit.get("needs")) && hit.get("needs") === hit.get("issue"), hit ? hit.get("needs").slice(0, 170) : "");
    check("consent: log line names the ticked boxes only", l?.consent === "email,sms", String(l?.consent));
    check("mock-js: lands on /thank-you/ after the sheet said ok", landed && mock.hits.length === h + 1);
    if (noMark) check("mock-js: button disabled, \"Sending…\" shown, nothing animating (no mark)", ["disabled", "status:Sending…"].every((k) => b.seen.has(k)) && !b.seen.has("animating"), [...b.seen].join(","));
    else check("mock-js: button disabled, \"Sending…\", mark working then done, motion running", ["disabled", "status:Sending…", "working", "done", "animating"].every((k) => b.seen.has(k)), [...b.seen].join(","));
    const want = ["name", "company", "email", "phone", "needs", "issue", "page", "browser", "role", "market", "callers", "seats", "details",
      "source", "timestamp", "verified", "utm_source", "utm_campaign"];
    const missing = hit ? want.filter((k) => k !== "company" && !hit.keys.includes(k)) : want;
    check("mock-js: payload has the old keys + the relaunch fields", missing.length === 0, hit ? "keys=" + hit.keys.join(",") + (missing.length ? " missing=" + missing : "") : "no hit");
    check("mock-js: source/seats/utm/verified are right", !!hit && hit.get("source") === "omnikom-relaunch" && hit.get("seats") === "3" &&
      hit.get("utm_source") === "e2e-test" && hit.get("verified") === "turnstile" && /utm_source=e2e-test/.test(hit.get("page")) &&
      /^Source: omnikom-relaunch/.test(hit.get("needs")) && hit.get("needs") === hit.get("issue") && !Number.isNaN(Date.parse(hit.get("timestamp"))),
      hit ? `source=${hit.get("source")} seats=${hit.get("seats")} utm_source=${hit.get("utm_source")} verified=${hit.get("verified")}` : "");
    await b.ctx.close();
    mock.delay = 0;
  }
  // reduced motion: same path, the mark never animates
  {
    mock.mode = "ok"; mock.delay = 1200;
    const h = mock.hits.length;
    const b = await openForm({ reduce: true });
    await watch(b.page);
    await fill(b.page);
    await submit(b.page);
    let landed = false;
    try { await b.page.waitForURL("**/thank-you/", { timeout: 45_000 }); landed = true; } catch {}
    check("mock-js reduced motion: lands on /thank-you/, mark never working/done/animating, status still shown",
      landed && mock.hits.length === h + 1 && !b.seen.has("working") && !b.seen.has("done") && !b.seen.has("animating") && b.seen.has("status:Sending…"),
      [...b.seen].join(","));
    await b.ctx.close();
    mock.delay = 0;
  }
  // server-side validation and the honeypot: nothing forwarded
  {
    const h = mock.hits.length;
    let n = server.leads.length;
    const r1 = await post(body({}, ["email"]));
    showLead(await leadAfter(n));
    check("api: missing required field (JSON answer) -> 400 invalid, email flagged", r1.status === 400 && r1.json?.error === "invalid" && r1.json?.fields?.email === "required", `${r1.status} ${r1.text.slice(0, 120)}`);
    n = server.leads.length;
    const r2 = await post(body({}, ["phone"]), { json: false });
    showLead(await leadAfter(n));
    check("api: missing required field (plain form) -> 400 HTML page that keeps the details", r2.status === 400 && /text\/html/.test(r2.type) &&
      r2.text.includes(MSG.notSent) && r2.text.includes(TEST.name) && r2.text.includes(MSG.required), `${r2.status} ${r2.type}`);
    n = server.leads.length;
    const rc = await post(body({ consent_sms: "yes please" }));
    showLead(await leadAfter(n));
    check("api: a consent box with any value but \"on\" -> 400, that box flagged, nothing forwarded", rc.status === 400 && rc.json?.fields?.consent_sms === "check" && mock.hits.length === h, `${rc.status} ${rc.text.slice(0, 100)}`);
    {
      const h0 = mock.hits.length, n0 = server.leads.length;
      const r0 = await post(body());
      const l0 = await leadAfter(n0);
      const hit0 = mock.hits[h0];
      check("api: no box ticked is a valid request; record says none, all four boxes \"no\"", r0.status === 200 && l0?.consent === "none" && !!hit0 && CONSENT_NAMES.every((k) => hit0.get(k) === "no") && /Consent 2026-11-24-v1 \[none\]/.test(hit0.get("needs")), `${r0.status} consent=${l0?.consent}`);
    }
    n = server.leads.length;
    const r3 = await post(body({ role: "Hacker" }), { asJsonBody: true });
    showLead(await leadAfter(n));
    check("api: JSON body with an option the form does not offer -> 400", r3.status === 400 && r3.json?.fields?.role === "check", `${r3.status} ${r3.text.slice(0, 120)}`);
    n = server.leads.length;
    const r4 = await post(body({ website: "http://spam.example" }));
    const l4 = await leadAfter(n);
    showLead(l4);
    check("api: honeypot filled -> 400 rejected", r4.status === 400 && r4.json?.error === "rejected" && l4?.outcome === "rejected", `${r4.status} ${r4.text.slice(0, 80)}`);
    check("api: none of the above reached the sheet (except the one valid no-consent request)", mock.hits.length === h + 1, `mock hits +${mock.hits.length - h}`);
  }
  // upstream failures: the visitor is never told "done"
  for (const [mode, label] of [["okfalse", "200 {ok:false}"], ["html", "200 HTML (e.g. a Google sign-in page)"]]) {
    mock.mode = mode;
    const h = mock.hits.length, n = server.leads.length;
    const r2 = await post(body());
    const l = await leadAfter(n);
    showLead(l);
    check(`api: sheet answers ${label} -> 502 upstream, not ok`, r2.status === 502 && r2.json?.ok === false && r2.json?.error === "upstream" && mock.hits.length === h + 1,
      `${r2.status} ${r2.text.slice(0, 80)} hits +${mock.hits.length - h}`);
  }
  {
    mock.mode = "500";
    const h = mock.hits.length, n = server.leads.length;
    const b = await openForm();
    await watch(b.page);
    await fill(b.page);
    await submit(b.page);
    const a = await alertText(b.page).catch(() => "");
    const l = await leadAfter(n);
    showLead(l);
    check("watched-fail: sheet answers 500 (JS) -> stays on /contact/ with a visible error", !onThankYou(b.page) && a.includes(MSG.notSent) &&
      (await b.page.isVisible("[data-lead-alert]")), `url=${new URL(b.page.url()).pathname} alert="${a}"`);
    check("watched-fail: input intact, button usable again, mark not done", (await stillIntact(b.page)) &&
      !(await b.page.evaluate(() => document.querySelector(".lead__mark")?.classList.contains("ds-mark--done") ?? false)));
    check("watched-fail: the Function logged upstream 500 and answered 502", !!l && l.upstream_status === 500 && l.status === 502 && mock.hits.length === h + 1);
    await b.ctx.close();
  }
  {
    mock.mode = "ok";
    const h = mock.hits.length, n = server.leads.length;
    const b = await openForm({ js: false });
    await fill(b.page);
    await Promise.all([b.page.waitForNavigation({ timeout: 30_000 }).catch(() => {}), submit(b.page)]);
    const text = await b.page.textContent("body");
    const l = await leadAfter(n);
    showLead(l);
    check("mock-nojs-secret: JS off + a real secret -> 403 page with the details, not /thank-you/, nothing forwarded",
      !onThankYou(b.page) && l?.status === 403 && text.includes(MSG.verification) && text.includes(TEST.name) && text.includes(TEST.email) && mock.hits.length === h,
      `url=${new URL(b.page.url()).pathname} status=${l?.status} hits +${mock.hits.length - h}`);
    await b.ctx.close();
  }
  await stopSite();
}

async function mockNoSecret500() {
  await startSite("mock-nosecret-500", { LEAD_SHEET_ENDPOINT: MOCK_URL, LEAD_RATE_LIMIT: "1000" });
  mock.mode = "500";
  const h = mock.hits.length, n = server.leads.length;
  const b = await openForm({ js: false });
  await fill(b.page);
  await Promise.all([b.page.waitForNavigation({ timeout: 30_000 }).catch(() => {}), submit(b.page)]);
  const text = await b.page.textContent("body");
  const l = await leadAfter(n);
  showLead(l);
  check("watched-fail (JS off): sheet answers 500 -> error page with the details, not /thank-you/",
    !onThankYou(b.page) && l?.status === 502 && l?.upstream_status === 500 && text.includes(MSG.notSent) && text.includes(TEST.name) && mock.hits.length === h + 1,
    `url=${new URL(b.page.url()).pathname} status=${l?.status} upstream=${l?.upstream_status}`);
  await b.ctx.close();
  await stopSite();
}

async function mockFailSecret() {
  await startSite("mock+fail-secret", { TURNSTILE_SECRET: SECRET_FAIL, LEAD_SHEET_ENDPOINT: MOCK_URL, LEAD_RATE_LIMIT: "1000" });
  mock.mode = "ok";
  const h = mock.hits.length, n = server.leads.length;
  const b = await openForm();
  await watch(b.page);
  await fill(b.page);
  await submit(b.page);
  const a = await alertText(b.page).catch(() => "");
  const l = await leadAfter(n);
  showLead(l);
  check("turnstile-fail: always-fail secret -> 403, error shown, stays on /contact/", !onThankYou(b.page) && l?.status === 403 && a.includes(MSG.verification), `alert="${a}"`);
  check("turnstile-fail: input intact and nothing forwarded", (await stillIntact(b.page)) && mock.hits.length === h, `hits +${mock.hits.length - h}`);
  const n2 = server.leads.length;
  const r = await post(body());
  showLead(await leadAfter(n2));
  check("turnstile-fail: direct POST with a token -> 403 verification", r.status === 403 && r.json?.error === "verification" && mock.hits.length === h, `${r.status} ${r.text.slice(0, 80)}`);
  await b.ctx.close();
  await stopSite();
}

{
  const doc = readFileSync(CONSENT_DOC, "utf8");
  const section = JSON.parse(readFileSync(join(SITE, "src/content/pages/contact.json"), "utf8")).sections.find((s) => s.kind === "form");
  const missing = [section._consent.legend, section._consent.note, ...section._consent.boxes.map((b) => b.text)].filter((t) => !doc.includes(t));
  check("consent: doc/consent/consent-2026-11-24-v1.md holds the exact live text", missing.length === 0, missing.length ? "missing: " + missing[0].slice(0, 60) : "");
}
let crashed = null;
try {
  if (!existsSync(join(DIST, "contact", "index.html"))) throw new Error(`no built site at ${DIST}`);
  info(`dist: ${DIST}`);
  info(`mock sheet: ${MOCK_URL}`);
  // the form's own radio options, so direct POSTs send values the form offers
  {
    const html = await (await import("node:fs/promises")).readFile(join(DIST, "contact", "index.html"), "utf8");
    const first = (name) => (html.match(new RegExp(`name="${name}" value="([^"]+)"`)) || [])[1] || "";
    OPTS = { role: first("role").replace(/&amp;/g, "&"), callers: first("callers") };
    info(`radio values used for direct POSTs: role="${OPTS.role}" callers="${OPTS.callers}"`);
  }
  if (NO_REAL) info("--no-real: the two real-sheet tests are skipped");
  else {
    await realJs();
    await realNoJs();
  }
  await mockPassSecret();
  await mockNoSecret500();
  await mockFailSecret();
} catch (e) {
  crashed = e;
  fail("run crashed", String(e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e));
  if (server) console.log(server.out.slice(-2000));
} finally {
  await stopSite().catch(() => {});
  await browser.close().catch(() => {});
  mockServer.close();
  try { rmSync(persist, { recursive: true, force: true }); } catch {}
}
console.log(`real-sheet forwards this run: ${realForwards}${NO_REAL ? " (--no-real)" : ""}`);
if (realForwards > 2) fail("more than 2 real forwards", String(realForwards));
console.log(`RESULT: ${failures === 0 ? "PASS" : "FAIL"} (${failures} failure${failures === 1 ? "" : "s"})`);
process.exit(failures === 0 && !crashed ? 0 : 1);
