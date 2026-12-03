#!/usr/bin/env node
/* End-to-end test of version B's Get Started form and Omnikom Advisor (owner 2026-11-25 03:08).
   Serves the prerendered site with `wrangler pages dev` and the REAL Pages Functions in deploy/functions, drives it
   with Playwright and with direct POSTs, and checks what reached a local mock of the Apps Script web app.
   Nothing is sent to the real lead sheet. The Advisor runs in the browser (no server API).

   Usage:  node deploy/e2e-form.mjs --public <prerendered public dir>
   Env:    WRANGLER_BIN (path to wrangler's bin/wrangler.js; else npx wrangler@4.163.0)
           PLAYWRIGHT_MODULE (file URL of playwright's index.mjs; default: the dna-website skill's copy)
   Ports:  8853 (site), 8854 (inspector); the mock takes a free port. Never run two at once.
   Prints PASS/FAIL per check; exits 1 on any FAIL or crash. */
import { spawn, spawnSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { CONSENT_TEXT, CONSENT_VERSION } from "./lib/consent.js";
import { measureTapTargets } from "./tap-targets.mjs";

const DEPLOY = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const argVal = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const PUBLIC = argVal("--public") && resolve(argVal("--public"));
if (!PUBLIC) {
  console.error("usage: node deploy/e2e-form.mjs --public <prerendered public dir>");
  process.exit(2);
}
// nitro's build writes ../.wrangler/deploy/config.json (a redirect for "wrangler deploy" of the Worker). Wrangler finds it
// from deploy/ and then runs the Worker config instead of these Pages Functions, so it must be gone first.
const REDIRECT = resolve(DEPLOY, "..", ".wrangler", "deploy", "config.json");
if (existsSync(REDIRECT)) {
  console.error("FAIL  " + REDIRECT + " exists (left by the build). Delete it, then run again.");
  process.exit(1);
}
const PORT = 8853;
const INSPECTOR = 8854;
const BASE = "http://127.0.0.1:" + PORT;
const PW =
  process.env.PLAYWRIGHT_MODULE ||
  "file:///C:/Users/DELL/.claude/skills/dna-website/node_modules/playwright/index.mjs";
const SECRET_PASS = "1x0000000000000000000000000000000AA"; // Cloudflare's always-pass Turnstile test secret
const SECRET_FAIL = "2x0000000000000000000000000000000AA"; // always-fail
const CAL_SECRET = "whsec-e2e-test-only";
const DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX";
const SHARED = "e2e-shared-secret";
const TEST = {
  name: "TEST Omnikom check - please ignore",
  email: "test+lovable@example.com",
  phone: "(555) 010-0142",
  company: "TEST company, please ignore",
  markets: "TEST, please ignore",
  notes: "automated test, please ignore",
};
const MSG = {
  sent: "Thank you. Your request is in.",
  fallback: "Your request was not sent. Please try again in a minute.",
  verification: "We couldn't confirm this request came from a person. Please try again.",
};

let failures = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failures++;
  console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? "  :: " + detail : ""));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ mock Apps Script web app
const mock = { mode: "ok", hits: [] };
const mockServer = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const p = new URLSearchParams(body);
    mock.hits.push(Object.fromEntries(p.entries()));
    const send = (status, type, text) => {
      res.writeHead(status, { "content-type": type });
      res.end(text);
    };
    if (mock.mode === "500")
      return send(500, "application/json", '{"ok":false,"error":"mock 500"}');
    if (mock.mode === "okfalse")
      return send(200, "application/json", '{"ok":false,"error":"store-failed"}');
    if (mock.mode === "html") return send(200, "text/html", "<html><body>Sign in</body></html>");
    send(
      200,
      "application/json",
      '{"ok":true,"id":"L-20261126-120000-0a1b2c3d4e5f","mailed":true}',
    );
  });
});
await new Promise((r) => mockServer.listen(0, "127.0.0.1", r));
const MOCK_URL = "http://127.0.0.1:" + mockServer.address().port + "/exec";

// ------------------------------------------------------------------ wrangler pages dev
const persist = mkdtempSync(join(tmpdir(), "lovable-e2e-"));
let site = null;
async function startSite(label, bindings) {
  const wargs = [
    "pages",
    "dev",
    PUBLIC,
    "--port",
    String(PORT),
    "--inspector-port",
    String(INSPECTOR),
    "--ip",
    "127.0.0.1",
    "--compatibility-date",
    "2026-11-23",
    "--persist-to",
    persist,
  ];
  for (const [k, v] of Object.entries(bindings)) wargs.push("--binding", k + "=" + v);
  const env = { ...process.env, WRANGLER_SEND_METRICS: "false", NO_COLOR: "1", FORCE_COLOR: "0" };
  delete env.CLOUDFLARE_API_TOKEN;
  const child = process.env.WRANGLER_BIN
    ? spawn(process.execPath, [process.env.WRANGLER_BIN, ...wargs], {
        cwd: DEPLOY,
        env,
        stdio: ["ignore", "pipe", "pipe"],
      })
    : spawn("npx --yes wrangler@4.163.0 " + wargs.map((a) => JSON.stringify(a)).join(" "), {
        cwd: DEPLOY,
        env,
        shell: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
  const s = { label, child, out: "", leads: [] };
  const onData = (d) => {
    s.out += d;
    for (const m of String(d).matchAll(/\[lead\] (\{.*\})/g)) s.leads.push(JSON.parse(m[1]));
  };
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  const until = Date.now() + 120000;
  while (Date.now() < until) {
    if (child.exitCode !== null)
      throw new Error(label + ": wrangler exited\n" + s.out.slice(-2000));
    try {
      const r = await fetch(BASE + "/", { signal: AbortSignal.timeout(5000) });
      if (r.status === 200) {
        site = s;
        console.log("      site up (" + label + ")");
        return s;
      }
    } catch {
      /* not up yet */
    }
    await sleep(1000);
  }
  throw new Error(label + ": site did not come up\n" + s.out.slice(-2000));
}
async function stopSite() {
  if (!site) return;
  const pid = site.child.pid;
  if (process.platform === "win32")
    spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore", timeout: 15000 });
  else site.child.kill("SIGTERM");
  site = null;
  for (let i = 0; i < 30; i++) {
    try {
      await fetch(BASE + "/", { signal: AbortSignal.timeout(1000) });
      await sleep(500);
    } catch {
      return;
    }
  }
}

// ------------------------------------------------------------------ helpers
const lead = (fields = {}) => ({
  name: TEST.name,
  email: TEST.email,
  phone: TEST.phone,
  company: TEST.company,
  businessType: "investor",
  services: ["cold-calling"],
  markets: TEST.markets,
  notes: TEST.notes,
  consent: "yes",
  consent_version: CONSENT_VERSION,
  website: "",
  page: "/get-started",
  referrer: "",
  utm: "",
  "cf-turnstile-response": DUMMY_TOKEN,
  ...fields,
});
async function post(body, { json = true, origin = BASE } = {}) {
  const r = await fetch(BASE + "/api/lead", {
    method: "POST",
    headers: json
      ? { "content-type": "application/json", accept: "application/json", origin }
      : { "content-type": "application/x-www-form-urlencoded", accept: "text/html", origin },
    body: json ? JSON.stringify(body) : new URLSearchParams(body).toString(),
    redirect: "manual",
    signal: AbortSignal.timeout(40000),
  });
  const text = await r.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    /* html */
  }
  return { status: r.status, type: r.headers.get("content-type") || "", text, data };
}
async function postRemovedAdvisorApi() {
  const r = await fetch(BASE + "/api/public/site-helper", {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({
      messages: [
        {
          id: "q1",
          role: "user",
          parts: [{ type: "text", text: "How much does cold calling cost?" }],
        },
      ],
    }),
    signal: AbortSignal.timeout(40000),
  });
  return { status: r.status, text: await r.text() };
}
const IGNORED_CONSOLE = /challenges\.cloudflare\.com|turnstile|Private Access Token|preload/i;
function watch(page, errs) {
  page.on("console", (m) => {
    if (m.type() !== "error" || IGNORED_CONSOLE.test(m.text())) return;
    // the browser logs every non-2xx answer as an error; A2 makes /api/lead answer 502 on purpose
    if (/^Failed to load resource/.test(m.text()) && /\/api\/lead$/.test(m.location().url)) return;
    errs.push(m.text().slice(0, 200));
  });
  page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message.slice(0, 200)));
}
const consentBox = (page) => page.getByRole("checkbox", { name: /Omnikom may contact me/ });
async function fillForm(
  page,
  { businessType = "investor", service = "Cold Calling", consent = true } = {},
) {
  await page.fill("input[name=name]", TEST.name);
  await page.fill("input[name=email]", TEST.email);
  await page.fill("input[name=phone]", TEST.phone);
  await page.fill("input[name=company]", TEST.company);
  await page.selectOption("select[name=businessType]", businessType);
  const box = page.getByRole("checkbox", { name: service });
  if ((await box.getAttribute("aria-checked")) !== "true") await box.click();
  await page.fill("[name=markets]", TEST.markets);
  await page.fill("[name=notes]", TEST.notes);
  const ticked = (await consentBox(page).getAttribute("aria-checked")) === "true";
  if (ticked !== consent) await consentBox(page).click();
}
const submitBtn = (page) => page.getByRole("button", { name: /Request My Team Plan/ });
// Cal.com's embed is stubbed in the test browser (no real calendar, no booking possible): the page's own queue
// (window.Cal.q) then shows exactly what the calendar was given
async function stubCal(page) {
  await page.route("https://app.cal.com/embed/embed.js", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "window.__calStub = true;",
    }),
  );
}
async function calInline(page) {
  await page
    .waitForFunction(() => window.Cal?.q?.some((x) => x[0] === "inline"), null, { timeout: 10000 })
    .catch(() => {});
  return page.evaluate(() => {
    const x = window.Cal?.q?.find((c) => c[0] === "inline");
    return x ? { calLink: x[1].calLink, config: x[1].config } : null;
  });
}
const shownWithin = (locator, ms) =>
  locator.waitFor({ timeout: ms }).then(
    () => true,
    () => false,
  );

// ------------------------------------------------------------------ run
const { chromium } = await import(PW);
const browser = await chromium.launch();
try {
  // ============ A: everything configured, Turnstile test secret that always passes
  await startSite("A configured", {
    TURNSTILE_SECRET: SECRET_PASS,
    LOVABLE_LEAD_ENDPOINT: MOCK_URL,
    LEAD_SHARED_SECRET: SHARED,
    LEAD_RATE_LIMIT: "1000",
    CALCOM_WEBHOOK_SECRET: CAL_SECRET,
  });

  // A1. real browser, JavaScript on: the visitor sees "sent" and the sheet got exactly the lead
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    watch(page, errs);
    await page.goto(BASE + "/get-started?utm_source=e2e-test&utm_campaign=b-form", {
      // "load", not "networkidle": the Turnstile widget now starts when the form is in view and keeps the network busy
      waitUntil: "load",
    });
    const before = mock.hits.length;
    mock.mode = "ok";
    check(
      "A1 the consent box starts unticked",
      (await consentBox(page).getAttribute("aria-checked")) === "false",
    );
    const shownConsent = (await page.locator("#form-consent-text").innerText())
      .replace(/\s+/g, " ")
      .trim();
    check(
      "A1 the consent words on the page are the stored wording",
      shownConsent === CONSENT_TEXT,
      JSON.stringify(shownConsent),
    );
    await fillForm(page);
    // a laptop screen (browser bars take height): the visitor scrolls until the button shows at the bottom, then presses it
    await page.setViewportSize({ width: 1440, height: 600 });
    await submitBtn(page).evaluate((el) => el.scrollIntoView({ block: "end" }));
    await submitBtn(page).click();
    const shown = await page
      .getByText(MSG.sent)
      .waitFor({ timeout: 30000 })
      .then(
        () => true,
        () => false,
      );
    check(
      "A1 browser submit shows " + JSON.stringify(MSG.sent),
      shown,
      shown
        ? ""
        : await page
            .locator(".form-result, [role=alert]")
            .allInnerTexts()
            .then((t) => t.join(" | ")),
    );
    // the thank-you panel is shorter than the form: on a desktop it must be on screen, not above it
    const panel = await page.locator(".form-sent").boundingBox();
    check(
      "A1 the thank-you panel is on screen after sending",
      !!panel && panel.y >= 0 && panel.y + panel.height <= 600,
      JSON.stringify(panel),
    );
    // the thank-you offers the calendar: the booking pop-up's step 3, carrying this lead's id (Round 2 B)
    await stubCal(page);
    const pick = page.locator(".form-sent [data-book=wizard]", { hasText: "Pick a time now" });
    const pickShown = (await pick.count()) === 1;
    let inline = null;
    if (pickShown) {
      await pick.click();
      await page
        .getByText("Step 3 of 3")
        .waitFor({ timeout: 10000 })
        .catch(() => {});
      inline = await calInline(page);
    }
    check(
      'A1 the thank-you offers "Pick a time now": the pop-up opens at step 3 with the lead id, name, email and phone',
      pickShown &&
        !!inline &&
        inline.config["metadata[leadId]"] === "L-20261126-120000-0a1b2c3d4e5f" &&
        inline.config.name === TEST.name &&
        inline.config.email === TEST.email &&
        /^\+\d{10,15}$/.test(inline.config.attendeePhoneNumber || ""),
      inline ? Object.keys(inline.config).join(",") : pickShown ? "no calendar" : "no button",
    );
    await page.keyboard.press("Escape");
    const hit = mock.hits[before];
    check(
      "A1 the mock sheet got exactly one row",
      mock.hits.length === before + 1,
      "hits " + (mock.hits.length - before),
    );
    if (hit) {
      const want = {
        secret: SHARED,
        source: "omnikom-lovable",
        name: TEST.name,
        email: TEST.email,
        phone: TEST.phone,
        company: TEST.company,
        business_type: "Investor or Acquisition Company",
        services: "Cold Calling",
        markets: TEST.markets,
        notes: TEST.notes,
        utm_source: "e2e-test",
        utm_campaign: "b-form",
        contact_consent: "yes",
        consent_version: CONSENT_VERSION,
        consent_wording: CONSENT_TEXT,
      };
      const wrong = Object.entries(want)
        .filter(([k, v]) => hit[k] !== v)
        .map(([k]) => k + "=" + JSON.stringify(hit[k]));
      check(
        "A1 every field arrived as typed (incl. shared secret and first-touch utm)",
        wrong.length === 0,
        wrong.join(", "),
      );
      check("A1 page path sent", /^\/get-started/.test(hit.page || ""), hit.page);
      check(
        "A1 the Turnstile token and the honeypot are not forwarded",
        !("cf-turnstile-response" in hit) && !("website" in hit),
        Object.keys(hit).join(","),
      );
      check(
        "A1 received_at is set",
        /^\d{4}-\d\d-\d\dT/.test(hit.received_at || ""),
        hit.received_at,
      );
    }
    // the function's log line can reach stdout after the panel is on screen (seen under full CPU load, 2026-11-25):
    // wait for it, up to 10 s. The check below still needs outcome "ok".
    for (let i = 0; i < 40 && site.leads.length === 0; i++)
      await new Promise((r) => setTimeout(r, 250));
    check(
      "A1 the function logged outcome ok",
      site.leads.at(-1)?.outcome === "ok",
      JSON.stringify(site.leads.at(-1)),
    );

    // A2. the sheet says ok:false -> the visitor is told it was NOT sent, and keeps what they typed
    await page.getByRole("button", { name: "Send another request" }).click();
    mock.mode = "okfalse";
    const before2 = mock.hits.length;
    await fillForm(page, { consent: false });
    await submitBtn(page).click();
    const err2 = await page
      .getByText(MSG.fallback)
      .waitFor({ timeout: 30000 })
      .then(
        () => true,
        () => false,
      );
    check("A2 sheet answers ok:false -> " + JSON.stringify(MSG.fallback), err2);
    check("A2 no success panel", !(await page.getByText(MSG.sent).isVisible()));
    check(
      "A2 entries kept after the error",
      (await page.inputValue("input[name=name]")) === TEST.name &&
        (await page.inputValue("[name=markets]")) === TEST.markets,
    );
    check(
      "A2 the request did reach the sheet (so the error is the sheet's answer)",
      mock.hits.length === before2 + 1,
    );
    const hit2 = mock.hits[before2];
    check(
      "A2 box left unticked -> contact_consent no, no consent wording",
      hit2?.contact_consent === "no" && !hit2?.consent_wording && !hit2?.consent_version,
      JSON.stringify({ c: hit2?.contact_consent, w: hit2?.consent_wording }),
    );
    check(
      "A2 logged outcome upstream",
      site.leads.at(-1)?.outcome === "upstream",
      JSON.stringify(site.leads.at(-1)),
    );
    check("A1/A2 no page errors on /get-started", errs.length === 0, errs.join(" ; "));
    await page.close();
  }

  // A3. direct POSTs: every failure is a failure, nothing invalid reaches the sheet
  {
    mock.mode = "ok";
    let n = mock.hits.length;
    let r = await post(lead());
    check(
      "A3 direct JSON POST, sheet ok -> 200 ok:true",
      r.status === 200 && r.data?.ok === true && r.data?.id === "L-20261126-120000-0a1b2c3d4e5f",
      r.status + " " + r.text.slice(0, 120),
    );
    check("A3 ... and one row", mock.hits.length === n + 1);
    for (const mode of ["500", "html"]) {
      mock.mode = mode;
      n = mock.hits.length;
      r = await post(lead());
      check(
        "A3 sheet answers " + mode + " -> 502 upstream, never ok",
        r.status === 502 && r.data?.ok === false && r.data?.error === "upstream",
        r.status + " " + r.text.slice(0, 120),
      );
    }
    mock.mode = "ok";
    n = mock.hits.length;
    r = await post(lead({ website: "http://spam.example" }));
    check(
      "A3 honeypot filled -> refused, not forwarded",
      r.data?.ok !== true && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 120),
    );
    r = await post(lead({ email: "" }));
    check(
      "A3 missing email -> 400 invalid with fields.email, not forwarded",
      r.status === 400 &&
        r.data?.error === "invalid" &&
        !!r.data?.fields?.email &&
        mock.hits.length === n,
      r.status + " " + r.text.slice(0, 160),
    );
    r = await post(lead({ services: [] }));
    check(
      "A3 no service -> 400 invalid, not forwarded",
      r.status === 400 && !!r.data?.fields?.services && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 160),
    );
    r = await post(lead({ phone: "" }));
    check(
      "A3 missing phone -> 400 invalid with fields.phone, not forwarded",
      r.status === 400 && !!r.data?.fields?.phone && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 160),
    );
    r = await post(lead({ phone: "12345" }));
    check(
      "A3 too-short phone -> 400 invalid with fields.phone, not forwarded",
      r.status === 400 && r.data?.fields?.phone === "phone" && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 160),
    );
    r = await post(lead({ email: "not-an-email" }));
    check(
      "A3 bad email -> 400, not forwarded",
      r.status === 400 && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 160),
    );
    const plain = {
      name: TEST.name,
      email: TEST.email,
      phone: TEST.phone,
      company: TEST.company,
      businessType: "team",
      services: "cold-calling",
      markets: TEST.markets,
    };
    r = await post(plain, { json: false });
    check(
      "A3 plain form POST (JavaScript off, so no Turnstile token) -> HTML page, 403, not forwarded",
      r.status === 403 && /text\/html/.test(r.type) && mock.hits.length === n,
      r.status +
        " " +
        r.type +
        " " +
        r.text
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .slice(0, 160),
    );
  }

  // A4. The old Advisor API is removed (head, CP3): the Advisor answers in the browser, so no public endpoint answers
  // for it. A POST to the old path must not succeed and must not return an Advisor answer.
  {
    const a = await postRemovedAdvisorApi();
    check(
      "A4 the removed Advisor API does not answer (no 2xx, no Advisor reply)",
      (a.status < 200 || a.status >= 300) &&
        !a.text.includes("text-delta") &&
        !a.text.includes("$1,299"),
      a.status + " " + a.text.replace(/\s+/g, " ").slice(0, 160),
    );
  }

  // A5 + A6. Advisor in the browser: typed question, then the guided flow hands its answers to the form
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    watch(page, errs);
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const input = page.getByLabel("Message Omnikom").first();
    await input.fill("How much does it cost?");
    await input.press("Enter");
    const answered = await page
      .locator("[aria-label='Omnikom Advisor']")
      .getByText(/\$1,299/)
      .first()
      .waitFor({ timeout: 30000 })
      .then(
        () => true,
        () => false,
      );
    check("A5 typed question gets the price answer in the chat", answered);
    check(
      "A5 no 'unavailable' message",
      !(await page
        .getByText(/unavailable right now/)
        .first()
        .isVisible()
        .catch(() => false)),
    );

    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page
      .getByRole("button", { name: /Build my team/ })
      .first()
      .click();
    const steps = [
      ["button", "Find more sellers"],
      ["button", "Investor or acquisition company"],
      ["type", "Texas"],
      ["button", "One caller"],
    ];
    let flowOk = true;
    for (const [kind, value] of steps) {
      await page.waitForTimeout(500);
      if (kind === "button") {
        const b = page.getByRole("button", { name: value, exact: true }).first();
        if (!(await b.isVisible().catch(() => false))) {
          flowOk = false;
          check("A6 flow step button " + JSON.stringify(value) + " is shown", false);
          break;
        }
        await b.click();
      } else {
        await input.fill(value);
        await input.press("Enter");
      }
    }
    if (flowOk) {
      const link = page.getByRole("link", { name: /Request my team plan/ }).first();
      const linkShown = await link.waitFor({ timeout: 10000 }).then(
        () => true,
        () => false,
      );
      check("A6 guided flow ends with the 'Request my team plan' link", linkShown);
      if (linkShown) {
        const chatBook = page.locator("[aria-label='Omnikom Advisor'] [data-book]").first();
        const chatHref = await chatBook.getAttribute("href", { timeout: 5000 }).catch(() => null);
        check(
          "A6 next to it, the chat offers the booking pop-up (no Cal.com link)",
          (await chatBook.getAttribute("data-book").catch(() => null)) === "wizard" &&
            !!chatHref &&
            !/cal\.com/.test(chatHref),
          chatHref ?? "no button",
        );
        if (chatHref) {
          const keep = mock.mode;
          mock.mode = "ok";
          await chatBook.click();
          const dlg = page.getByRole("dialog");
          const opened = await dlg
            .getByText("Step 1 of 3")
            .waitFor({ timeout: 10000 })
            .then(
              () => true,
              () => false,
            );
          if (opened) {
            await dlg.locator("input[name=name]").fill(TEST.name);
            await dlg.locator("input[name=email]").fill(TEST.email);
            await dlg.locator("input[name=phone]").fill(TEST.phone);
            await dlg.getByRole("button", { name: /^Next/ }).click();
            await dlg
              .getByText("Step 2 of 3")
              .waitFor({ timeout: 30000 })
              .catch(() => {});
          }
          const asked = opened
            ? {
                business: await dlg.locator("select[name=businessType]").count(),
                markets: await dlg.locator("input[name=markets]").count(),
                services: await dlg.getByRole("checkbox", { name: "Cold Calling" }).count(),
                goal: await dlg.locator("textarea[name=goal]").count(),
              }
            : null;
          check(
            "A6 the pop-up from the chat skips what the chat already asked (business type, market, service)",
            !!asked &&
              asked.business === 0 &&
              asked.markets === 0 &&
              asked.services === 0 &&
              asked.goal === 1,
            JSON.stringify(asked),
          );
          await page.keyboard.press("Escape");
          await dlg.waitFor({ state: "hidden", timeout: 5000 }).catch(() => {});
          mock.mode = keep;
        }
        await link.click();
        await page.waitForURL(/\/get-started/, { timeout: 15000 });
        await page.waitForTimeout(1200);
        const got = {
          url: page.url().replace(BASE, ""),
          businessType: await page.inputValue("select[name=businessType]"),
          markets: await page.inputValue("[name=markets]"),
          notes: await page.inputValue("[name=notes]"),
          coldCalling: await page
            .getByRole("checkbox", { name: "Cold Calling" })
            .getAttribute("aria-checked"),
        };
        check(
          "A6 the form is filled from the Advisor's answers",
          got.businessType === "investor" &&
            got.markets === "Texas" &&
            /Callers: One caller/.test(got.notes) &&
            got.coldCalling === "true",
          JSON.stringify(got),
        );
      }
    }
    check("A5/A6 no page errors", errs.length === 0, errs.join(" ; "));
    await page.close();
  }

  // A8 (head CP4). The Advisor's links follow the service the visitor named; production-team only when none is known.
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    watch(page, errs);
    await page.goto(BASE + "/pricing", { waitUntil: "networkidle" });
    const human = page.getByRole("link", { name: "Talk to our team" }).first();
    const before = await human.getAttribute("href");
    check(
      "A8 before any question, 'Talk to our team' goes to production-team",
      /interest=production-team/.test(before ?? ""),
      before,
    );
    const input = page.getByLabel("Message Omnikom").first();
    await input.fill("How much does one cold caller cost?");
    await input.press("Enter");
    const priced = await page
      .locator("[aria-label='Omnikom Advisor']")
      .getByText(/\$1,299/)
      .first()
      .waitFor({ timeout: 30000 })
      .then(
        () => true,
        () => false,
      );
    check("A8 the price answer arrives", priced);
    const after = await human.getAttribute("href");
    check(
      "A8 after a cold-calling question, 'Talk to our team' goes to cold-calling",
      /interest=cold-calling/.test(after ?? ""),
      after,
    );
    await input.fill("let's get started");
    await input.press("Enter");
    // the Advisor's own link: /pricing also has a page button with the same name (src/routes/pricing.tsx)
    const go = page
      .locator("section[aria-label='Omnikom Advisor']")
      .getByRole("link", { name: /Request my team plan/ })
      .first();
    const shown = await go.waitFor({ timeout: 15000 }).then(
      () => true,
      () => false,
    );
    const goHref = shown ? await go.getAttribute("href") : null;
    check(
      "A8 the go-ahead link goes to /get-started?interest=cold-calling",
      /interest=cold-calling/.test(goHref ?? ""),
      goHref,
    );
    check("A8 no page errors", errs.length === 0, errs.join(" ; "));
    await page.close();
  }

  // A7. what the site keeps in the browser and which outside hosts it loads: the Cookie Notice and Privacy Policy
  // state exactly this (src/routes/cookies.tsx), so a change to either must change both.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const own = new URL(BASE);
    const hosts = new Set();
    page.on("request", (req) => {
      const u = new URL(req.url());
      if (u.protocol === "http:" || u.protocol === "https:") hosts.add(u.host); // not data: or blob:
    });
    await page.goto(BASE + "/?utm_source=e2e-scan", { waitUntil: "networkidle" });
    // the tags are written when the page hydrates, which can come after "networkidle" on a loaded machine
    await page
      .waitForFunction(() => sessionStorage.getItem("omnikom-utm"), null, { timeout: 15000 })
      .catch(() => {});
    await page.goto(BASE + "/get-started", { waitUntil: "load" });
    await page.focus("input[name=name]");
    await page.waitForTimeout(6000);
    for (const p of ["/pricing", "/privacy", "/cookies"])
      await page.goto(BASE + p, { waitUntil: "networkidle" });
    const cookies = await ctx.cookies();
    const ownCookies = cookies.filter((c) => c.domain.replace(/^\./, "") === own.hostname);
    const storage = await page.evaluate(() => ({
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
    }));
    const outside = [...hosts].filter((h) => h !== own.host).sort();
    const LISTED_HOSTS = [
      "challenges.cloudflare.com",
      "fonts.googleapis.com",
      "fonts.gstatic.com",
      // Cloudflare Web Analytics: the omnikom.io zone adds it (never in the local build); listed in the Cookie Notice
      "static.cloudflareinsights.com",
    ];
    // the router's scroll memory (tsr-scroll-restoration-v<n>) is listed in the notice as "scroll positions"
    const LISTED_SESSION = [
      /^omnikom-utm$/,
      /^omnikom-advisor-handoff$/,
      /^tsr-scroll-restoration-v\d+(_\d+)*$/,
    ];
    console.log(
      "SCAN " +
        JSON.stringify({
          outside,
          cookies: cookies.map((c) => c.domain + " " + c.name),
          storage,
        }),
    );
    check(
      "A7 the site sets no cookie of its own",
      ownCookies.length === 0,
      ownCookies.map((c) => c.name).join(","),
    );
    check("A7 nothing in localStorage", storage.local.length === 0, storage.local.join(","));
    check(
      "A7 session storage holds only the keys the Cookie Notice describes",
      storage.session.every((k) => LISTED_SESSION.some((re) => re.test(k))),
      storage.session.join(","),
    );
    check("A7 campaign tags are kept in session storage", storage.session.includes("omnikom-utm"));
    check(
      "A7 outside hosts are only the ones the Cookie Notice lists",
      outside.every((h) => LISTED_HOSTS.includes(h)),
      outside.join(","),
    );
    const cookiePage = await page.locator("main, body").first().innerText();
    check(
      "A7 /cookies renders the notice",
      /Cookie Notice/.test(cookiePage) &&
        /Google Fonts/.test(cookiePage) &&
        /Cal\.com/.test(cookiePage) &&
        /__cf_bm/.test(cookiePage),
    );
    await ctx.close();
  }

  // A10. The booking pop-up (Round 2 A): details first, the row saved at step 1 before any calendar loads, the
  // answers at step 2 on the same row, the calendar last with the lead id; on a phone it fills the screen.
  {
    mock.mode = "ok";
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const calRequests = [];
    page.on("request", (req) => {
      if (/(^|\.)cal\.com$/.test(new URL(req.url()).hostname)) calRequests.push(req.url());
    });
    await stubCal(page);
    const calLinks = {};
    for (const p of ["/", "/get-started", "/pricing", "/about"]) {
      await page.goto(BASE + p, { waitUntil: "load" });
      calLinks[p] = await page.locator('a[href*="cal.com"]').count();
    }
    check(
      "A10 no page links to Cal.com (only the pop-up's step 3 shows the calendar)",
      Object.values(calLinks).every((n) => n === 0),
      JSON.stringify(calLinks),
    );
    await page.goto(BASE + "/get-started", { waitUntil: "load" });
    check(
      "A10 the Build My Team form has no book button",
      (await page.locator(".get-started-form-panel [data-book]").count()) === 0,
    );
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const before = mock.hits.length;
    await page.locator(".site-header .header-book").click();
    const dlg = page.getByRole("dialog");
    const step1 = await shownWithin(dlg.getByText("Step 1 of 3"), 10000);
    check("A10 the header button opens the pop-up at step 1", step1);
    if (step1) {
      await dlg.locator("input[name=name]").fill(TEST.name);
      await dlg.locator("input[name=email]").fill(TEST.email);
      await dlg.locator("input[name=phone]").fill(TEST.phone);
      await dlg.getByRole("checkbox", { name: /Omnikom may contact me/ }).click();
      await dlg.getByRole("button", { name: /^Next/ }).click();
      const step2 = await shownWithin(dlg.getByText("Step 2 of 3"), 30000);
      const first = mock.hits[before];
      check(
        "A10 step 1 saves the row (source booking-wizard, name, email, phone, consent) before any calendar loads",
        step2 &&
          mock.hits.length === before + 1 &&
          first?.source === "booking-wizard" &&
          first?.name === TEST.name &&
          first?.email === TEST.email &&
          first?.phone === TEST.phone &&
          first?.contact_consent === "yes" &&
          !first?.company &&
          calRequests.length === 0,
        JSON.stringify({
          step2,
          hits: mock.hits.length - before,
          source: first?.source,
          cal: calRequests.length,
          shown: step2 ? undefined : (await dlg.innerText().catch(() => "")).slice(0, 240),
        }),
      );
      if (step2) {
        await dlg.locator("select[name=businessType]").selectOption("investor");
        await dlg.getByRole("checkbox", { name: "Cold Calling" }).click();
        await dlg.locator("input[name=markets]").fill(TEST.markets);
        await dlg.locator("textarea[name=goal]").fill("TEST goal, please ignore");
        await dlg.getByRole("button", { name: /Next: pick a time/ }).click();
        const step3 = await shownWithin(dlg.getByText("Step 3 of 3"), 30000);
        const upd = mock.hits[before + 1];
        check(
          "A10 step 2 fills the same row by lead id (answers only, behind the shared secret)",
          step3 &&
            upd?.action === "update" &&
            upd?.id === "L-20261126-120000-0a1b2c3d4e5f" &&
            upd?.secret === SHARED &&
            upd?.business_type === "Investor or Acquisition Company" &&
            upd?.services === "Cold Calling" &&
            upd?.markets === TEST.markets &&
            upd?.goal === "TEST goal, please ignore" &&
            !upd?.name,
          JSON.stringify(
            upd ? { ...upd, secret: upd.secret === SHARED ? "(shared)" : "(other)" } : null,
          ),
        );
        const inline = step3 ? await calInline(page) : null;
        check(
          "A10 step 3 loads the calendar inline, prefilled, carrying the lead id",
          !!inline &&
            inline.calLink === "dave-hany-palhwl/15min" &&
            inline.config["metadata[leadId]"] === "L-20261126-120000-0a1b2c3d4e5f" &&
            inline.config.name === TEST.name &&
            inline.config["What-best-describes-your-real-estate-business"] === "Investor" &&
            inline.config["Which-markets-or-states-do-you-operate-in"] === TEST.markets &&
            calRequests.length >= 1,
          inline ? JSON.stringify(inline.config) : "no calendar",
        );
        await page.evaluate(() => {
          for (const x of window.Cal?.q ?? [])
            if (x[0] === "on" && x[1].action === "bookingSuccessfulV2")
              x[1].callback({ detail: { data: { startTime: "2026-12-01T17:00:00.000Z" } } });
        });
        const done = await shownWithin(dlg.getByText(/Your call is booked for/), 5000);
        check(
          "A10 after the booking, the done screen shows the time",
          done && /December 1/.test(await dlg.innerText()),
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    // M388 P2a part 2: the home hero has no Book button any more; the Book button is the final call to action.
    await page.getByRole("link", { name: "Book a Growth & Strategy Call" }).click();
    const phoneOpen = await shownWithin(dlg.getByText("Step 1 of 3"), 10000);
    // measure after the pop-up's own open animation (it grows from 95%)
    if (phoneOpen)
      await dlg.evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)),
      );
    const box = phoneOpen ? await dlg.boundingBox() : null;
    const btn = phoneOpen ? await dlg.getByRole("button", { name: /^Next/ }).boundingBox() : null;
    check(
      "A10 on a phone the pop-up is a full-screen sheet with a full-width button",
      !!box &&
        box.x <= 0.5 &&
        box.y <= 0.5 &&
        box.width >= 389 &&
        box.height >= 843 &&
        !!btn &&
        btn.width >= box.width - 40,
      JSON.stringify({ box, btn }),
    );
    await ctx.close();
  }

  // A11. Inner-page hero (Round 2 C, About sample) and the footer (Round 2 D), measured in the browser
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const homeH = (await page.locator(".home-hero").first().boundingBox())?.height ?? 0;
    await page.goto(BASE + "/about", { waitUntil: "networkidle" });
    const mid = await page.evaluate(() => document.documentElement.clientWidth / 2);
    const hero = page.locator(".page-hero");
    const hb = (await hero.count()) ? await hero.boundingBox() : null;
    const h1 = hb ? await hero.locator("h1").boundingBox() : null;
    const info = hb
      ? await hero.evaluate((el) => ({
          ps: el.querySelectorAll(".page-hero-inner > p").length,
          books: el.querySelectorAll("[data-book=wizard]").length,
          links: el.querySelectorAll("a").length,
          align: getComputedStyle(el.querySelector("h1")).textAlign,
        }))
      : null;
    check(
      "A11 About: one centered hero (headline, one line, no button), shorter than the home hero",
      !!hb &&
        !!h1 &&
        Math.abs(h1.x + h1.width / 2 - mid) < 4 &&
        info.ps === 1 &&
        info.books === 0 &&
        info.links === 0 &&
        info.align === "center" &&
        hb.height < homeH,
      JSON.stringify({ heroH: hb?.height, homeH, ...info }),
    );
    const bodyAlign = await page
      .locator(".about-intro p")
      .first()
      .evaluate((el) => getComputedStyle(el).textAlign, null, { timeout: 3000 })
      .catch(() => null);
    check(
      "A11 About: the body text stays left-aligned",
      bodyAlign === "left" || bodyAlign === "start",
      String(bodyAlign),
    );
    const box = async (sel) =>
      (await page.locator(sel).count()) ? page.locator(sel).first().boundingBox() : null;
    const [ex, br, st, lg] = [
      await box(".footer-col-explore"),
      await box(".site-footer .footer-brand-block"),
      await box(".footer-col-start"),
      await box(".footer-legal"),
    ];
    check(
      "A11 footer on desktop: links left, logo and line in the middle, links right, legal links one centered row",
      !!ex &&
        !!br &&
        !!st &&
        !!lg &&
        ex.x + ex.width <= br.x &&
        br.x + br.width <= st.x &&
        Math.abs(br.x + br.width / 2 - mid) < 4 &&
        Math.abs(lg.x + lg.width / 2 - mid) < 4 &&
        lg.height < 40,
      JSON.stringify({ ex, br, st, lg }),
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + "/about", { waitUntil: "networkidle" });
    const pmid = await page.evaluate(() => document.documentElement.clientWidth / 2);
    const centers = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          ".site-footer .footer-main a, .site-footer .footer-main p, .site-footer .footer-bottom > *",
        ),
      ]
        .filter((e) => e.getClientRects().length)
        .map((e) => {
          const r = e.getBoundingClientRect();
          return Math.round(r.x + r.width / 2);
        }),
    );
    check(
      "A11 footer on a phone: everything centered",
      centers.length > 8 && centers.every((c) => Math.abs(c - pmid) <= 3),
      JSON.stringify({ pmid, centers }),
    );
    await ctx.close();
  }

  // A12 (head 17:03). The inner hero headline has the home headline's weight and font, sized between the home
  // hero and the section headlines; the footer links, the line under the logo and the legal links are 14 px or more.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const font = (loc) =>
      loc.evaluate((el) => {
        const s = getComputedStyle(el);
        return { w: s.fontWeight, f: s.fontFamily, px: parseFloat(s.fontSize) };
      });
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    const home = await font(page.locator(".home-hero h1").first());
    await page.goto(BASE + "/about", { waitUntil: "networkidle" });
    const hero = (await page.locator(".page-hero h1").count())
      ? await font(page.locator(".page-hero h1").first())
      : null;
    const sect = await font(page.locator(".about-story-section h2").first());
    check(
      "A12 About hero headline: the home headline's weight and font, sized between the home hero and the section headlines",
      !!hero &&
        hero.w === home.w &&
        hero.f === home.f &&
        hero.px > Math.min(home.px, sect.px) &&
        hero.px < Math.max(home.px, sect.px),
      JSON.stringify({
        hw: home.w,
        hf: home.f,
        hpx: home.px,
        sw: sect.w,
        spx: sect.px,
        ew: hero?.w,
        ef: hero?.f,
        epx: hero?.px,
      }),
    );
    const small = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          ".site-footer .footer-main a:not(.footer-wordmark), .site-footer .footer-main p:not(.footer-label), .footer-legal a",
        ),
      ]
        .filter((e) => e.getClientRects().length)
        .map((e) => [e.textContent.trim().slice(0, 24), parseFloat(getComputedStyle(e).fontSize)])
        .filter(([, px]) => px < 14),
    );
    check(
      "A12 footer links, the line under the logo and the legal links are 14 px or more",
      small.length === 0,
      JSON.stringify(small),
    );
    await ctx.close();
  }

  // A13 (head 17:12). The shared hero on every inner page, the founder page's hero and its footer link.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const want = {
      // md 913-1080 gives /about, /pricing and /how-it-works a hero with no button (P2b part 1)
      "/about": 0,
      // md 1257-1259 gives /faq a hero with no button (P2b part 2); its Book call sits in the closing panel
      "/faq": 0,
      "/pricing": 0,
      // md 209-281 gives the /solutions hero no button: its Book call sits in the closing panel (P2a part 2)
      "/solutions": 0,
      "/how-it-works": 0,
      "/get-started": 0,
      "/founder": 1,
    };
    // The founder page has its own hero (portrait, name, line); the others share PageHero.
    const seen = {};
    for (const [p, books] of Object.entries(want)) {
      // "load": on /get-started the Turnstile widget starts in view and keeps the network busy
      const res = await page.goto(BASE + p, { waitUntil: "load" });
      const r = await page.evaluate(() => ({
        h1: document.querySelectorAll("h1").length,
        inHero: document.querySelectorAll(".page-hero h1, .founder-hero h1").length,
        books: document.querySelectorAll(
          ".page-hero [data-book=wizard], .founder-hero [data-book=wizard]",
        ).length,
        robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
      }));
      seen[p] = { s: res?.status(), ...r };
      check(
        "A13 " +
          p +
          ": one h1, in the shared hero, " +
          books +
          " booking button" +
          (books ? "" : "s in the hero"),
        res?.status() === 200 && r.h1 === 1 && r.inHero === 1 && r.books === books,
        JSON.stringify(seen[p]),
      );
    }
    check(
      "A13 no page is robots noindex (the founder page is live and indexable)",
      Object.values(seen).every((v) => !v.robots.includes("noindex")),
      JSON.stringify(Object.fromEntries(Object.entries(seen).map(([p, v]) => [p, v.robots]))),
    );
    const sm = await (await page.request.get(BASE + "/sitemap.xml")).text();
    const llms = await (await page.request.get(BASE + "/llms.txt")).text();
    const navFounder = await page.locator("header a[href='/founder']").count();
    check(
      "A13 /founder is in the sitemap and llms.txt, not in the header nav",
      sm.includes("<loc>https://omnikom.io/founder</loc>") &&
        llms.startsWith("# Omnikom") &&
        llms.includes("](https://omnikom.io/founder)") &&
        navFounder === 0,
      JSON.stringify({
        sitemap: sm.includes("/founder"),
        llms: llms.includes("/founder"),
        navFounder,
      }),
    );
    const start = await page.evaluate(() =>
      [...document.querySelectorAll(".footer-col-start a")].map((a) => [
        a.textContent.trim(),
        a.getAttribute("href"),
      ]),
    );
    check(
      "A13 footer: 'Meet our founder' links to /founder, under Get Started",
      start[0]?.[0] === "Get Started" &&
        start[1]?.[0] === "Meet our founder" &&
        start[1]?.[1] === "/founder",
      JSON.stringify(start),
    );
    await ctx.close();
  }

  // A22 (job OMNIKOM-IO-PHRASES slice M). The header: Solutions and Who We Help drop menus, How It Works,
  // Pricing, About, the booking text link and Build My Team on one line from 960 px up; at 901-959 How It Works sits last
  // in Solutions; menus work by keyboard (Enter or Space opens, Escape closes and gives focus back); the phone menu's
  // groups open and close by Enter; every header link answers 200.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const rowOf = () =>
      page.evaluate(() => {
        const shown = (e) =>
          e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
        const nav = document.querySelector(".site-header .desktop-nav");
        const items = [
          document.querySelector(".site-header .site-wordmark"),
          ...[...nav.children].map((c) => (c.matches(".nav-menu") ? c.querySelector("button") : c)),
          ...document.querySelectorAll(".site-header-inner > .header-actions a"),
        ].filter(shown);
        const box = document.querySelector(".site-header-inner").getBoundingClientRect();
        return {
          sw: document.documentElement.scrollWidth - window.innerWidth,
          box: [Math.round(box.left), Math.round(box.right)],
          items: items.map((e) => {
            const r = e.getBoundingClientRect();
            return [
              e.textContent.trim().slice(0, 32),
              Math.round(r.left),
              Math.round(r.right),
              Math.round(r.top + r.height / 2),
              Math.round(r.height),
            ];
          }),
        };
      });
    const want = [
      "Omnikom",
      "Solutions",
      "Who We Help",
      "How It Works",
      "Pricing",
      "About",
      "Book a Growth & Strategy Call",
      "Build My Team",
    ];
    for (const w of [1440, 1280, 1024, 960, 920]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(BASE + "/", { waitUntil: "load" });
      const r = await rowOf();
      const labels = r.items.map((i) => (i[0] === "" ? "Omnikom" : i[0]));
      const exp = w < 960 ? want.filter((l) => l !== "How It Works") : want;
      const mids = r.items.map((i) => i[3]);
      const oneLine =
        Math.max(...mids) - Math.min(...mids) <= 3 && r.items.every((i) => i[4] <= 48);
      const noOverlap = r.items.every((i, k) => k === 0 || r.items[k - 1][2] <= i[1]);
      check(
        "A22 header at " +
          w +
          ": " +
          exp.length +
          " items in order, on one line, none overlapping, no sideways scroll",
        JSON.stringify(labels) === JSON.stringify(exp) &&
          oneLine &&
          noOverlap &&
          r.sw <= 0 &&
          r.items.at(-1)[2] <= r.box[1],
        JSON.stringify(r),
      );
      if (w === 1440 || w === 1024) {
        // the booking text link is a 44 px target and the header keeps its 77 px height
        const hb = await page.evaluate(() => [
          document
            .querySelector(".site-header .header-actions .header-book")
            .getBoundingClientRect().height,
          document.querySelector(".site-header").getBoundingClientRect().height,
        ]);
        check(
          "A22 header at " +
            w +
            ": the booking link is at least 44 px high, the header stays 77 px",
          hb[0] >= 44 && Math.abs(hb[1] - 77) <= 1,
          JSON.stringify(hb),
        );
      }
    }
    // 920: How It Works is the last item of the Solutions menu
    const sol = page.locator(".site-header .desktop-nav .nav-menu").first();
    await sol.locator("button").click();
    await page.waitForTimeout(250);
    const fold = await sol
      .locator(".nav-menu-link")
      .evaluateAll((as) =>
        as
          .filter((a) => a.getClientRects().length > 0)
          .map((a) => [a.textContent.trim(), a.getAttribute("href")]),
      );
    check(
      "A22 header at 920: How It Works is the last item of the open Solutions menu",
      fold.length === 7 && fold[6][0] === "How It Works" && fold[6][1] === "/how-it-works",
      JSON.stringify(fold),
    );
    // keyboard at 1440
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE + "/", { waitUntil: "load" });
    const order = [];
    for (let i = 0; i < 14 && !order.includes("Build My Team"); i++) {
      await page.keyboard.press("Tab");
      order.push(
        await page.evaluate(() => {
          const a = document.activeElement;
          return a.closest(".site-header")
            ? a.textContent.trim() || a.getAttribute("aria-label")
            : "-";
        }),
      );
    }
    const seq = order.filter((t) => t !== "-");
    check(
      "A22 Tab reaches the logo, each top item, the booking link and Build My Team in order, menus closed",
      JSON.stringify(seq) === JSON.stringify(["Omnikom home", ...want.slice(1)]),
      JSON.stringify(order),
    );
    const btn = page.locator(".site-header .desktop-nav .nav-menu button").first();
    const state = () =>
      page.evaluate(() => {
        const m = document.querySelector(".site-header .desktop-nav .nav-menu");
        return {
          expanded: m.querySelector("button").getAttribute("aria-expanded"),
          shown: getComputedStyle(m.querySelector(".nav-menu-panel")).visibility,
          focus: document.activeElement.textContent.trim(),
        };
      });
    await btn.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(250);
    const opened = await state();
    await page.keyboard.press("Tab");
    const firstLink = await state();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    const closed = await state();
    await page.keyboard.press(" ");
    await page.waitForTimeout(250);
    const spaced = await state();
    await page.keyboard.press("Escape");
    check(
      "A22 Enter opens Solutions, Tab reaches its first link, Escape closes it and focus returns to its button, Space opens it",
      opened.expanded === "true" &&
        opened.shown === "visible" &&
        firstLink.focus === "Overview" &&
        closed.expanded === "false" &&
        closed.shown === "hidden" &&
        closed.focus === "Solutions" &&
        spaced.expanded === "true" &&
        spaced.shown === "visible",
      JSON.stringify({ opened, firstLink, closed, spaced }),
    );
    // Escape closes a menu the pointer opened, and it stays closed while the pointer rests on it
    const panelShown = () =>
      page.evaluate(
        () => getComputedStyle(document.querySelector(".desktop-nav .nav-menu-panel")).visibility,
      );
    const solBtn = page.locator(".desktop-nav .nav-menu button").first();
    await page.mouse.move(700, 600);
    await solBtn.hover();
    await page.waitForTimeout(400);
    const hovered = await panelShown();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    const afterEsc = await panelShown();
    await page.waitForTimeout(600);
    const stillShut = await panelShown();
    await page.mouse.move(700, 600);
    await page.waitForTimeout(300);
    await solBtn.hover();
    await page.waitForTimeout(400);
    const reopened = await panelShown();
    check(
      "A22 a menu opened by hover closes on Escape and stays closed while the pointer rests; it opens again after the pointer leaves and returns",
      hovered === "visible" &&
        afterEsc === "hidden" &&
        stillShut === "hidden" &&
        reopened === "visible",
      JSON.stringify({ hovered, afterEsc, stillShut, reopened }),
    );
    // every header link (desktop and phone menu) answers 200
    const hrefs = await page.evaluate(() => [
      ...new Set(
        [...document.querySelectorAll(".site-header a[href]")].map((a) => a.getAttribute("href")),
      ),
    ]);
    const codes = {};
    for (const h of hrefs) codes[h] = (await page.request.get(BASE + h)).status();
    check(
      "A22 every header and phone-menu link answers 200 (" +
        hrefs.length +
        " links), none to /faq or /results",
      hrefs.length >= 14 &&
        Object.values(codes).every((c) => c === 200) &&
        !hrefs.some((h) => /^\/(faq|results)/.test(h)),
      JSON.stringify(codes),
    );
    await ctx.close();
    // phone: the menu and its two groups open and close by Enter
    const pctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const pp = await pctx.newPage();
    await pp.goto(BASE + "/", { waitUntil: "load" });
    await pp.locator(".mobile-nav > summary").focus();
    await pp.keyboard.press("Enter");
    const groups = pp.locator(".mobile-nav-group > summary");
    const seen = { menu: await pp.locator(".mobile-nav").evaluate((d) => d.open), groups: [] };
    for (let i = 0; i < (await groups.count()); i++) {
      await groups.nth(i).focus();
      await pp.keyboard.press("Enter");
      const open = await groups.nth(i).evaluate((s) => s.parentElement.open);
      await pp.keyboard.press("Enter");
      const shut = await groups.nth(i).evaluate((s) => !s.parentElement.open);
      seen.groups.push([(await groups.nth(i).textContent()).trim(), open, shut]);
    }
    check(
      "A22 phone menu opens by Enter; its Solutions and Who We Help groups open and close by Enter",
      seen.menu &&
        JSON.stringify(seen.groups.map((g) => g[0])) ===
          JSON.stringify(["Solutions", "Who We Help"]) &&
        seen.groups.every((g) => g[1] && g[2]),
      JSON.stringify(seen),
    );
    // Escape closes the open phone menu (and an open group) and puts focus back on the Menu button
    await pp.locator(".mobile-nav-group > summary").first().focus();
    await pp.keyboard.press("Enter");
    const menuState = () =>
      pp.evaluate(() => ({
        menu: document.querySelector(".mobile-nav").open,
        groups: [...document.querySelectorAll(".mobile-nav-group")].map((d) => d.open),
        focus: document.activeElement.getAttribute("aria-label"),
      }));
    const preEsc = await menuState();
    await pp.keyboard.press("Escape");
    await pp.waitForTimeout(250);
    const postEsc = await menuState();
    check(
      "A22 phone menu: Escape closes the open menu and its open group, focus back on the Menu button",
      preEsc.menu &&
        preEsc.groups[0] &&
        !postEsc.menu &&
        postEsc.groups.every((g) => !g) &&
        postEsc.focus === "Open navigation menu",
      JSON.stringify({ preEsc, postEsc }),
    );
    await pctx.close();
    // phone tap targets: 44 by 44 px for every link, button and summary in the header and the open menu
    const taps = await measureTapTargets(browser, BASE);
    check(
      "A23 phone header and open menu: every link, button and summary is at least 44 by 44 px at 390 (" +
        taps.count +
        " checked)",
      taps.count >= 17 && taps.small.length === 0,
      JSON.stringify(taps.small),
    );
  }

  // A14 (head 17:52). Every service picked in the pop-up reaches the calendar's prefill. The embed turns a list into
  // repeated query params and Cal.com reads repeated params as the multi-select's choices (embed.js, read 2026-11-26).
  {
    mock.mode = "ok";
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await stubCal(page);
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".site-header .header-book").click();
    const dlg = page.getByRole("dialog");
    let inline = null;
    if (await shownWithin(dlg.getByText("Step 1 of 3"), 10000)) {
      await dlg.locator("input[name=name]").fill(TEST.name);
      await dlg.locator("input[name=email]").fill(TEST.email);
      await dlg.locator("input[name=phone]").fill(TEST.phone);
      await dlg.getByRole("checkbox", { name: /Omnikom may contact me/ }).click();
      await dlg.getByRole("button", { name: /^Next/ }).click();
      if (await shownWithin(dlg.getByText("Step 2 of 3"), 30000)) {
        await dlg.locator("select[name=businessType]").selectOption("investor");
        await dlg.getByRole("checkbox", { name: "Cold Calling" }).click();
        await dlg.getByRole("checkbox", { name: "Marketing" }).click();
        await dlg.locator("input[name=markets]").fill(TEST.markets);
        await dlg.locator("textarea[name=goal]").fill("TEST goal, please ignore");
        await dlg.getByRole("button", { name: /Next: pick a time/ }).click();
        if (await shownWithin(dlg.getByText("Step 3 of 3"), 30000)) inline = await calInline(page);
      }
    }
    const got = inline?.config?.["Which-services-are-you-interested-in"];
    check(
      "A14 two services picked in the pop-up both reach the calendar's prefill",
      JSON.stringify(got) === JSON.stringify(["Cold Calling", "Marketing"]),
      JSON.stringify(got ?? null),
    );
    await ctx.close();
  }

  // A15 (head 17:52, 20:55; rewritten for the built founder page 2026-11-28). /founder fits desktop and phone: no sideways
  // scroll, the footer ends at the page bottom, the portrait is the real picture at its real shape (modern format, at most
  // 430 px, no layout shift), the name is in the first screen; on the phone the headers are centred, the buttons full width.
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(BASE + "/founder", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => {
      const footer = document.querySelector("footer.site-footer").getBoundingClientRect();
      const img = document.querySelector(".founder-portrait img");
      const r = img.getBoundingClientRect();
      const h1 = document.querySelector(".founder-hero h1").getBoundingClientRect();
      const acts = [...document.querySelectorAll(".founder-hero .founder-actions a")].map((a) =>
        Math.round(a.getBoundingClientRect().width),
      );
      const box = document.querySelector(".founder-hero .site-container").getBoundingClientRect();
      return {
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        footerBottom: Math.round(footer.bottom + window.scrollY),
        page: document.documentElement.scrollHeight,
        screen: window.innerHeight,
        imgW: Math.round(r.width),
        ratio: Math.round((r.height / r.width) * 1000) / 1000,
        loaded: img.complete && img.naturalWidth > 0,
        src: img.currentSrc.replace(/^.*\//, ""),
        attrs: img.getAttribute("width") + "x" + img.getAttribute("height"),
        h1Top: Math.round(h1.top),
        h1Align: getComputedStyle(document.querySelector(".founder-hero h1")).textAlign,
        acts,
        boxW: Math.round(box.width),
        cls: Math.round(window.__cls * 10000) / 10000,
      };
    });
    check(
      `A15 /founder at ${w}x${h}: no sideways scroll; the footer bottom is the page bottom`,
      m.overflowX <= 0 && Math.abs(m.footerBottom - Math.max(m.page, m.screen)) <= 1,
      JSON.stringify(m),
    );
    check(
      `A15 /founder at ${w}x${h}: the portrait loads as AVIF at 2:3, at most 430 px wide, with its width and height set`,
      m.loaded &&
        m.src.endsWith(".avif") &&
        m.imgW <= 430 &&
        Math.abs(m.ratio - 1.498) < 0.02 &&
        m.attrs === "430x644",
      JSON.stringify(m),
    );
    check(
      `A15 /founder at ${w}x${h}: the name is in the first screen and the page does not shift (CLS under 0.02)`,
      m.h1Top > 0 && m.h1Top < h && m.cls < 0.02,
      JSON.stringify(m),
    );
    if (w === 390)
      check(
        "A15 /founder on the phone: the name is centred and the hero buttons are full width",
        m.h1Align === "center" &&
          m.acts.length === 2 &&
          m.acts.every((a) => Math.abs(a - m.boxW) <= 2),
        JSON.stringify(m),
      );
    await ctx.close();
  }

  // A21 (J4, owner site rules 2026-11-28: "phone: centre headers, body left, buttons full width"). On every route at 390x844:
  // every hero h1 and section h2 (outside cards: article, aside), its eyebrow and its sub-line are centred, text and box;
  // every content button in main (outside the header, the footer, forms, dialogs and the Advisor card) spans its text
  // column (the content box of its container or card) to within 2 px on each side.
  {
    const ROUTES = [
      "/",
      "/about",
      "/how-it-works",
      "/solutions",
      "/pricing",
      "/faq",
      "/founder",
      "/get-started",
      "/privacy",
      "/terms",
      "/cookies",
    ];
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    for (const route of ROUTES) {
      await page.goto(BASE + route, { waitUntil: "load" });
      await page.waitForTimeout(600);
      const m = await page.evaluate(() => {
        const cs = (el) => getComputedStyle(el);
        const vis = (el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && cs(el).visibility !== "hidden";
        };
        const outside = (el) =>
          !el.closest(
            "header, nav, footer, form, [role=dialog], .assistant-wrap, [aria-label='Omnikom Advisor']",
          );
        const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
        const filled = (s) =>
          (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent") ||
          (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none");
        // the text column: content box of the nearest site container or filled panel (a card)
        const column = (el) => {
          for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const s = cs(p);
            if (p.classList.contains("site-container") || filled(s)) {
              const r = p.getBoundingClientRect();
              return {
                x0: Math.round(r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft)),
                x1: Math.round(
                  r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight),
                ),
                by: String(p.className).split(" ")[0],
              };
            }
          }
          return null;
        };
        const heads = [];
        for (const h of document.querySelectorAll("main h1, main h2")) {
          // a heading inside an article/aside stays left only when that block is a card (a filled surface) or a
          // list item, step or legal clause; a plain row or aside on the page background is a section (J4 look round 1)
          const box = h.closest("article, aside");
          if (!vis(h) || !outside(h)) continue;
          // the get-started form card is a bordered surface: its header stays left (checked below as cardHeads)
          if (h.closest(".get-started-form-panel")) continue;
          if (
            box &&
            (filled(cs(box)) ||
              box.matches(".legal-block, .how-step, .process-step, .service-card, .pricing-card"))
          )
            continue;
          const parts = [["heading", h]];
          const prev = h.previousElementSibling;
          if (prev && prev.classList.contains("eyebrow") && vis(prev))
            parts.push(["eyebrow", prev]);
          const next = h.nextElementSibling;
          if (
            next &&
            next.tagName === "P" &&
            vis(next) &&
            (/lead|line|subtitle/.test(next.className) ||
              h.parentElement.matches(".section-heading, .legal-cta, .aside-assistant-heading"))
          )
            parts.push(["sub-line", next]);
          for (const [role, el] of parts) {
            const r = el.getBoundingClientRect();
            const col = column(el);
            const align = cs(el).textAlign;
            const off = col ? Math.round((r.left - col.x0 - (col.x1 - r.right)) / 2) : null;
            heads.push({
              role,
              text: txt(el),
              align,
              off,
              ok:
                (align === "center" || align === "-webkit-center") &&
                off !== null &&
                Math.abs(off) <= 2,
            });
          }
        }
        // the closing panel (the last section of the page): its lead line and its text links are centred too
        const sections = [...document.querySelectorAll("main > section")];
        const closing = sections[sections.length - 1];
        for (const el of closing ? closing.querySelectorAll("p[class*='lead'], a") : []) {
          if (
            !vis(el) ||
            !outside(el) ||
            el.closest("article, aside") ||
            el.parentElement.closest("p, li")
          )
            continue;
          if (el.tagName === "A" && filled(cs(el))) continue;
          const r = el.getBoundingClientRect();
          const col = column(el);
          const align = cs(el).textAlign;
          const off = col ? Math.round((r.left - col.x0 - (col.x1 - r.right)) / 2) : null;
          const centredBox = off !== null && Math.abs(off) <= 2;
          heads.push({
            role: el.tagName === "A" ? "closing link" : "closing lead",
            text: txt(el),
            align,
            off,
            ok:
              el.tagName === "A"
                ? centredBox
                : (align === "center" || align === "-webkit-center") && centredBox,
          });
        }
        // headers on a bordered card surface stay left (owner: "cards ... stay left"): the get-started form card
        const cardHeads = [];
        for (const el of document.querySelectorAll(
          "main .get-started-form-panel :is(.eyebrow, h1, h2, h3)",
        )) {
          if (!vis(el)) continue;
          const align = cs(el).textAlign;
          cardHeads.push({
            text: txt(el),
            align,
            ok: align === "start" || align === "left",
          });
        }
        const ctas = [];
        for (const el of document.querySelectorAll("main a, main button")) {
          if (!vis(el) || !outside(el)) continue;
          const s = cs(el);
          const r = el.getBoundingClientRect();
          if (!filled(s) || parseFloat(s.borderTopLeftRadius) <= 0 || r.height < 32 || r.width < 64)
            continue;
          const col = column(el);
          const x0 = Math.round(r.left),
            x1 = Math.round(r.right);
          ctas.push({
            text: txt(el),
            x0,
            x1,
            col,
            ok: !!col && Math.abs(x0 - col.x0) <= 2 && Math.abs(x1 - col.x1) <= 2,
          });
        }
        return { heads, ctas, cardHeads };
      });
      const badH = m.heads.filter((x) => !x.ok);
      const badC = m.ctas.filter((x) => !x.ok);
      check(
        "A21 " +
          route +
          " at 390: hero and section headers, their eyebrows and sub-lines are centred",
        m.heads.length > 0 && badH.length === 0,
        JSON.stringify(badH.length ? badH : { headers: m.heads.length }),
      );
      if (route === "/get-started") {
        const badK = m.cardHeads.filter((x) => !x.ok);
        check(
          "A21 /get-started at 390: the form card's header stays left (a card, not a section; the md has no eyebrow, P2b)",
          m.cardHeads.length >= 1 && badK.length === 0,
          JSON.stringify(badK.length ? badK : { cardHeads: m.cardHeads.length }),
        );
        // the submit button spans the form's column, and "What Happens Next?" (a section header) is centred (P2b part 2)
        const sub = await page.evaluate(() => {
          const b = document.querySelector(".get-started-form-panel .form-submit");
          const f = b?.closest("form");
          const h = document.querySelector(".get-started-aside h3");
          if (!b || !f || !h) return null;
          const rb = b.getBoundingClientRect();
          const rf = f.getBoundingClientRect();
          return {
            x0: Math.round(rb.left),
            x1: Math.round(rb.right),
            f0: Math.round(rf.left),
            f1: Math.round(rf.right),
            h: getComputedStyle(h).textAlign,
          };
        });
        check(
          "A21 /get-started at 390: the submit button spans the form's column and the What Happens Next header is centred",
          !!sub &&
            Math.abs(sub.x0 - sub.f0) <= 2 &&
            Math.abs(sub.x1 - sub.f1) <= 2 &&
            sub.h === "center",
          JSON.stringify(sub),
        );
      }
      check(
        "A21 " + route + " at 390: every content button spans its text column (x0/x1 within 2 px)",
        badC.length === 0,
        JSON.stringify(
          m.ctas.map(
            (c) =>
              c.text +
              " " +
              c.x0 +
              "-" +
              c.x1 +
              " col " +
              (c.col ? c.col.x0 + "-" + c.col.x1 : "none"),
          ),
        ),
      );
    }
    await ctx.close();

    // A21 at 720 (J4 fix round, look rounds 4 and 4b): the phone rules end at 640 px. At 641-767 the site's own tablet
    // layout (narrow left-anchored boxes, two-column rows, auto-width buttons side by side) is as it was before J4, so
    // (a) text that is centred sits in a box centred on its column, (b) a header, its eyebrow and its sub-line share one
    // alignment, (c) no content button is stretched wider than its own text needs.
    {
      const ctx720 = await browser.newContext({ viewport: { width: 720, height: 1280 } });
      const page720 = await ctx720.newPage();
      for (const route of ROUTES) {
        await page720.goto(BASE + route, { waitUntil: "load" });
        await page720.waitForTimeout(600);
        const m = await page720.evaluate(() => {
          const cs = (el) => getComputedStyle(el);
          const vis = (el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && cs(el).visibility !== "hidden";
          };
          const outside = (el) =>
            !el.closest(
              "header, nav, footer, form, [role=dialog], .assistant-wrap, [aria-label='Omnikom Advisor']",
            );
          const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
          const filled = (s) =>
            (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent") ||
            (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none");
          const centred = (a) => a === "center" || a === "-webkit-center";
          const column = (el) => {
            for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
              const s = cs(p);
              if (p.classList.contains("site-container") || filled(s)) {
                const r = p.getBoundingClientRect();
                return {
                  x0: r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft),
                  x1: r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight),
                };
              }
            }
            return null;
          };
          const groups = [];
          for (const h of document.querySelectorAll("main h1, main h2")) {
            const box = h.closest("article, aside");
            if (!vis(h) || !outside(h) || h.closest(".get-started-form-panel")) continue;
            if (
              box &&
              (filled(cs(box)) ||
                box.matches(".legal-block, .how-step, .process-step, .service-card, .pricing-card"))
            )
              continue;
            const parts = [h];
            const prev = h.previousElementSibling;
            if (prev && prev.classList.contains("eyebrow") && vis(prev)) parts.push(prev);
            const next = h.nextElementSibling;
            if (
              next &&
              next.tagName === "P" &&
              vis(next) &&
              (/lead|line|subtitle/.test(next.className) ||
                h.parentElement.matches(".section-heading, .legal-cta, .aside-assistant-heading"))
            )
              parts.push(next);
            groups.push(
              parts.map((el) => {
                const r = el.getBoundingClientRect();
                const col = column(el);
                const align = cs(el).textAlign;
                return {
                  text: txt(el),
                  c: centred(align),
                  off: col ? Math.round((r.left - col.x0 - (col.x1 - r.right)) / 2) : 0,
                };
              }),
            );
          }
          const offBox = groups.flat().filter((x) => x.c && Math.abs(x.off) > 2);
          const mixed = groups.filter((g) => g.some((x) => x.c) && g.some((x) => !x.c));
          const stretched = [];
          for (const el of document.querySelectorAll("main a")) {
            if (!vis(el) || !outside(el)) continue;
            const s = cs(el);
            // the site's own tablet rules already fill the pricing cards and the home hero button (the same at 720 before J4)
            if (el.closest(".pricing-card") || el.matches(".hero-book")) continue;
            const w = el.getBoundingClientRect().width;
            if (!filled(s) || parseFloat(s.borderTopLeftRadius) <= 0 || w < 64) continue;
            const keep = el.style.width;
            el.style.width = "max-content";
            const natural = el.getBoundingClientRect().width;
            el.style.width = keep;
            if (w > natural + 2)
              stretched.push(txt(el) + " " + Math.round(w) + " vs " + Math.round(natural));
          }
          return {
            n: groups.length,
            offBox,
            mixed: mixed.map((g) => g.map((x) => x.text + (x.c ? " C" : " L"))),
            stretched,
          };
        });
        check(
          "A21 " +
            route +
            " at 720: centred text sits in a centred box, a header and its sub-line share one alignment",
          m.n > 0 && m.offBox.length === 0 && m.mixed.length === 0,
          JSON.stringify(
            m.offBox.length || m.mixed.length
              ? { offBox: m.offBox, mixed: m.mixed }
              : { headers: m.n },
          ),
        );
        check(
          "A21 " + route + " at 720: no content button is wider than its own text needs",
          m.stretched.length === 0,
          JSON.stringify(m.stretched),
        );
      }
      await ctx720.close();
    }
  }

  // A16 (head 18:46, F9). The home page does not load the Advisor's code with the page: its chunk is not preloaded and
  // starts only after the load event (when the browser is idle), and the card itself is in the page's HTML. With the
  // idle callback switched off the chunk waits, and a visitor who reaches for the card loads it and gets an answer.
  {
    const timing = (p) =>
      p.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0];
        const card = performance
          .getEntriesByType("resource")
          .find((r) => /\/assistant-card-[^/]*\.js$/.test(r.name));
        return {
          loadEnd: Math.round(nav.loadEventEnd),
          cardStart: card ? Math.round(card.startTime) : null,
        };
      });
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    // Sample only after the load event has finished (sampling before it read loadEnd 0 and decided nothing): go to
    // "load", give the idle-started chunk up to 10 s to arrive (a timeout is not an error here), settle, then read.
    const cardArrived = page
      .waitForResponse((r) => /\/assistant-card-[^/]*\.js$/.test(r.url()), { timeout: 10000 })
      .then(
        () => true,
        () => false,
      );
    await page.goto(BASE + "/", { waitUntil: "load" });
    await cardArrived;
    await page.waitForLoadState("networkidle");
    const m = await timing(page);
    const html = await (await page.request.get(BASE + "/")).text();
    // The page's own HTML is what the browser preloads from; a link Vite adds when the late import runs is the load itself.
    m.preload = (html.match(/<link[^>]*modulepreload[^>]*assistant-card[^>]*>/g) || []).length;
    check(
      "A16 home: the Advisor chunk is not preloaded and starts only after the load event; the card is in the HTML",
      m.preload === 0 &&
        m.loadEnd > 0 &&
        m.cardStart !== null &&
        m.cardStart >= m.loadEnd &&
        html.includes('aria-label="Message Omnikom'),
      JSON.stringify(m),
    );
    const quiet = await ctx.newPage();
    await quiet.addInitScript(() => {
      window.requestIdleCallback = () => 0;
    });
    await quiet.goto(BASE + "/", { waitUntil: "networkidle" });
    const idleOff = await timing(quiet);
    const input = quiet.getByLabel("Message Omnikom").first();
    const chunk = quiet
      .waitForResponse((r) => /\/assistant-card-[^/]*\.js$/.test(r.url()), { timeout: 10000 })
      .then(
        () => true,
        () => false,
      );
    await input.click();
    const loaded = await chunk;
    await quiet.waitForTimeout(800);
    await input.fill("How much does it cost?");
    await input.press("Enter");
    const answered = await quiet
      .locator("[aria-label='Omnikom Advisor']")
      .getByText(/\$1,299/)
      .first()
      .waitFor({ timeout: 30000 })
      .then(
        () => true,
        () => false,
      );
    check(
      "A16 with no idle time the chunk waits; a click on the card loads it and the Advisor answers",
      idleOff.cardStart === null && loaded && answered,
      JSON.stringify({ idleOffStart: idleOff.cardStart, loaded, answered }),
    );
    await ctx.close();
  }

  // A17 (F9). The Advisor's code now loads late, so waking up must not take the visitor's focus: someone already typing
  // in the booking pop-up keeps typing there when the card arrives.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await stubCal(page);
    await page.addInitScript(() => {
      window.__idleQueue = [];
      window.requestIdleCallback = (cb) => window.__idleQueue.push(cb);
      window.cancelIdleCallback = () => {};
    });
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    // Wait for the load event, and for the card to have asked for an idle turn, before the queue is flushed: flushing
    // earlier flushed an empty queue and the chunk never loaded (the same race A16 had; "networkidle" can come first).
    await page.waitForFunction(
      () => performance.getEntriesByType("navigation")[0]?.loadEventEnd > 0,
    );
    await page
      .waitForFunction(() => window.__idleQueue.length > 0, null, { timeout: 10000 })
      .catch(() => {});
    await page.locator(".site-header .header-book").click();
    const name = page.getByRole("dialog").locator("input[name=name]");
    await name.click();
    await page.keyboard.type("Ann");
    const chunk = page
      .waitForResponse((r) => /\/assistant-card-[^/]*\.js$/.test(r.url()), { timeout: 15000 })
      .then(
        () => true,
        () => false,
      );
    await page.evaluate(() =>
      window.__idleQueue
        .splice(0)
        .forEach((cb) => cb({ didTimeout: false, timeRemaining: () => 50 })),
    );
    const loaded = await chunk;
    await page.waitForTimeout(1500);
    await page.keyboard.type("a Test");
    const value = await name.inputValue();
    const active = await page.evaluate(
      () => document.activeElement?.getAttribute("name") ?? document.activeElement?.tagName,
    );
    check(
      "A17 the Advisor waking up late does not take focus from the booking pop-up",
      loaded && value === "Anna Test" && active === "name",
      JSON.stringify({ loaded, value, active }),
    );
    await ctx.close();
  }

  // A19 (head, F9 live defect 2026-11-26). What a visitor does in the home hero Advisor before its code arrives is
  // kept and acted on when the code wakes: typed text stays, Enter sends, a suggested-question click answers. Until
  // then the card says it is getting ready and stays typeable. Then the same on a slow phone (CPU x4, slow network),
  // acting from the first paint.
  {
    const res = await (await browser.newContext()).request.get(BASE + "/");
    const html = await res.text();
    const cspHeader = res.headers()["content-security-policy"] ?? null;
    const csp = [];
    const at = html.indexOf("__omkEarly");
    check(
      "A19 home HTML catches early input from its head, before the page body",
      at > -1 && at < html.indexOf("<body"),
      JSON.stringify({ at, body: html.indexOf("<body") }),
    );
    const QUESTION = "How much does it cost?";
    const answered = (page, timeout) =>
      page
        .locator("[aria-label='Omnikom Advisor']")
        .getByText(/\$1,299/)
        .first()
        .waitFor({ timeout })
        .then(
          () => true,
          () => false,
        );
    const mode = (page) =>
      page.evaluate(
        () =>
          document.querySelector(".assistant-wrap .assistant-mode")?.getAttribute("data-mode") ??
          null,
      );
    const woke = (page, timeout) =>
      page
        .waitForFunction(
          () => {
            const t = document
              .querySelector(".assistant-wrap .assistant-mode")
              ?.getAttribute("data-mode");
            return t && t !== "loading";
          },
          null,
          { timeout },
        )
        .then(
          () => true,
          () => false,
        );
    const acts = [
      [
        "typed text stays",
        async (page, input) => {
          await input.click();
          await page.keyboard.type(QUESTION);
        },
      ],
      [
        "Enter sends",
        async (page, input) => {
          await input.click();
          await page.keyboard.type(QUESTION);
          await page.keyboard.press("Enter");
        },
      ],
      [
        "a chip click answers",
        async (page) => {
          await page
            .locator(".assistant-wrap")
            .getByRole("button", { name: "Explore pricing" })
            .click();
        },
      ],
    ];
    // Typed text counts only once the card's code has really arrived and run (the old build never says "Getting ready").
    const codeRan = (page, timeout) =>
      page
        .waitForFunction(
          () =>
            performance
              .getEntriesByType("resource")
              .some((r) => /\/assistant-card-[^/]*\.js$/.test(r.name)),
          null,
          { timeout },
        )
        .then(
          () => page.waitForTimeout(2500).then(() => true),
          () => false,
        );
    const landed = async (label, page, input, timeout) =>
      label === "typed text stays"
        ? (await woke(page, timeout)) &&
          (await codeRan(page, timeout)) &&
          (await input.inputValue()) === QUESTION
        : await answered(page, timeout);
    for (const [label, act] of acts) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      page.on("console", (m) => {
        if (/content security policy|csp violation/i.test(m.text()))
          csp.push(m.text().slice(0, 160));
      });
      await page.addInitScript(() =>
        document.addEventListener("securitypolicyviolation", (e) =>
          console.error("CSP violation " + e.violatedDirective),
        ),
      );
      let release;
      const held = new Promise((r) => (release = r));
      // The card's code is held back until the visitor has acted, so the action surely happens before it.
      await page.route(/\/assistant-card-[^/]*\.js$/, async (route) => {
        await held;
        await route.continue();
      });
      await page.goto(BASE + "/", { waitUntil: "load" });
      const input = page.getByLabel("Message Omnikom").first();
      const before = { mode: await mode(page) };
      await act(page, input);
      before.value = await input.inputValue();
      before.early = await page.evaluate(() => window.__omkEarly && { ...window.__omkEarly });
      await page.waitForTimeout(800);
      release();
      const ok = await landed(label, page, input, 30000);
      check(
        `A19 before the Advisor's code arrives: ${label}; the card said it was getting ready and kept the typing`,
        ok &&
          before.mode === "loading" &&
          before.value === (label === "a chip click answers" ? "" : QUESTION),
        JSON.stringify({
          ok,
          before,
          after: { mode: await mode(page), value: await input.inputValue() },
        }),
      );
      await ctx.close();
    }
    const slow = {};
    for (const [label, act] of acts) {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await ctx.newPage();
      page.on("console", (m) => {
        if (/content security policy|csp violation/i.test(m.text()))
          csp.push(m.text().slice(0, 160));
      });
      await page.addInitScript(() =>
        document.addEventListener("securitypolicyviolation", (e) =>
          console.error("CSP violation " + e.violatedDirective),
        ),
      );
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: 200000,
        uploadThroughput: 93750,
      });
      await page.goto(BASE + "/", { waitUntil: "commit" });
      const input = page.getByLabel("Message Omnikom").first();
      let err;
      try {
        await input.waitFor({ state: "visible", timeout: 30000 });
        await act(page, input);
      } catch (e) {
        err = String(e).slice(0, 160);
      }
      const early = await page
        .evaluate(() => window.__omkEarly && { ...window.__omkEarly })
        .catch(() => "?");
      slow[label] = { ok: !err && (await landed(label, page, input, 60000)), early, err };
      await ctx.close();
    }
    check(
      "A19 slow phone (CPU x4, slow network), acting from the first paint: typed text, Enter and a chip click all land",
      Object.values(slow).every((s) => s.ok),
      JSON.stringify(slow),
    );
    check(
      "A19 0 CSP violations on the six A19 pages, served with the production _headers",
      csp.length === 0,
      JSON.stringify({ cspHeader, violations: csp.length, csp }),
    );
  }

  // A20 (owner 2026-12-03, legal risk). The home hero shows one text line, "trusted by +100 agents across the 50 states",
  // and no logo image or marquee. Home only. Desktop and phone.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(String(e)));
    for (const [label, vp] of [
      ["desktop", { width: 1440, height: 900 }],
      ["phone", { width: 390, height: 844 }],
    ]) {
      await page.setViewportSize(vp);
      await page.goto(BASE + "/", { waitUntil: "networkidle" });
      const strip = await page.evaluate(() => {
        const root = document.querySelector(".home-hero .hero-trusted-by");
        if (!root) return null;
        const r = root.getBoundingClientRect();
        return {
          label: (root.querySelector(".hero-trusted-label")?.textContent || "").trim(),
          visible: r.width > 0 && r.height > 0,
          imgs: root.querySelectorAll("img").length,
        };
      });
      check(
        "A20 " + label + " home: the trust line shows as text, with no logo image",
        !!strip &&
          strip.visible &&
          strip.label === "trusted by +100 agents across the 50 states" &&
          strip.imgs === 0,
        JSON.stringify(strip),
      );
    }
    check("A20 no page errors", errs.length === 0, errs.join(" ; "));
    await ctx.close();
  }

  // A18 (head F10). Home images: the hero photo is AVIF or WebP, preloaded from the page's HTML with its sizes; the
  // images loaded with the page stay under 300 kB; nothing below the first screen (or hidden) loads with the page.
  {
    const html = await (await browser.newContext()).request.get(BASE + "/").then((r) => r.text());
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
    ]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto(BASE + "/", { waitUntil: "load" });
      await page.waitForTimeout(500);
      const m = await page.evaluate(() => {
        const imgs = performance
          .getEntriesByType("resource")
          .filter((r) => /\.(png|jpe?g|webp|avif)(\?|$)/.test(r.name));
        const hero = document.querySelector(".home-hero-photo");
        const below = [...document.images].filter(
          (i) => i.getBoundingClientRect().top + window.scrollY > window.innerHeight,
        );
        // hidden (display: none, e.g. the dark logo on a light header): Chrome fetches lazy images near the screen, so the
        // check is the loading="lazy" attribute, not whether the file was fetched (head 23:27).
        const hidden = [...document.images].filter((i) => {
          const r = i.getBoundingClientRect();
          return r.width === 0 && r.height === 0;
        });
        return {
          imageBytes: imgs.reduce((a, r) => a + (r.transferSize || r.encodedBodySize), 0),
          images: imgs.map((r) => r.name.split("/").pop()),
          hero: hero?.currentSrc.split("/").pop(),
          heroLazy: hero?.loading === "lazy",
          belowNotLazy: below.filter((i) => i.loading !== "lazy").map((i) => i.className),
          hiddenNotLazy: hidden.filter((i) => i.loading !== "lazy").map((i) => i.className),
        };
      });
      check(
        `A18 home ${w}x${h}: the hero is AVIF or WebP, images at load under 300 kB, everything below the screen or hidden is loading="lazy"`,
        /\.(avif|webp)$/.test(m.hero ?? "") &&
          !m.heroLazy &&
          m.imageBytes < 300000 &&
          m.belowNotLazy.length === 0 &&
          m.hiddenNotLazy.length === 0,
        JSON.stringify(m),
      );
      await ctx.close();
    }
    const pre = (html.match(/<link[^>]*rel="preload"[^>]*>/gi) || []).filter((l) =>
      /as="image"/i.test(l),
    );
    check(
      "A18 home HTML preloads the hero as AVIF with its sizes at high priority, and not the hidden dark logo",
      pre.some(
        (l) =>
          /imagesrcset="[^"]*neighborhood[^"]*\.avif/i.test(l) &&
          /imagesizes=/i.test(l) &&
          /fetchpriority="high"/i.test(l),
      ) && !pre.some((l) => /logo-dark/i.test(l)),
      JSON.stringify(pre.map((l) => l.slice(0, 200))),
    );
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/founder", { waitUntil: "load" });
    // The founder page has no .page-hero-photo (its hero is the portrait): every image it loads must be AVIF or WebP.
    const founderImgs = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .filter((r) => /\.(png|jpe?g|webp|avif)(\?|$)/.test(r.name))
        .map((r) => r.name.split("/").pop()),
    );
    check(
      "A18 /founder: every image loaded with the page (logo, portrait) is AVIF or WebP",
      founderImgs.length > 0 && founderImgs.every((n) => /\.(avif|webp)$/.test(n)),
      JSON.stringify({ founderImgs }),
    );
    await ctx.close();
  }

  // A9. Cal.com webhook in the Workers runtime: only a correctly signed booking reaches the sheet as verified
  {
    mock.mode = "ok";
    const LEAD_ID = "L-20261126-120000-0a1b2c3d4e5f";
    const calBody = JSON.stringify({
      triggerEvent: "BOOKING_CREATED",
      createdAt: "2026-11-26T12:00:00.000Z",
      payload: {
        uid: "bk_e2e_1",
        startTime: "2026-11-27T17:00:00Z",
        eventTypeId: 8069806,
        attendees: [{ name: TEST.name, email: " Test+Lovable@Example.com " }],
        responses: {
          "What-best-describes-your-real-estate-business": {
            label: "What best describes your real estate business?",
            value: ["Investor"],
          },
        },
        metadata: { leadId: LEAD_ID },
      },
    });
    const sig = (raw, key = CAL_SECRET) => createHmac("sha256", key).update(raw).digest("hex");
    const cal = (raw, headers = {}) =>
      fetch(BASE + "/api/cal-webhook", {
        method: "POST",
        headers: { "content-type": "application/json", ...headers },
        body: raw,
        signal: AbortSignal.timeout(40000),
      });
    let n = mock.hits.length;
    let r = await cal(calBody, { "x-cal-signature-256": sig(calBody) });
    const h1 = mock.hits[n] || {};
    check(
      "A9 signed booking -> 200, sheet told verified=yes with the lead id and the email in lower case",
      r.status === 200 &&
        mock.hits.length === n + 1 &&
        h1.action === "booking" &&
        h1.verified === "yes" &&
        h1.secret === SHARED &&
        h1.lead_id === LEAD_ID &&
        h1.email === "test+lovable@example.com" &&
        h1.business_type === "Investor",
      r.status +
        " " +
        JSON.stringify({ v: h1.verified, l: h1.lead_id, e: h1.email, b: h1.business_type }),
    );
    n = mock.hits.length;
    r = await cal(calBody, { "x-cal-signature-256": sig(calBody, "wrong-secret") });
    const h2 = mock.hits[n] || {};
    check(
      "A9 wrong signature -> 401, sheet told verified=no only (no email, no lead id)",
      r.status === 401 &&
        h2.verified === "no" &&
        h2.reason === "bad-signature" &&
        !("email" in h2) &&
        !("lead_id" in h2),
      r.status + " " + Object.keys(h2).join(","),
    );
    n = mock.hits.length;
    r = await cal(calBody);
    check(
      "A9 no signature -> 401 missing-signature",
      r.status === 401 && mock.hits[n]?.reason === "missing-signature",
      String(r.status),
    );
    const ping = JSON.stringify({
      triggerEvent: "PING",
      createdAt: "2026-11-26T12:00:00.000Z",
      payload: { type: "Test" },
    });
    n = mock.hits.length;
    r = await cal(ping, { "x-cal-signature-256": sig(ping) });
    check(
      "A9 signed Ping test -> 200, forwarded as PING",
      r.status === 200 && mock.hits[n]?.event === "PING",
      String(r.status),
    );
    r = await fetch(BASE + "/api/cal-webhook", { signal: AbortSignal.timeout(40000) });
    check("A9 GET is not answered with success", r.status >= 400, String(r.status));
    await sleep(500);
    const calLog = site.out.split("\n").filter((l) => l.includes("[cal-webhook]"));
    check(
      "A9 the function logged each request, with no email or secret",
      calLog.length >= 4 && !/lovable@example|wrong-secret|whsec/i.test(calLog.join("\n")),
      calLog.length + " lines",
    );
  }
  await stopSite();

  // ============ B: Turnstile says "not a person"
  await startSite("B turnstile-fail", {
    TURNSTILE_SECRET: SECRET_FAIL,
    LOVABLE_LEAD_ENDPOINT: MOCK_URL,
    LEAD_SHARED_SECRET: SHARED,
    LEAD_RATE_LIMIT: "1000",
  });
  {
    mock.mode = "ok";
    const n = mock.hits.length;
    const r = await post(lead());
    check(
      "B direct POST -> 403 verification, not forwarded",
      r.status === 403 && r.data?.error === "verification" && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 120),
    );
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(BASE + "/get-started", { waitUntil: "load" });
    await fillForm(page);
    // a laptop screen (browser bars take height): the visitor scrolls until the button shows at the bottom, then presses it
    await page.setViewportSize({ width: 1440, height: 600 });
    await submitBtn(page).evaluate((el) => el.scrollIntoView({ block: "end" }));
    await submitBtn(page).click();
    const shown = await page
      .getByText(MSG.verification)
      .waitFor({ timeout: 30000 })
      .then(
        () => true,
        () => false,
      );
    check("B browser shows " + JSON.stringify(MSG.verification), shown);
    check("B nothing reached the sheet", mock.hits.length === n);
    await page.close();
  }
  await stopSite();

  // ============ C: no lead endpoint configured -> refused, never "sent"
  await startSite("C not-configured", {
    TURNSTILE_SECRET: SECRET_PASS,
    LEAD_SHARED_SECRET: SHARED,
  });
  {
    const n = mock.hits.length;
    const r = await post(lead());
    check(
      "C endpoint unset -> 503 not-configured",
      r.status === 503 && r.data?.error === "not-configured" && mock.hits.length === n,
      r.status + " " + r.text.slice(0, 120),
    );
  }
} catch (e) {
  failures++;
  console.log("FAIL  crashed: " + (e?.stack || e));
} finally {
  await stopSite().catch(() => {});
  await browser.close().catch(() => {});
  mockServer.close();
  rmSync(persist, { recursive: true, force: true });
}
console.log(failures ? "\n" + failures + " FAILED" : "\nall passed");
process.exit(failures ? 1 : 0);
