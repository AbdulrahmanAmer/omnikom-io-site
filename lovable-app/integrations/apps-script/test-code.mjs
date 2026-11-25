// Unit test for Code.gs with mocked Apps Script services. Run: node integrations/apps-script/test-code.mjs [path/to/Code.gs]
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const codePath = process.argv[2] || new URL("./Code.gs", import.meta.url);
const code = readFileSync(codePath, "utf8");

function makeEnv({ secret = "s3cret", mailThrows = false } = {}) {
  const props = new Map(secret ? [["SHARED_SECRET", secret]] : []);
  const rows = [];
  const mails = [];
  const sheet = {
    name: "Sheet1",
    setName(n) {
      this.name = n;
    },
    getLastRow: () => rows.length,
    appendRow: (r) => rows.push(r.slice()),
    setFrozenRows() {},
    getRange: (r, c) => ({
      getValue: () => rows[r - 1][c - 1],
      setValue: (v) => {
        rows[r - 1][c - 1] = v;
      },
    }),
    getParent: () => ss,
  };
  const ss = {
    getId: () => "sheet-1",
    getUrl: () => "https://docs.google.com/spreadsheets/d/sheet-1",
    getSheetByName: (n) => (n === sheet.name ? sheet : null),
    getSheets: () => [sheet],
  };
  const ctx = {
    console: { log() {}, error() {} },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => props.get(k) ?? null,
        setProperty: (k, v) => props.set(k, v),
      }),
    },
    SpreadsheetApp: {
      create: () => ss,
      openById: (id) => {
        if (id !== "sheet-1") throw new Error("nope");
        return ss;
      },
      flush() {},
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    MailApp: {
      sendEmail: (m) => {
        if (mailThrows) throw new Error("quota");
        mails.push(m);
      },
      getRemainingDailyQuota: () => 1500,
    },
    Utilities: { formatDate: () => "20261125-010203" },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (t) => ({
        text: t,
        setMimeType() {
          return this;
        },
      }),
    },
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  const post = (p) => JSON.parse(ctx.doPost({ parameter: p }).text);
  return { ctx, props, rows, mails, post };
}

const good = {
  secret: "s3cret",
  name: "Test Person",
  email: "test@example.com",
  phone: "(555) 010-0142",
  company: "Test Co",
  business_type: "Agent Team",
  services: "Cold Calling",
  markets: "Texas",
  notes: "TEST, please ignore",
  contact_consent: "yes",
  consent_version: "2026-11-25",
  consent_wording: "Yes, Omnikom may contact me (TEST wording)",
  page: "/get-started",
};
let passed = 0;
const t = (name, fn) => {
  fn();
  passed++;
  console.log("ok  " + name);
};

t("no secret configured: refused", () => {
  const e = makeEnv({ secret: null });
  assert.deepEqual(e.post(good), { ok: false, error: "not-configured" });
  assert.equal(e.rows.length, 0);
});
t("wrong secret: refused, nothing stored, no mail", () => {
  const e = makeEnv();
  assert.deepEqual(e.post({ ...good, secret: "wrong!" }), { ok: false, error: "unauthorized" });
  assert.equal(e.rows.length, 0);
  assert.equal(e.mails.length, 0);
});
t("valid lead: header + row stored, then one email to hello@ with reply-to", () => {
  const e = makeEnv();
  const r = e.post(good);
  assert.equal(r.ok, true);
  assert.equal(r.mailed, true);
  assert.match(r.id, /^L-20261125-010203-\d{4}$/);
  assert.equal(e.rows.length, 2);
  assert.equal(e.rows[0][0], "Received");
  assert.equal(e.rows[1][2], "Test Person");
  assert.equal(e.rows[1][1], r.id);
  assert.equal(e.rows[1].at(-1), "yes");
  assert.equal(e.props.get("SHEET_ID"), "sheet-1");
  assert.equal(e.mails.length, 1);
  assert.equal(e.mails[0].to, "hello@omnikom.io");
  assert.equal(e.mails[0].replyTo, "test@example.com");
  assert.match(e.mails[0].body, /Markets: Texas/);
});
t("phone and consent are stored in their columns and shown in the email", () => {
  const e = makeEnv();
  e.post(good);
  const col = (label) => e.rows[0].indexOf(label);
  assert.equal(e.rows[1][col("Phone")], "(555) 010-0142");
  assert.equal(e.rows[1][col("OK to call, text and email")], "yes");
  assert.equal(e.rows[1][col("Consent version")], "2026-11-25");
  assert.equal(e.rows[1][col("Consent wording")], good.consent_wording);
  assert.match(e.mails[0].body, /Phone: \(555\) 010-0142/);
  assert.match(e.mails[0].body, /OK to call, text and email: yes \(consent version 2026-11-25\)/);
  const e2 = makeEnv();
  e2.post({ ...good, contact_consent: "no", consent_version: "", consent_wording: "" });
  assert.match(e2.mails[0].body, /OK to call, text and email: no, reply about the request only/);
});
t("NOTIFY_TO property overrides the default recipient", () => {
  const e = makeEnv();
  e.props.set("NOTIFY_TO", "someone@omnikom.io");
  e.post(good);
  assert.equal(e.mails[0].to, "someone@omnikom.io");
});
t("subject has no line breaks", () => {
  const e = makeEnv();
  e.post({ ...good, name: "Evil\r\nBcc: x@y.z" });
  assert.ok(!/[\r\n]/.test(e.mails[0].subject));
});
t("formula-looking values are stored as text", () => {
  const e = makeEnv();
  e.post({ ...good, company: '=HYPERLINK("http://x")', notes: "+1 call me" });
  assert.equal(e.rows[1][5], '\'=HYPERLINK("http://x")');
  assert.equal(e.rows[1][9], "'+1 call me");
});
t("bad email or missing name: refused, nothing stored", () => {
  const e = makeEnv();
  assert.deepEqual(e.post({ ...good, email: "not-an-email" }), { ok: false, error: "invalid" });
  assert.deepEqual(e.post({ ...good, name: "" }), { ok: false, error: "invalid" });
  assert.equal(e.rows.length, 0);
});
t("mail failure: row still stored, ok:true, mailed:false, row marked FAILED", () => {
  const e = makeEnv({ mailThrows: true });
  const r = e.post(good);
  assert.equal(r.ok, true);
  assert.equal(r.mailed, false);
  assert.equal(e.rows[1].at(-1), "FAILED");
});
t("health check counts rows without writing", () => {
  const e = makeEnv();
  e.post(good);
  assert.deepEqual(e.post({ secret: "s3cret", action: "health" }), { ok: true, rows: 1 });
  assert.equal(e.rows.length, 2);
});
t("GET is refused", () => {
  const e = makeEnv();
  assert.deepEqual(JSON.parse(e.ctx.doGet().text), { ok: false, error: "post-only" });
});
t("setup copies LEAD_SHARED_SECRET into Script Properties", () => {
  const e = makeEnv({ secret: null });
  vm.runInContext("var LEAD_SHARED_SECRET = 'from-secret-file';", e.ctx);
  e.ctx.setup();
  assert.equal(e.props.get("SHARED_SECRET"), "from-secret-file");
});
console.log(passed + " passed");
