// Unit test for Code.gs with mocked Apps Script services. Run: node integrations/apps-script/test-code.mjs [path/to/Code.gs]
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const codePath = process.argv[2] || new URL("./Code.gs", import.meta.url);
const code = readFileSync(codePath, "utf8");

const OLD_HEADER = [
  "Received",
  "Lead ID",
  "Name",
  "Email",
  "Phone",
  "Company",
  "Business type",
  "Needs help with",
  "Markets",
  "Notes",
  "OK to call, text and email",
  "Consent version",
  "Consent wording",
  "Page",
  "Referrer",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "Browser",
  "Source",
  "Email sent",
];

function makeEnv({
  secret = "s3cret",
  mailThrows = false,
  oldRows = 0,
  apiKey = null,
  fetchCode = 200,
  fetchBody = { status: "success", data: [] },
  fetchThrows = null,
} = {}) {
  const props = new Map(secret ? [["SHARED_SECRET", secret]] : []);
  if (apiKey) props.set("CALCOM_API_KEY", apiKey);
  const mails = [];
  const logs = [];
  const fetches = [];
  const triggers = [];
  const sheets = [];
  let uuid = 0;
  let active = null;
  const ss = {
    getId: () => "sheet-1",
    getUrl: () => "https://docs.google.com/spreadsheets/d/sheet-1",
    getSheetByName: (n) => sheets.find((s) => s.name === n) || null,
    getSheets: () => sheets,
    insertSheet: (n) => {
      const s = makeSheet(n);
      sheets.push(s);
      return s;
    },
    setActiveSheet: (s) => ((active = s), s),
    moveActiveSheet: (pos) => {
      sheets.splice(sheets.indexOf(active), 1);
      sheets.splice(pos - 1, 0, active);
    },
  };
  function makeSheet(name) {
    const rows = [];
    const fmt = {
      frozenRows: 0,
      frozenCols: 0,
      tabColor: null,
      rowHeights: {},
      widths: {},
      rules: [],
      filter: null,
      filtersMade: 0,
      header: {},
    };
    const cell = (r, c) => (rows[r - 1] || [])[c - 1] ?? "";
    const put = (r, c, v) => {
      while (rows.length < r) rows.push([]);
      rows[r - 1][c - 1] = v;
    };
    const sh = {
      name,
      rows,
      fmt,
      setName(n) {
        this.name = n;
      },
      getName() {
        return this.name;
      },
      getLastRow: () => rows.length,
      getLastColumn: () => rows.reduce((m, r) => Math.max(m, r.length), 0),
      appendRow: (r) => rows.push([...r]), // copy into this realm so deepEqual compares values
      setFrozenRows: (n) => (fmt.frozenRows = n),
      setFrozenColumns: (n) => (fmt.frozenCols = n),
      setTabColor: (c) => (fmt.tabColor = c),
      setRowHeight: (r, h) => (fmt.rowHeights[r] = h),
      setColumnWidth: (c, w) => (fmt.widths[c] = w),
      getMaxRows: () => 1000,
      getFilter: () => fmt.filter,
      setConditionalFormatRules: (rs) => (fmt.rules = [...rs]),
      getConditionalFormatRules: () => fmt.rules.slice(),
      getRange: (r, c, nr = 1, nc = 1) => {
        const head = (k) =>
          function (v) {
            if (r === 1) fmt.header[k] = v;
            return this;
          };
        return {
          row: r,
          col: c,
          nr,
          nc,
          getValue: () => cell(r, c),
          setValue: (v) => put(r, c, v),
          getValues: () =>
            Array.from({ length: nr }, (_, i) =>
              Array.from({ length: nc }, (_, j) => cell(r + i, c + j)),
            ),
          setValues: (vals) =>
            vals.forEach((row, i) => row.forEach((v, j) => put(r + i, c + j, v))),
          setFontWeight: head("weight"),
          setFontColor: head("color"),
          setBackground: head("background"),
          setWrap: head("wrap"),
          setVerticalAlignment: head("valign"),
          createFilter: () => {
            if (fmt.filter) throw new Error("This sheet already has a filter.");
            fmt.filtersMade++;
            fmt.filter = { r, c, nr, nc, remove: () => (fmt.filter = null) };
            return fmt.filter;
          },
        };
      },
      getDataRange: () =>
        sh.getRange(1, 1, Math.max(rows.length, 1), Math.max(sh.getLastColumn(), 1)),
      getParent: () => ss,
    };
    return sh;
  }
  const leads = makeSheet(oldRows ? "Leads" : "Sheet1");
  sheets.push(leads);
  if (oldRows) {
    props.set("SHEET_ID", "sheet-1");
    leads.appendRow(OLD_HEADER);
    for (let i = 0; i < oldRows; i++)
      leads.appendRow(
        OLD_HEADER.map((h, j) =>
          j === 1 ? "L-OLD-" + i : j === 3 ? "old" + i + "@example.com" : "x",
        ),
      );
  }
  const ctx = {
    console: {
      log: (m) => logs.push(["log", String(m)]),
      error: (m) => logs.push(["error", String(m)]),
    },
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
      newConditionalFormatRule: () => {
        const rule = {};
        const b = {
          whenFormulaSatisfied: (f) => ((rule.formula = f), b),
          setBackground: (c) => ((rule.background = c), b),
          setRanges: (rs) => ((rule.ranges = rs), b),
          build: () => rule,
        };
        return b;
      },
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    MailApp: {
      sendEmail: (m) => {
        if (mailThrows) throw new Error("quota");
        mails.push(m);
      },
      getRemainingDailyQuota: () => 1500,
    },
    UrlFetchApp: {
      fetch: (url, opts) => {
        fetches.push({ url, opts });
        if (fetchThrows) throw new Error(fetchThrows);
        return {
          getResponseCode: () => fetchCode,
          getContentText: () => JSON.stringify(fetchBody),
        };
      },
    },
    ScriptApp: {
      getProjectTriggers: () => triggers.slice(),
      deleteTrigger: (t) => triggers.splice(triggers.indexOf(t), 1),
      newTrigger: (fn) => {
        const t = { fn, getHandlerFunction: () => fn };
        const chain = {
          timeBased: () => chain,
          everyDays: () => chain,
          atHour: (h) => ((t.hour = h), chain),
          create: () => (triggers.push(t), t),
        };
        return chain;
      },
    },
    Utilities: {
      formatDate: (d, tz, fmt) =>
        fmt === "yyyyMMdd-HHmmss"
          ? "20261125-010203"
          : fmt === "yyyyMMdd"
            ? "20261125"
            : tz + "|" + d.toISOString(),
      getUuid: () => (++uuid).toString(16).padStart(8, "0") + "-0000-4000-8000-000000000000",
    },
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
  const leadsSheet = () => ss.getSheetByName("Leads");
  const rows = leads.rows;
  const events = () => (ss.getSheetByName("Booking log") || { rows: [] }).rows;
  const col = (label) => rows[0].indexOf(label);
  const ev = (label) => events()[0].indexOf(label);
  return {
    ctx,
    props,
    rows,
    mails,
    fetches,
    triggers,
    post,
    leadsSheet,
    events,
    col,
    ev,
    logs,
    ss,
  };
}

const letterIndex = (s) => [...s].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
/** The colour a row gets from the sheet's conditional rules: the first rule that matches wins, as in Google Sheets. */
function colourOf(sh, rowNo) {
  for (const rule of sh.fmt.rules) {
    const m = /^=\$([A-Z]+)2="([^"]*)"$/.exec(rule.formula);
    assert.ok(m, "rule formula shape: " + rule.formula);
    const inside = rule.ranges.some((g) => rowNo >= g.row && rowNo < g.row + g.nr);
    const v = String((sh.rows[rowNo - 1] || [])[letterIndex(m[1])] ?? "");
    if (inside && v.toLowerCase() === m[2].toLowerCase()) return rule.background;
  }
  return null;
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
const booking = (over = {}) => ({
  secret: "s3cret",
  action: "booking",
  event: "BOOKING_CREATED",
  uid: "bk_1",
  start_time: "2026-12-01T17:00:00.000Z",
  event_at: "2026-11-26T12:00:00.000Z",
  verified: "yes",
  event_type_id: "8069806",
  email: "test@example.com",
  name: "Test Person",
  phone: "+15550100142",
  ...over,
});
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
  assert.equal(e.rows.length, 2);
  assert.equal(e.rows[0][0], "Received");
  assert.equal(e.rows[1][2], "Test Person");
  assert.equal(e.rows[1][1], r.id);
  assert.equal(e.rows[1][e.col("Email sent")], "yes");
  assert.equal(e.props.get("SHEET_ID"), "sheet-1");
  assert.equal(e.mails.length, 1);
  assert.equal(e.mails[0].to, "hello@omnikom.io");
  assert.equal(e.mails[0].replyTo, "test@example.com");
  assert.match(e.mails[0].body, /Markets: Texas/);
});
t(
  "lead id is hard to guess (date + 12 random hex), so a booking link cannot be pointed at someone else's row",
  () => {
    const e = makeEnv();
    assert.match(e.post(good).id, /^L-20261125-010203-[0-9a-f]{12}$/);
  },
);
t("a new lead row has the booking columns and starts with Booked = No", () => {
  const e = makeEnv();
  e.post(good);
  assert.deepEqual(e.rows[0].slice(-6), [
    "Booked",
    "Meeting time (LA)",
    "Booking ID",
    "Booking updated at",
    "Biggest challenge or goal",
    "Booking answers",
  ]);
  assert.equal(e.rows[1][e.col("Booked")], "No");
  assert.equal(e.rows[1][e.col("Booking ID")], "");
});
t("a lead post cannot set the booking columns", () => {
  const e = makeEnv();
  e.post({ ...good, booked: "Yes", booking_id: "x", goal: "x", booking_answers: "y" });
  assert.equal(e.rows[1][e.col("Booked")], "No");
  assert.equal(e.rows[1][e.col("Booking ID")], "");
  assert.equal(e.rows[1][e.col("Biggest challenge or goal")], "");
  assert.equal(e.rows[1][e.col("Booking answers")], "");
});
t("an existing sheet gets the 4 headers and every old row gets Booked = No", () => {
  const e = makeEnv({ oldRows: 2 });
  assert.deepEqual(e.post({ secret: "s3cret", action: "health" }), {
    ok: true,
    rows: 2,
    version: 5,
    columns: 29,
  });
  assert.equal(e.rows[0].length, 29);
  assert.equal(e.rows[0][26], "Booking updated at");
  assert.equal(e.rows[0][28], "Booking answers");
  assert.equal(e.rows[1][e.col("Booked")], "No");
  assert.equal(e.rows[2][e.col("Booked")], "No");
});
t("phone and consent are stored in their columns and shown in the email", () => {
  const e = makeEnv();
  e.post(good);
  assert.equal(e.rows[1][e.col("Phone")], "(555) 010-0142");
  assert.equal(e.rows[1][e.col("OK to call, text and email")], "yes");
  assert.equal(e.rows[1][e.col("Consent version")], "2026-11-25");
  assert.equal(e.rows[1][e.col("Consent wording")], good.consent_wording);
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
  assert.equal(e.rows[1][e.col("Email sent")], "FAILED");
});
t("health check counts rows without writing", () => {
  const e = makeEnv();
  e.post(good);
  assert.deepEqual(e.post({ secret: "s3cret", action: "health" }), {
    ok: true,
    rows: 1,
    version: 5,
    columns: 29,
  });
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

// ---- bookings (forwarded by the Pages Function /api/cal-webhook after it checked Cal.com's signature)
t("booking with a wrong secret: refused, nothing written, nothing logged", () => {
  const e = makeEnv();
  e.post(good);
  assert.deepEqual(e.post(booking({ secret: "nope" })), { ok: false, error: "unauthorized" });
  assert.equal(e.rows[1][e.col("Booked")], "No");
  assert.equal(e.events().length, 0);
});
t(
  "booking created, matched by lead id: Booked = Yes, LA time, booking id, updated at; one log line",
  () => {
    const e = makeEnv();
    const id = e.post(good).id;
    e.post({ ...good, email: "other@example.com" });
    const r = e.post(booking({ lead_id: id, email: "someone-else@example.com" }));
    assert.equal(r.ok, true);
    assert.equal(r.row, 2);
    const row = e.rows[1];
    assert.equal(row[e.col("Booked")], "Yes");
    assert.equal(row[e.col("Meeting time (LA)")], "America/Los_Angeles|2026-12-01T17:00:00.000Z");
    assert.equal(row[e.col("Booking ID")], "bk_1");
    assert.equal(row[e.col("Booking updated at")], "2026-11-26T12:00:00.000Z");
    assert.equal(e.rows[2][e.col("Booked")], "No");
    const log = e.events();
    assert.deepEqual(log[0].slice(0, 6), [
      "Received at",
      "Event",
      "Booking UID",
      "Verified",
      "Matched row",
      "Result",
    ]);
    assert.equal(log.length, 2);
    assert.equal(log[1][e.ev("Event")], "BOOKING_CREATED");
    assert.equal(log[1][e.ev("Booking UID")], "bk_1");
    assert.equal(log[1][e.ev("Verified")], "yes");
    assert.equal(log[1][e.ev("Matched row")], 2);
    assert.equal(log[1][e.ev("Result")], "updated (lead id)");
  },
);
t(
  "booking created, no lead id: matched by email, trimmed and in any case, newest row first",
  () => {
    const e = makeEnv();
    e.post(good);
    e.post(good);
    const r = e.post(booking({ email: "  Test@Example.COM " }));
    assert.equal(r.row, 3);
    assert.equal(e.rows[2][e.col("Booked")], "Yes");
    assert.equal(e.rows[1][e.col("Booked")], "No");
    assert.equal(e.events()[1][e.ev("Result")], "updated (email)");
  },
);
t(
  "booking with no matching row: a row is appended, marked Booked without form, with the answers",
  () => {
    const e = makeEnv();
    e.post(good);
    const r = e.post(
      booking({
        email: "new@example.com",
        name: "Zoë New",
        phone: "+14155550100",
        markets: "Phoenix, AZ",
        answers: "Goal: more listings",
      }),
    );
    assert.equal(r.row, 3);
    const row = e.rows[2];
    assert.equal(row[e.col("Source")], "Booked without form");
    assert.equal(row[e.col("Name")], "Zoë New");
    assert.equal(row[e.col("Email")], "new@example.com");
    assert.equal(row[e.col("Phone")], "'+14155550100");
    assert.equal(row[e.col("Markets")], "Phoenix, AZ");
    assert.equal(row[e.col("Notes")], "");
    assert.equal(row[e.col("Booking answers")], "Goal: more listings");
    assert.equal(row[e.col("Booked")], "Yes");
    assert.match(row[e.col("Lead ID")], /^L-20261125-010203-[0-9a-f]{12}$/);
    assert.equal(e.mails.length, 1);
    assert.equal(e.events()[1][e.ev("Result")], "appended");
  },
);
t("a repeated delivery changes nothing (logged as duplicate)", () => {
  const e = makeEnv();
  e.post(good);
  e.post(booking());
  const before = JSON.stringify(e.rows);
  assert.equal(e.post(booking({ event_at: "2026-11-26T12:00:05.000Z" })).result, "duplicate");
  assert.equal(JSON.stringify(e.rows), before);
  assert.equal(e.events().at(-1)[e.ev("Result")], "duplicate");
});
t("created, then cancelled: Booked = Cancelled", () => {
  const e = makeEnv();
  e.post(good);
  e.post(booking());
  e.post(booking({ event: "BOOKING_CANCELLED", event_at: "2026-11-26T12:05:00.000Z" }));
  assert.equal(e.rows[1][e.col("Booked")], "Cancelled");
  assert.equal(e.rows[1][e.col("Booking updated at")], "2026-11-26T12:05:00.000Z");
});
t(
  "rescheduled: found by the old booking id, new id and new time stored, Booked = Rescheduled",
  () => {
    const e = makeEnv();
    e.post(good);
    e.post(booking());
    e.post(
      booking({
        event: "BOOKING_RESCHEDULED",
        uid: "bk_2",
        from_uid: "bk_1",
        email: "changed@example.com",
        start_time: "2026-12-02T18:00:00.000Z",
        event_at: "2026-11-26T13:00:00.000Z",
      }),
    );
    const row = e.rows[1];
    assert.equal(row[e.col("Booked")], "Rescheduled");
    assert.equal(row[e.col("Booking ID")], "bk_2");
    assert.equal(row[e.col("Meeting time (LA)")], "America/Los_Angeles|2026-12-02T18:00:00.000Z");
    assert.equal(e.events().at(-1)[e.ev("Result")], "updated (booking id)");
  },
);
t("an older event arriving late does not undo a newer one", () => {
  const e = makeEnv();
  e.post(good);
  e.post(booking({ event: "BOOKING_CANCELLED", event_at: "2026-11-26T12:05:00.000Z" }));
  e.post(booking({ event_at: "2026-11-26T12:00:00.000Z" }));
  assert.equal(e.rows[1][e.col("Booked")], "Cancelled");
  assert.equal(e.events().at(-1)[e.ev("Result")], "stale (newer event already applied)");
});
t("a cancel for an older booking does not clear the row's newer booking", () => {
  const e = makeEnv();
  e.post(good);
  e.post(booking({ uid: "bk_A", event_at: "2026-11-26T12:00:00.000Z" }));
  e.post(
    booking({
      uid: "bk_B",
      start_time: "2026-12-04T17:00:00.000Z",
      event_at: "2026-11-26T12:10:00.000Z",
    }),
  );
  assert.equal(
    e.post(
      booking({ uid: "bk_A", event: "BOOKING_CANCELLED", event_at: "2026-11-26T12:20:00.000Z" }),
    ).result,
    "not applied (row holds another booking)",
  );
  assert.equal(e.rows[1][e.col("Booked")], "Yes");
  assert.equal(e.rows[1][e.col("Booking ID")], "bk_B");
});
t("Cal.com's Ping test is logged as verified and touches no lead row", () => {
  const e = makeEnv();
  e.post(good);
  const before = JSON.stringify(e.rows);
  assert.equal(
    e.post({ secret: "s3cret", action: "booking", event: "PING", verified: "yes" }).result,
    "ping",
  );
  assert.equal(JSON.stringify(e.rows), before);
  assert.deepEqual(e.events()[1].slice(1, 4), ["PING", "", "yes"]);
});
t("another event type, or meeting ended / no-show: logged only", () => {
  const e = makeEnv();
  e.post(good);
  const before = JSON.stringify(e.rows);
  assert.equal(e.post(booking({ event_type_id: "999" })).result, "ignored (other event type)");
  assert.equal(e.post(booking({ event: "MEETING_ENDED" })).result, "logged");
  assert.equal(JSON.stringify(e.rows), before);
  assert.equal(e.events().length, 3);
});
t("an unsigned webhook is logged as Verified = no and changes no row", () => {
  const e = makeEnv();
  e.post(good);
  const before = JSON.stringify(e.rows);
  assert.equal(
    e.post({
      secret: "s3cret",
      action: "booking",
      event: "BOOKING_CANCELLED",
      uid: "bk_1",
      verified: "no",
      reason: "bad-signature",
    }).result,
    "rejected",
  );
  assert.equal(JSON.stringify(e.rows), before);
  const line = e.events()[1];
  assert.equal(line[e.ev("Verified")], "no");
  assert.equal(line[e.ev("Result")], "rejected (bad-signature)");
  assert.equal(line[e.ev("Key")], "");
});
t("unsigned webhook lines are capped at 50 a day", () => {
  const e = makeEnv();
  for (let i = 0; i < 60; i++)
    e.post({ secret: "s3cret", action: "booking", event: "=X", verified: "no" });
  assert.equal(e.events().length, 51);
  assert.equal(e.events()[1][e.ev("Event")], "'=X");
});
t("a signed event with the same key after an unsigned one is still applied", () => {
  const e = makeEnv();
  e.post(good);
  e.post(booking({ verified: "no" }));
  assert.equal(e.post(booking()).result, "updated (email)");
  assert.equal(e.rows[1][e.col("Booked")], "Yes");
});
t("nightly check without an API key does nothing", () => {
  const e = makeEnv();
  e.post(good);
  e.ctx.nightlyCheck();
  assert.equal(e.fetches.length, 0);
  assert.equal(e.events().length, 0);
});
const calBooking = (over = {}) => ({
  uid: "bk_9",
  status: "accepted",
  start: "2026-12-03T16:00:00.000Z",
  updatedAt: "2026-11-26T09:00:00.000Z",
  createdAt: "2026-11-26T09:00:00.000Z",
  eventTypeId: 8069806,
  attendees: [{ name: "Test Person", email: "TEST@example.com", phoneNumber: "+15550100142" }],
  metadata: {},
  bookingFieldsResponses: {},
  ...over,
});
t(
  "nightly check fixes a row the webhook missed, logs the fix, and a second run changes nothing",
  () => {
    const e = makeEnv({
      apiKey: "cal_live_test",
      fetchBody: { status: "success", data: [calBooking()] },
    });
    e.post(good);
    e.ctx.nightlyCheck();
    assert.match(
      e.fetches[0].url,
      /^https:\/\/api\.cal\.com\/v2\/bookings\?eventTypeId=8069806&afterStart=/,
    );
    assert.equal(e.fetches[0].opts.headers.Authorization, "Bearer cal_live_test");
    assert.equal(e.rows[1][e.col("Booked")], "Yes");
    assert.equal(e.rows[1][e.col("Booking ID")], "bk_9");
    const log = e.events();
    assert.equal(log.length, 2);
    assert.equal(log[1][e.ev("Verified")], "api");
    assert.equal(log[1][e.ev("Source")], "nightly");
    assert.equal(log[1][e.ev("Result")], "fixed (email)");
    e.ctx.nightlyCheck();
    assert.equal(e.events().length, 2);
  },
);
t(
  "nightly check: a cancelled booking is marked Cancelled; one moved by a reschedule is skipped",
  () => {
    const e = makeEnv({
      apiKey: "k",
      fetchBody: {
        status: "success",
        data: [
          calBooking({ status: "cancelled" }),
          calBooking({
            uid: "bk_8",
            status: "cancelled",
            rescheduledToUid: "bk_9",
            attendees: [{ email: "z@example.com" }],
          }),
        ],
      },
    });
    e.post(good);
    e.ctx.nightlyCheck();
    assert.equal(e.rows[1][e.col("Booked")], "Cancelled");
    assert.equal(e.rows.length, 2);
  },
);
t("nightly check: a Cal.com error is logged, nothing changed", () => {
  const e = makeEnv({ apiKey: "k", fetchCode: 401, fetchBody: { status: "error" } });
  e.post(good);
  e.ctx.nightlyCheck();
  assert.equal(e.rows[1][e.col("Booked")], "No");
  assert.equal(e.events()[1][e.ev("Result")], "nightly failed: HTTP 401");
});
t("setupBooking adds the columns, the log tab and exactly one daily trigger", () => {
  const e = makeEnv({ oldRows: 1 });
  e.ctx.setupBooking();
  e.ctx.setupBooking();
  assert.equal(e.rows[0].length, 29);
  assert.equal(e.events()[0][0], "Received at");
  assert.equal(e.triggers.length, 1);
  assert.equal(e.triggers[0].fn, "nightlyCheck");
});
// Head 2026-11-26 15:11: the live nightly run failed with only "Exception"; the log must say why, never a key
t(
  "nightly check: a service error is logged with its message, cut to 200, any cal_ key text hidden",
  () => {
    const e = makeEnv({
      apiKey: "k",
      fetchThrows:
        "Exception: no permission (cal_live_abc123XYZ) to call UrlFetchApp.fetch. Required: script.external_request" +
        " x".repeat(200),
    });
    e.post(good);
    e.ctx.nightlyCheck();
    const err = e.logs.find(([k, m]) => k === "error" && m.startsWith("nightly failed: "));
    assert.ok(err, "an error line");
    assert.match(
      err[1],
      /^nightly failed: Error: Exception: no permission \(cal_\[hidden\]\) to call UrlFetchApp\.fetch/,
    );
    assert.ok(!err[1].includes("abc123XYZ"));
    assert.ok(err[1].length <= "nightly failed: Error: ".length + 200, String(err[1].length));
    assert.equal(e.rows[1][e.col("Booked")], "No");
  },
);
// Owner 2026-11-26 15:01: every booking stores all the person's answers, whether or not they sent the form first
const answersAll = {
  goal: "TEST goal: more listings",
  business_type: "Investor, Wholesaler",
  services: "Cold Calling, Marketing",
  markets: "Phoenix, AZ",
  notes: "TEST booking note",
  answers:
    "Name: Test Person\nPhone: +14155550199\nWhat is your biggest challenge or goal right now?: TEST goal: more listings",
};
t(
  "booking on a form row: empty cells are filled, the form's own values are kept, goal and all answers stored",
  () => {
    const e = makeEnv();
    const id = e.post({ ...good, business_type: "", services: "", notes: "" }).id;
    e.post(booking({ lead_id: id, phone: "+14155550199", ...answersAll }));
    const row = e.rows[1];
    assert.equal(row[e.col("Phone")], "(555) 010-0142");
    assert.equal(row[e.col("Markets")], "Texas");
    assert.equal(row[e.col("Business type")], "Investor, Wholesaler");
    assert.equal(row[e.col("Needs help with")], "Cold Calling, Marketing");
    assert.equal(row[e.col("Notes")], "TEST booking note");
    assert.equal(row[e.col("Biggest challenge or goal")], "TEST goal: more listings");
    assert.equal(row[e.col("Booking answers")], answersAll.answers);
    assert.equal(row[e.col("Booked")], "Yes");
  },
);
t(
  "booking without a form row: every answer lands in its own column; the lead who did not book stays No",
  () => {
    const e = makeEnv();
    e.post(good);
    e.post(booking({ email: "new@example.com", name: "TEST New", ...answersAll }));
    const row = e.rows[2];
    for (const [label, v] of [
      ["Name", "TEST New"],
      ["Email", "new@example.com"],
      ["Business type", answersAll.business_type],
      ["Needs help with", answersAll.services],
      ["Markets", answersAll.markets],
      ["Notes", answersAll.notes],
      ["Biggest challenge or goal", answersAll.goal],
      ["Booking answers", answersAll.answers],
      ["Booked", "Yes"],
      ["Booking ID", "bk_1"],
      ["Source", "Booked without form"],
    ])
      assert.equal(row[e.col(label)], v, label);
    assert.equal(e.rows[1][e.col("Booked")], "No");
  },
);
t("a cancel that carries no answers keeps the stored answers", () => {
  const e = makeEnv();
  const id = e.post(good).id;
  e.post(booking({ lead_id: id, ...answersAll }));
  e.post(
    booking({ lead_id: id, event: "BOOKING_CANCELLED", event_at: "2026-11-26T13:00:00.000Z" }),
  );
  assert.equal(e.rows[1][e.col("Booked")], "Cancelled");
  assert.equal(e.rows[1][e.col("Biggest challenge or goal")], answersAll.goal);
  assert.equal(e.rows[1][e.col("Booking answers")], answersAll.answers);
});
t("booking answers are stored as text, never run as a formula", () => {
  const e = makeEnv();
  const id = e.post(good).id;
  e.post(booking({ lead_id: id, goal: '=HYPERLINK("x")', answers: "+1 call" }));
  assert.equal(e.rows[1][e.col("Biggest challenge or goal")], '\'=HYPERLINK("x")');
  assert.equal(e.rows[1][e.col("Booking answers")], "'+1 call");
});
t("nightly check: a missed booking with no form row gets all its answers from Cal.com", () => {
  const e = makeEnv({
    apiKey: "k",
    fetchBody: {
      status: "success",
      data: [
        calBooking({
          attendees: [
            { name: "TEST Night", email: "night@example.com", phoneNumber: "+15550100177" },
          ],
          bookingFieldsResponses: {
            name: "TEST Night",
            email: "night@example.com",
            attendeePhoneNumber: "+15550100177",
            "What-is-your-biggest-challenge-or-goal-right-now": "TEST grow",
            "What-best-describes-your-real-estate-business": ["Investor"],
            "Which-services-are-you-interested-in": ["Cold Calling", "Marketing"],
            "Which-markets-or-states-do-you-operate-in": "Ohio",
            notes: "TEST night note",
          },
        }),
      ],
    },
  });
  e.post(good);
  e.ctx.nightlyCheck();
  const row = e.rows[2];
  assert.equal(row[e.col("Source")], "Booked without form");
  assert.equal(row[e.col("Biggest challenge or goal")], "TEST grow");
  assert.equal(row[e.col("Business type")], "Investor");
  assert.equal(row[e.col("Needs help with")], "Cold Calling, Marketing");
  assert.equal(row[e.col("Markets")], "Ohio");
  assert.equal(row[e.col("Notes")], "TEST night note");
  assert.match(
    row[e.col("Booking answers")],
    /^Name: TEST Night\nEmail: night@example.com\nPhone: \+15550100177\n/,
  );
  assert.match(
    row[e.col("Booking answers")],
    /What is your biggest challenge or goal right now: TEST grow/,
  );
});
t(
  "styleSheet: Leads first in green, Booking log second in grey, dark bold headers, filter on, Name frozen",
  () => {
    const e = makeEnv();
    e.post(good);
    e.post({
      secret: "s3cret",
      action: "booking",
      verified: "no",
      reason: "bad-signature",
      event: "PING",
      uid: "",
    });
    e.ss.insertSheet("Owner notes");
    e.ss.getSheets().reverse(); // tabs in another order, as hand-moved tabs might be
    e.ctx.styleSheet();
    assert.deepEqual(
      e.ss.getSheets().map((s) => s.name),
      ["Leads", "Booking log", "Owner notes"],
    );
    const L = e.leadsSheet();
    const G = e.ss.getSheetByName("Booking log");
    assert.equal(L.fmt.tabColor, "#1e8e3e");
    assert.equal(G.fmt.tabColor, "#9aa0a6");
    for (const s of [L, G]) {
      assert.deepEqual(
        { ...s.fmt.header },
        { weight: "bold", color: "#ffffff", background: "#202124", wrap: true, valign: "middle" },
      );
      assert.equal(s.fmt.frozenRows, 1);
      assert.equal(s.fmt.rowHeights[1], 36);
      assert.deepEqual(
        [s.fmt.filter.r, s.fmt.filter.c, s.fmt.filter.nc],
        [1, 1, s.getLastColumn()],
      );
      for (let i = 1; i <= s.getLastColumn(); i++)
        assert.ok(s.fmt.widths[i] >= 80, s.name + " width " + i);
    }
    assert.equal(L.fmt.frozenCols, e.col("Name") + 1);
    assert.ok(L.fmt.widths[e.col("Booking answers") + 1] > L.fmt.widths[e.col("Booked") + 1]);
  },
);
t(
  "styleSheet: rows colour by Booked; a booking without a form is blue over Yes; No has none; new rows colour by themselves",
  () => {
    const e = makeEnv();
    for (const email of ["a@example.com", "b@example.com", "c@example.com", "d@example.com"])
      e.post({ ...good, email });
    const B = e.col("Booked");
    const S = e.col("Source");
    e.rows[2][B] = "Yes";
    e.rows[3][B] = "Rescheduled";
    e.rows[4][B] = "Cancelled";
    e.ctx.styleSheet();
    const L = e.leadsSheet();
    assert.equal(e.rows[1][B], "No");
    assert.deepEqual(
      [2, 3, 4, 5].map((n) => colourOf(L, n)),
      [null, "#d9ead3", "#fff2cc", "#f4cccc"],
    );
    e.post({ ...good, email: "late@example.com" });
    e.rows[5][B] = "Yes";
    e.rows[5][S] = "Booked without form";
    assert.equal(colourOf(L, 6), "#cfe2f3");
    e.rows[5][B] = "Cancelled";
    assert.equal(colourOf(L, 6), "#f4cccc");
    for (const g of L.fmt.rules.flatMap((r) => r.ranges))
      assert.deepEqual([g.row, g.col, g.nc, g.row + g.nr - 1], [2, 1, L.getLastColumn(), 1000]);
  },
);
t("styleSheet: a Booking log line with Verified = no is red, others have no colour", () => {
  const e = makeEnv();
  e.post(good);
  e.ctx.styleSheet();
  e.post({
    secret: "s3cret",
    action: "booking",
    verified: "no",
    reason: "bad-signature",
    event: "PING",
    uid: "",
  });
  const G = e.ss.getSheetByName("Booking log");
  const V = e.ev("Verified");
  const last = G.rows.length;
  assert.equal(G.rows[last - 1][V], "no");
  assert.equal(colourOf(G, last), "#f4cccc");
  G.rows[last - 1][V] = "yes";
  assert.equal(colourOf(G, last), null);
});
t(
  "styleSheet run twice replaces its colour rules and filter, never stacks them, and keeps two tabs",
  () => {
    const e = makeEnv();
    e.post(good);
    e.ctx.styleSheet();
    e.ctx.styleSheet();
    const L = e.leadsSheet();
    assert.equal(L.fmt.rules.length, 4);
    assert.equal(e.ss.getSheetByName("Booking log").fmt.rules.length, 1);
    assert.equal(e.ss.getSheets().length, 2);
    assert.equal(L.fmt.filtersMade, 2);
  },
);
t(
  "the old booking-events tab is renamed Booking log with its lines kept; no second tab; setupBooking styles the sheet",
  () => {
    const e = makeEnv();
    e.post(good);
    const old = e.ss.insertSheet("booking-events");
    old.appendRow([
      "Received at",
      "Event",
      "Booking UID",
      "Verified",
      "Matched row",
      "Result",
      "Source",
      "Event time",
      "Key",
    ]);
    old.appendRow(["2026-11-26T13:29:27Z", "PING-OLD"]);
    e.ctx.setupBooking();
    e.post({
      secret: "s3cret",
      action: "booking",
      verified: "no",
      reason: "bad-signature",
      event: "PING",
      uid: "",
    });
    assert.deepEqual(
      e.ss.getSheets().map((s) => s.name),
      ["Leads", "Booking log"],
    );
    assert.equal(e.events()[1][1], "PING-OLD");
    assert.equal(e.events().length, 3);
    assert.equal(e.leadsSheet().fmt.tabColor, "#1e8e3e");
  },
);
const wizardLead = {
  secret: "s3cret",
  source: "booking-wizard",
  name: "Test Wizard",
  email: "wizard@example.com",
  phone: "(555) 010-0143",
  contact_consent: "yes",
  consent_version: "2026-11-25",
  consent_wording: "Yes, Omnikom may contact me (TEST wording)",
  page: "/",
};
const cellOf = (e, r, label) => String(e.rows[r][e.col(label)] ?? "");
t(
  "booking wizard step 1: stored without a company, Booked = No, the team email says it came from the booking pop-up",
  () => {
    const e = makeEnv();
    const r = e.post(wizardLead);
    assert.equal(r.ok, true);
    assert.match(r.id, /^L-\d{8}-\d{6}-[0-9a-f]{12}$/);
    assert.equal(cellOf(e, 1, "Source"), "booking-wizard");
    assert.equal(cellOf(e, 1, "Company"), "");
    assert.equal(cellOf(e, 1, "Booked"), "No");
    assert.equal(e.mails.length, 1);
    assert.match(e.mails[0].body, /booking pop-up/);
    assert.doesNotMatch(e.mails[0].body, /Get Started form/);
  },
);
t("a form lead without a company is still refused; a wizard lead needs a phone", () => {
  const e = makeEnv();
  assert.equal(e.post({ ...good, company: "" }).error, "invalid");
  assert.equal(e.post({ ...wizardLead, phone: "" }).error, "invalid");
  assert.ok(e.rows.length <= 1); // a header at most, no lead row
  assert.equal(e.mails.length, 0);
});
t("update: fills only the empty answer cells of the row with that lead id", () => {
  const e = makeEnv();
  e.post(good);
  const id = e.post(wizardLead).id;
  const r = e.post({
    secret: "s3cret",
    action: "update",
    id,
    business_type: "Investor or Acquisition Company",
    services: "Cold Calling, Marketing",
    markets: "Texas",
    goal: "More listings",
    name: "Changed",
    email: "evil@example.com",
    booked: "Yes",
    source: "x",
  });
  assert.deepEqual(r, { ok: true, id, filled: 4 });
  assert.equal(cellOf(e, 2, "Business type"), "Investor or Acquisition Company");
  assert.equal(cellOf(e, 2, "Needs help with"), "Cold Calling, Marketing");
  assert.equal(cellOf(e, 2, "Markets"), "Texas");
  assert.equal(cellOf(e, 2, "Biggest challenge or goal"), "More listings");
  assert.equal(cellOf(e, 2, "Name"), "Test Wizard");
  assert.equal(cellOf(e, 2, "Email"), "wizard@example.com");
  assert.equal(cellOf(e, 2, "Booked"), "No");
  assert.equal(cellOf(e, 2, "Source"), "booking-wizard");
  assert.equal(cellOf(e, 1, "Biggest challenge or goal"), "");
  const again = e.post({
    secret: "s3cret",
    action: "update",
    id,
    markets: "Ohio",
    notes: "Callers: One caller",
  });
  assert.deepEqual(again, { ok: true, id, filled: 1 });
  assert.equal(cellOf(e, 2, "Markets"), "Texas");
  assert.equal(cellOf(e, 2, "Notes"), "Callers: One caller");
  assert.equal(e.mails.length, 2);
});
t("update: a bad id, an unknown id or a wrong secret writes nothing", () => {
  const e = makeEnv();
  const id = e.post(wizardLead).id;
  const before = JSON.stringify(e.rows);
  assert.deepEqual(e.post({ secret: "s3cret", action: "update", id: "L-1", markets: "x" }), {
    ok: false,
    error: "invalid",
  });
  assert.deepEqual(
    e.post({ secret: "s3cret", action: "update", id: "L-20991231-000000-abcd", markets: "x" }),
    { ok: false, error: "not-found" },
  );
  assert.equal(
    e.post({ secret: "wrong", action: "update", id, markets: "x" }).error,
    "unauthorized",
  );
  assert.equal(JSON.stringify(e.rows), before);
});
console.log(passed + " passed");
