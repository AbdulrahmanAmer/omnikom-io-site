/**
 * Omnikom website leads (version B Get Started form): a Google Apps Script web app owned by amer@omnikom.io.
 *
 * The Pages Function /api/lead (lovable-app/deploy/functions/api/lead.js) POSTs each lead here, urlencoded, with a
 * shared secret. This script stores one Sheet row, then emails the team, and answers JSON:
 *   {"ok":true,"id":"L-…","mailed":true|false}   only after the row is written
 *   {"ok":false,"error":"…"}                        nothing stored
 * The website tells the visitor "sent" only on ok:true.
 *
 * Bookings: the Pages Function /api/cal-webhook checks Cal.com's signature, then POSTs action=booking here with the
 * same shared secret. The lead row gets Booked (No / Yes / Rescheduled / Cancelled), the meeting time in Los Angeles
 * time, the booking id and when it changed. Every webhook (signed or not) gets a line in the tab "Booking log" (called "booking-events" before 2026-11-26).
 * nightlyCheck() asks Cal.com for the event's bookings each night and corrects any row a webhook missed.
 *
 * Setup (once, as amer@omnikom.io): run setup() from the editor and accept the permissions. It creates the Sheet
 * "Omnikom website leads" (or reuses SHEET_ID), and copies the shared secret from Secret.gs (kept out of git) into
 * Script Properties. Then deploy as a web app: Execute as "Me", access "Anyone".
 * Bookings (once): run setupBooking() from the editor and accept the new permissions (talk to Cal.com, run nightly).
 *
 * Script Properties: SHARED_SECRET (required), SHEET_ID (set by setup), NOTIFY_TO (optional, overrides NOTIFY_TO_DEFAULT),
 * CALCOM_API_KEY (for nightlyCheck; without it the nightly check does nothing).
 */

var SCRIPT_VERSION = 5; // 5 = booking wizard: lead without a company, "update" action (2026-11-26); 4 = styled tabs, "Booking log" (2026-11-26); 3 = booking answers columns; 2 = booking columns, booking-events, nightlyCheck (2026-11-26)
var NOTIFY_TO_DEFAULT = 'hello@omnikom.io'; // owner 2026-11-25 06:36: lead notifications go to hello@omnikom.io (was dave@)
var SHEET_NAME = 'Leads';
var EVENTS_SHEET_NAME = 'Booking log';
var OLD_EVENTS_SHEET_NAME = 'booking-events'; // its name before 2026-11-26; events_ renames it
// Row colours on Leads (owner 2026-11-26). Google Sheets uses the first rule that matches, so a cancelled or moved booking
// shows red or yellow even on a "Booked without form" row, and blue (no form) wins over green (Yes). Booked = No has none.
var ROW_COLOURS = [
  ['Booked', 'Cancelled', '#f4cccc'],
  ['Booked', 'Rescheduled', '#fff2cc'],
  ['Source', 'Booked without form', '#cfe2f3'],
  ['Booked', 'Yes', '#d9ead3'],
];
var WIDTHS = {
  'Received': 150, 'Lead ID': 150, 'Name': 160, 'Email': 220, 'Phone': 130, 'Company': 160, 'Business type': 150,
  'Needs help with': 200, 'Markets': 160, 'Notes': 260, 'OK to call, text and email': 110, 'Consent version': 110,
  'Consent wording': 260, 'Page': 200, 'Referrer': 200, 'Browser': 220, 'Source': 150, 'Email sent': 90, 'Booked': 110,
  'Meeting time (LA)': 180, 'Booking ID': 200, 'Booking updated at': 180, 'Biggest challenge or goal': 260,
  'Booking answers': 320, 'Received at': 180, 'Event': 170, 'Booking UID': 200, 'Verified': 80, 'Matched row': 100,
  'Result': 200, 'Event time': 180, 'Key': 200,
};
var SPREADSHEET_TITLE = 'Omnikom website leads';
var CAL_EVENT_TYPE_ID = '8069806'; // cal.com/dave-hany-palhwl/15min
var CAL_API = 'https://api.cal.com/v2/bookings';
var NIGHTLY_DAYS = 14;
var UNVERIFIED_PER_DAY = 50; // unsigned webhook lines kept per day, so nobody can fill the sheet
var MEETING_TZ = 'America/Los_Angeles';
var COLUMNS = [
  ['received_at', 'Received'],
  ['id', 'Lead ID'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['company', 'Company'],
  ['business_type', 'Business type'],
  ['services', 'Needs help with'],
  ['markets', 'Markets'],
  ['notes', 'Notes'],
  ['contact_consent', 'OK to call, text and email'],
  ['consent_version', 'Consent version'],
  ['consent_wording', 'Consent wording'],
  ['page', 'Page'],
  ['referrer', 'Referrer'],
  ['utm_source', 'utm_source'],
  ['utm_medium', 'utm_medium'],
  ['utm_campaign', 'utm_campaign'],
  ['utm_term', 'utm_term'],
  ['utm_content', 'utm_content'],
  ['browser', 'Browser'],
  ['source', 'Source'],
  ['mailed', 'Email sent'],
  ['booked', 'Booked'],
  ['meeting_time', 'Meeting time (LA)'],
  ['booking_id', 'Booking ID'],
  ['booking_updated', 'Booking updated at'],
  ['goal', 'Biggest challenge or goal'],
  ['booking_answers', 'Booking answers'],
];
var BOOKING_KEYS = { booked: 1, meeting_time: 1, booking_id: 1, booking_updated: 1, goal: 1, booking_answers: 1 };
var EVENT_COLUMNS = ['Received at', 'Event', 'Booking UID', 'Verified', 'Matched row', 'Result', 'Source', 'Event time', 'Key'];
var LIMITS = { name: 120, email: 200, phone: 40, company: 160, contact_consent: 10, consent_version: 20, consent_wording: 1000, business_type: 80, services: 300, markets: 300, notes: 3000, page: 500, referrer: 500, browser: 300, source: 40 };
var EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
var BOOKED = { BOOKING_CREATED: 'Yes', BOOKING_RESCHEDULED: 'Rescheduled', BOOKING_CANCELLED: 'Cancelled' };

function doPost(e) {
  var p = (e && e.parameter) || {};
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('SHARED_SECRET');
  if (!secret) return reply_({ ok: false, error: 'not-configured' });
  if (!safeEqual_(String(p.secret || ''), secret)) return reply_({ ok: false, error: 'unauthorized' });

  if (p.action === 'health') {
    var sh = sheet_(props);
    return reply_({ ok: true, rows: Math.max(0, sh.getLastRow() - 1), version: SCRIPT_VERSION, columns: sh.getLastColumn() });
  }
  if (p.action === 'booking') return reply_(booking_(p, props));
  if (p.action === 'update') return reply_(update_(p, props));

  var lead = {};
  for (var i = 0; i < COLUMNS.length; i++) {
    var key = COLUMNS[i][0];
    if (BOOKING_KEYS[key]) continue;
    var max = LIMITS[key] || 200;
    lead[key] = String(p[key] == null ? '' : p[key]).replace(/\u0000/g, '').trim().slice(0, max);
  }
  // the booking pop-up's step 1 asks only name, email and phone; the Get Started form also needs a company
  var wizard = lead.source === 'booking-wizard';
  if (!lead.name || !lead.email || (wizard ? !lead.phone : !lead.company)) return reply_({ ok: false, error: 'invalid' });
  if (!EMAIL_RE.test(lead.email)) return reply_({ ok: false, error: 'invalid' });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return reply_({ ok: false, error: 'busy' });
  }
  var id, sheet, at;
  try {
    sheet = sheet_(props);
    id = newLeadId_();
    lead.id = id;
    lead.received_at = lead.received_at || new Date().toISOString();
    lead.mailed = 'pending';
    lead.booked = 'No';
    at = appendLead_(sheet, lead);
    SpreadsheetApp.flush();
  } catch (err) {
    console.error('store failed: ' + (err && err.name));
    return reply_({ ok: false, error: 'store-failed' });
  } finally {
    lock.releaseLock();
  }

  var mailed = false;
  try {
    notify_(lead, props);
    mailed = true;
  } catch (err) {
    console.error('mail failed: ' + (err && err.name));
  }
  try {
    var cols = columns_(sheet);
    if (sheet.getRange(at, cols['Lead ID']).getValue() === id) sheet.getRange(at, cols['Email sent']).setValue(mailed ? 'yes' : 'FAILED');
  } catch (err) {
    console.error('mark failed: ' + (err && err.name));
  }
  return reply_({ ok: true, id: id, mailed: mailed });
}

/** Booking wizard step 2 (POST action=update, behind the shared secret): fills the EMPTY answer cells of the one row
    with this Lead ID. It never overwrites a cell and never touches any other column. */
var UPDATE_KEYS = ['business_type', 'services', 'markets', 'goal', 'notes'];
var LEAD_ID_RE = /^L-\d{8}-\d{6}-[0-9a-f]{4,12}$/;
function update_(p, props) {
  var id = String(p.id || '');
  if (!LEAD_ID_RE.test(id)) return { ok: false, error: 'invalid' };
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return { ok: false, error: 'busy' };
  }
  try {
    var sh = sheet_(props);
    var cols = columns_(sh);
    var last = sh.getLastRow();
    var row = 0;
    if (last >= 2) {
      var ids = sh.getRange(2, cols['Lead ID'], last - 1, 1).getValues();
      for (var r = ids.length - 1; r >= 0; r--) if (String(ids[r][0]) === id) { row = r + 2; break; }
    }
    if (!row) return { ok: false, error: 'not-found' };
    var filled = 0;
    for (var i = 0; i < UPDATE_KEYS.length; i++) {
      var key = UPDATE_KEYS[i];
      var max = key === 'goal' ? 1000 : LIMITS[key] || 200;
      var value = String(p[key] == null ? '' : p[key]).replace(/\u0000/g, '').trim().slice(0, max);
      var label = '';
      for (var c = 0; c < COLUMNS.length; c++) if (COLUMNS[c][0] === key) label = COLUMNS[c][1];
      if (!value || !cols[label]) continue;
      var cell = sh.getRange(row, cols[label]);
      if (String(cell.getValue() == null ? '' : cell.getValue()) !== '') continue;
      cell.setValue(value);
      filled++;
    }
    SpreadsheetApp.flush();
    return { ok: true, id: id, filled: filled };
  } catch (err) {
    console.error('update failed: ' + (err && err.name));
    return { ok: false, error: 'store-failed' };
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return reply_({ ok: false, error: 'post-only' });
}

/** Run once from the editor as amer@omnikom.io. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (typeof LEAD_SHARED_SECRET !== 'undefined' && LEAD_SHARED_SECRET) props.setProperty('SHARED_SECRET', LEAD_SHARED_SECRET);
  if (!props.getProperty('SHARED_SECRET')) throw new Error('SHARED_SECRET is not set: add Secret.gs or set the Script Property.');
  var sh = sheet_(props);
  console.log('Lead sheet ready: ' + sh.getParent().getUrl());
  console.log('Notifications go to: ' + (props.getProperty('NOTIFY_TO') || NOTIFY_TO_DEFAULT));
  // touch MailApp so the permission prompt covers sending email
  console.log('Email quota left today: ' + MailApp.getRemainingDailyQuota());
}

/** Run once from the editor as amer@omnikom.io after this version is saved: booking columns, log tab, nightly check. */
function setupBooking() {
  var props = PropertiesService.getScriptProperties();
  var sh = sheet_(props);
  events_(sh.getParent());
  styleSheet();
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'nightlyCheck') ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger('nightlyCheck').timeBased().everyDays(1).atHour(3).create();
  console.log('Booking columns and the Booking log tab are ready and styled; nightlyCheck runs every night at about 3 am.');
  console.log(props.getProperty('CALCOM_API_KEY') ? 'CALCOM_API_KEY is set.' : 'CALCOM_API_KEY is not set yet: the nightly check does nothing until it is.');
}

/**
 * Owner 2026-11-26: clear tabs and a colour for leads that booked. Run it from the editor (setupBooking runs it too).
 * Leads goes first (green tab), Booking log second (grey tab); headers dark, frozen and filtered; rows colour themselves
 * by conditional rules, so no write needs extra code. Safe to run again: it replaces the two tabs' colour rules and
 * filters instead of adding more.
 */
function styleSheet() {
  var leads = sheet_(PropertiesService.getScriptProperties());
  var ss = leads.getParent();
  var log = events_(ss);
  styleTab_(leads, '#1e8e3e');
  styleTab_(log, '#9aa0a6');
  var c = columns_(leads);
  if (c['Name']) leads.setFrozenColumns(c['Name']);
  leads.setConditionalFormatRules(ROW_COLOURS.filter(function (r) { return c[r[0]]; }).map(function (r) {
    return colourRule_(leads, c[r[0]], r[1], r[2]);
  }));
  var v = columns_(log)['Verified'];
  log.setConditionalFormatRules(v ? [colourRule_(log, v, 'no', '#f4cccc')] : []);
  ss.setActiveSheet(leads);
  ss.moveActiveSheet(1);
  ss.setActiveSheet(log);
  ss.moveActiveSheet(2);
  ss.setActiveSheet(leads);
  console.log('Styled: Leads first (green tab), Booking log second (grey tab); rows colour by Booked.');
}

function styleTab_(sh, colour) {
  var n = sh.getLastColumn();
  if (!n) return;
  sh.setTabColor(colour);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, n).setFontWeight('bold').setFontColor('#ffffff').setBackground('#202124')
    .setWrap(true).setVerticalAlignment('middle');
  sh.setRowHeight(1, 36);
  var header = sh.getRange(1, 1, 1, n).getValues()[0];
  for (var i = 0; i < n; i++) sh.setColumnWidth(i + 1, WIDTHS[String(header[i])] || 120);
  var f = sh.getFilter();
  if (f) f.remove();
  sh.getRange(1, 1, sh.getMaxRows(), n).createFilter();
}

/** One whole-row colour: every data row (to the sheet's last row) whose cell in column col equals value. */
function colourRule_(sh, col, value, colour) {
  return SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$' + letter_(col) + '2="' + value + '"')
    .setBackground(colour)
    .setRanges([sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), sh.getLastColumn())])
    .build();
}

function letter_(n) {
  var s = '';
  while (n > 0) {
    var m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function sheet_(props) {
  var id = props.getProperty('SHEET_ID');
  var ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(SPREADSHEET_TITLE);
    props.setProperty('SHEET_ID', ss.getId());
  }
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(SHEET_NAME);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sh.setFrozenRows(1);
  } else {
    migrate_(sh);
  }
  return sh;
}

/** An older sheet gets the missing headers at the end, and every old row gets Booked = No. */
function migrate_(sh) {
  var lastCol = sh.getLastColumn();
  if (lastCol >= COLUMNS.length) return;
  var header = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  var missing = COLUMNS.filter(function (c) { return header.indexOf(c[1]) < 0; }).map(function (c) { return c[1]; });
  if (!missing.length) return;
  sh.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
  var bookedAt = lastCol + 1 + missing.indexOf('Booked');
  var rows = sh.getLastRow() - 1;
  if (missing.indexOf('Booked') >= 0 && rows > 0) {
    var fill = [];
    for (var i = 0; i < rows; i++) fill.push(['No']);
    sh.getRange(2, bookedAt, rows, 1).setValues(fill);
  }
}

/** Header label -> 1-based column number, read from the sheet so a moved column still lands right. */
function columns_(sh) {
  var header = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var out = {};
  for (var i = 0; i < header.length; i++) out[String(header[i])] = i + 1;
  return out;
}

function appendLead_(sh, lead) {
  var cols = columns_(sh);
  var width = sh.getLastColumn();
  var row = [];
  for (var i = 0; i < width; i++) row.push('');
  for (var j = 0; j < COLUMNS.length; j++) {
    var at = cols[COLUMNS[j][1]];
    if (at) row[at - 1] = cell_(lead[COLUMNS[j][0]]);
  }
  sh.appendRow(row);
  return sh.getLastRow();
}

function newLeadId_() {
  // date for reading + 12 random hex characters (48 bits) so a booking link cannot be pointed at someone else's row
  return 'L-' + Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMdd-HHmmss') + '-' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
}

// ---------------------------------------------------------------- bookings

function events_(ss) {
  var sh = ss.getSheetByName(EVENTS_SHEET_NAME);
  if (!sh) {
    sh = ss.getSheetByName(OLD_EVENTS_SHEET_NAME);
    if (sh) sh.setName(EVENTS_SHEET_NAME);
    else sh = ss.insertSheet(EVENTS_SHEET_NAME);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(EVENT_COLUMNS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function logEvent_(ev, line) {
  ev.appendRow([
    new Date().toISOString(),
    cell_(String(line.event || '').slice(0, 40)),
    cell_(String(line.uid || '').slice(0, 80)),
    line.verified,
    line.row || '',
    line.result,
    line.source || 'webhook',
    cell_(String(line.event_at || '').slice(0, 40)),
    line.key || '',
  ]);
}

var F_GOAL = 'What-is-your-biggest-challenge-or-goal-right-now';
var F_BUSINESS = 'What-best-describes-your-real-estate-business';
var F_SERVICES = 'Which-services-are-you-interested-in';
var F_MARKETS = 'Which-markets-or-states-do-you-operate-in';
var FIELD_LABELS = { name: 'Name', email: 'Email', attendeePhoneNumber: 'Phone', notes: 'Additional notes', location: 'Location', guests: 'Guests', rescheduleReason: 'Reschedule reason' };

/** A Cal.com answer as plain words: a list joined with commas, a split name joined, a location as its value. */
function plain_(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Object.prototype.toString.call(v) === '[object Array]') return v.map(plain_).filter(function (x) { return x; }).join(', ');
  if (typeof v === 'object') {
    if (typeof v.firstName === 'string' || typeof v.lastName === 'string') return [v.firstName, v.lastName].filter(function (x) { return x; }).join(' ');
    if (typeof v.value === 'string') return v.optionValue ? v.value + ' ' + v.optionValue : v.value;
    return JSON.stringify(v);
  }
  return '';
}

/** Every answer of an API booking as "Question: answer" lines (the API gives field slugs; they read as words). */
function answersOf_(r) {
  var out = [];
  for (var k in r) {
    if (!Object.prototype.hasOwnProperty.call(r, k)) continue;
    var v = plain_(r[k]);
    if (v) out.push((FIELD_LABELS[k] || k.replace(/-/g, ' ')) + ': ' + v);
  }
  return out.join('\n');
}

/** An error as "Name: message" on one line, at most 200 characters of message, any Cal.com key text hidden. */
function errText_(err) {
  var msg = String((err && err.message) || '').replace(/cal_[A-Za-z0-9_\-]+/g, 'cal_[hidden]').replace(/[\r\n]+/g, ' ').slice(0, 200);
  return String((err && err.name) || 'Error') + ': ' + msg;
}

function str_(v, max) {
  return String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, max || 200);
}

/** One booking event from /api/cal-webhook (signature already checked there, verified=yes) or a rejected one (verified=no). */
function booking_(p, props) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return { ok: false, error: 'busy' };
  }
  try {
    var sh = sheet_(props);
    var ev = events_(sh.getParent());
    var b = {
      event: str_(p.event, 40).toUpperCase(),
      uid: str_(p.uid, 80),
      from_uid: str_(p.from_uid, 80),
      start_time: str_(p.start_time, 40),
      event_at: str_(p.event_at, 40) || new Date().toISOString(),
      event_type_id: str_(p.event_type_id, 20),
      email: str_(p.email, 200),
      name: str_(p.name, 120),
      phone: str_(p.phone, 40),
      markets: str_(p.markets, 300),
      goal: str_(p.goal, 1000),
      business_type: str_(p.business_type, 120),
      services: str_(p.services, 300),
      notes: str_(p.notes, 3000),
      answers: str_(p.answers, 3000),
      lead_id: str_(p.lead_id, 60),
    };
    if (p.verified !== 'yes') {
      var day = 'UNVERIFIED_' + Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMdd');
      var n = Number(props.getProperty(day) || 0) + 1;
      props.setProperty(day, String(n));
      if (n <= UNVERIFIED_PER_DAY) {
        var reason = /^[a-z-]{1,30}$/.test(String(p.reason || '')) ? p.reason : 'bad-signature';
        logEvent_(ev, { event: b.event, uid: b.uid, verified: 'no', result: 'rejected (' + reason + ')', event_at: '' });
      }
      return { ok: true, result: 'rejected' };
    }
    var out = applyBooking_(sh, ev, b, 'webhook');
    return { ok: true, result: out.result, row: out.row || undefined };
  } catch (err) {
    console.error('booking failed: ' + (err && err.name));
    return { ok: false, error: 'store-failed' };
  } finally {
    lock.releaseLock();
  }
}

function keyOf_(b) {
  return b.event + '|' + b.uid + '|' + b.start_time;
}

function seen_(ev, key) {
  var last = ev.getLastRow();
  if (last < 2) return false;
  var keys = ev.getRange(2, EVENT_COLUMNS.indexOf('Key') + 1, last - 1, 1).getValues();
  for (var i = 0; i < keys.length; i++) if (String(keys[i][0]) === key) return true;
  return false;
}

function time_(v) {
  var t = v instanceof Date ? v.getTime() : Date.parse(String(v || ''));
  return isNaN(t) ? 0 : t;
}

/** Which lead row a booking belongs to: lead id, then booking id (this one or the one it replaced), then email. */
function findRow_(sh, b) {
  var cols = columns_(sh);
  var last = sh.getLastRow();
  if (last < 2) return null;
  var data = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  var get = function (r, label) { return String(data[r][cols[label] - 1] == null ? '' : data[r][cols[label] - 1]); };
  var r;
  if (b.lead_id) for (r = data.length - 1; r >= 0; r--) if (get(r, 'Lead ID') === b.lead_id) return { row: r + 2, by: 'lead id', data: data[r], cols: cols };
  var ids = [b.uid, b.from_uid].filter(function (x) { return x; });
  if (ids.length) for (r = data.length - 1; r >= 0; r--) if (ids.indexOf(get(r, 'Booking ID')) >= 0) return { row: r + 2, by: 'booking id', data: data[r], cols: cols };
  var email = b.email.toLowerCase();
  if (email) for (r = data.length - 1; r >= 0; r--) if (get(r, 'Email').trim().toLowerCase() === email) return { row: r + 2, by: 'email', data: data[r], cols: cols };
  return null;
}

function meetingTime_(start) {
  var t = time_(start);
  return t ? Utilities.formatDate(new Date(t), MEETING_TZ, 'EEE MMM d, yyyy h:mm a z') : '';
}

/**
 * Applies one booking event to the lead sheet and logs it. source: 'webhook' logs every event; 'nightly' logs only
 * what it changed. Returns {result, row}.
 */
function applyBooking_(sh, ev, b, source) {
  var nightly = source === 'nightly';
  var key = keyOf_(b);
  var line = { event: b.event, uid: b.uid, verified: nightly ? 'api' : 'yes', source: source, event_at: b.event_at, key: '' };
  var done = function (result, row, applied) {
    if (applied) line.key = key;
    line.result = result;
    line.row = row;
    if (!nightly || applied) logEvent_(ev, line);
    return { result: result, row: row };
  };
  if (b.event === 'PING') return done('ping');
  if (b.event_type_id && b.event_type_id !== CAL_EVENT_TYPE_ID) return done('ignored (other event type)');
  var status = BOOKED[b.event];
  if (!status || !b.uid) return done('logged');
  if (!nightly && seen_(ev, key)) return done('duplicate');

  var found = findRow_(sh, b);
  if (found) {
    var get = function (label) { return found.cols[label] ? found.data[found.cols[label] - 1] : ''; };
    var holds = String(get('Booking ID') || '');
    var mine = holds === b.uid || (b.from_uid && holds === b.from_uid);
    if (nightly && holds === b.uid && String(get('Booked')) === status) return done('unchanged', found.row);
    if (holds && time_(get('Booking updated at')) > time_(b.event_at)) return done('stale (newer event already applied)', found.row);
    if (status === 'Cancelled' && holds && !mine) return done('not applied (row holds another booking)', found.row);
    var c = found.cols;
    sh.getRange(found.row, c['Booked']).setValue(status);
    sh.getRange(found.row, c['Meeting time (LA)']).setValue(meetingTime_(b.start_time));
    sh.getRange(found.row, c['Booking ID']).setValue(cell_(b.uid));
    sh.getRange(found.row, c['Booking updated at']).setValue(b.event_at);
    // the booking's answers: a cell the form left empty is filled, the form's own value is never overwritten
    var fill = function (label, value) {
      if (c[label] && value && String(get(label) == null ? '' : get(label)) === '') sh.getRange(found.row, c[label]).setValue(cell_(value));
    };
    fill('Name', b.name);
    fill('Email', b.email);
    fill('Phone', b.phone);
    fill('Business type', b.business_type);
    fill('Needs help with', b.services);
    fill('Markets', b.markets);
    fill('Notes', b.notes);
    // booking-only columns: always the latest answers (an event without answers keeps the stored ones)
    if (c['Biggest challenge or goal'] && b.goal) sh.getRange(found.row, c['Biggest challenge or goal']).setValue(cell_(b.goal));
    if (c['Booking answers'] && b.answers) sh.getRange(found.row, c['Booking answers']).setValue(cell_(b.answers));
    return done((nightly ? 'fixed (' : 'updated (') + found.by + ')', found.row, true);
  }
  var lead = {
    received_at: new Date().toISOString(),
    id: newLeadId_(),
    name: b.name,
    email: b.email,
    phone: b.phone,
    business_type: b.business_type,
    services: b.services,
    markets: b.markets,
    notes: b.notes,
    goal: b.goal,
    booking_answers: b.answers,
    page: 'cal.com booking page',
    source: 'Booked without form',
    mailed: '',
    booked: status,
    meeting_time: meetingTime_(b.start_time),
    booking_id: b.uid,
    booking_updated: b.event_at,
  };
  var at = appendLead_(sh, lead);
  return done(nightly ? 'fixed (appended)' : 'appended', at, true);
}

/** Every night: the event's bookings from Cal.com (meetings from 14 days ago on), each checked against its row. */
function nightlyCheck() {
  var props = PropertiesService.getScriptProperties();
  var apiKey = props.getProperty('CALCOM_API_KEY');
  if (!apiKey) return;
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sh = sheet_(props);
    var ev = events_(sh.getParent());
    var after = new Date(Date.now() - NIGHTLY_DAYS * 86400000).toISOString();
    var all = [];
    for (var page = 0; page < 10; page++) {
      var url = CAL_API + '?eventTypeId=' + CAL_EVENT_TYPE_ID + '&afterStart=' + encodeURIComponent(after) + '&take=100&skip=' + page * 100;
      var res = UrlFetchApp.fetch(url, {
        method: 'get',
        headers: { Authorization: 'Bearer ' + apiKey, 'cal-api-version': '2024-08-13' },
        muteHttpExceptions: true,
      });
      var code = res.getResponseCode();
      if (code !== 200) {
        logEvent_(ev, { event: 'NIGHTLY', verified: 'api', source: 'nightly', result: 'nightly failed: HTTP ' + code });
        return;
      }
      var body = JSON.parse(res.getContentText());
      var data = (body && body.data) || [];
      all = all.concat(data);
      if (!(body.pagination && body.pagination.hasNextPage) || data.length < 100) break;
    }
    for (var i = 0; i < all.length; i++) {
      var b = fromApi_(all[i]);
      if (b) applyBooking_(sh, ev, b, 'nightly');
    }
  } catch (err) {
    console.error('nightly failed: ' + errText_(err));
  } finally {
    lock.releaseLock();
  }
}

/** A Cal.com API v2 booking as the same event shape the webhook sends; null when there is nothing to record. */
function fromApi_(k) {
  if (!k || !k.uid) return null;
  var event;
  if (k.status === 'accepted') event = k.rescheduledFromUid ? 'BOOKING_RESCHEDULED' : 'BOOKING_CREATED';
  else if (k.status === 'cancelled' || k.status === 'rejected') {
    if (k.rescheduledToUid) return null; // moved: the new booking carries it
    event = 'BOOKING_CANCELLED';
  } else return null;
  var a = (k.attendees && k.attendees[0]) || {};
  var meta = k.metadata || {};
  var r = k.bookingFieldsResponses && typeof k.bookingFieldsResponses === 'object' ? k.bookingFieldsResponses : {};
  return {
    event: event,
    uid: str_(k.uid, 80),
    from_uid: str_(k.rescheduledFromUid, 80),
    start_time: str_(k.start, 40),
    event_at: str_(k.updatedAt || k.createdAt, 40),
    event_type_id: str_(k.eventTypeId, 20),
    email: str_(a.email, 200),
    name: str_(a.name, 120),
    phone: str_(a.phoneNumber || plain_(r.attendeePhoneNumber), 40),
    markets: str_(plain_(r[F_MARKETS]), 300),
    goal: str_(plain_(r[F_GOAL]), 1000),
    business_type: str_(plain_(r[F_BUSINESS]), 120),
    services: str_(plain_(r[F_SERVICES]), 300),
    notes: str_(plain_(r.notes), 3000),
    answers: str_(answersOf_(r), 3000),
    lead_id: str_(meta.leadId, 60),
  };
}

// ---------------------------------------------------------------- email and helpers

function notify_(lead, props) {
  var to = props.getProperty('NOTIFY_TO') || NOTIFY_TO_DEFAULT;
  var oneLine = function (s) { return String(s || '').replace(/[\r\n]+/g, ' ').slice(0, 80); };
  var wizard = lead.source === 'booking-wizard';
  var subject = 'New website lead: ' + oneLine(lead.name) + (lead.company ? ', ' + oneLine(lead.company) : '');
  var lines = [
    wizard
      ? 'A new lead came in through the booking pop-up ("Book a 15-min call") on the Omnikom website. They are picking a time next; their business answers fill in the sheet row.'
      : 'A new lead came in through the Get Started form on the Omnikom website.',
    '',
    'Name: ' + lead.name,
    'Email: ' + lead.email,
    'Phone: ' + (lead.phone || '(none)'),
    'Company: ' + lead.company,
    'Business type: ' + lead.business_type,
    'Needs help with: ' + lead.services,
    'Markets: ' + lead.markets,
    'Notes: ' + (lead.notes || '(none)'),
    'OK to call, text and email: ' + (lead.contact_consent === 'yes' ? 'yes (consent version ' + lead.consent_version + ')' : 'no, reply about the request only'),
    '',
    'Page: ' + (lead.page || ''),
  ];
  var utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
    .filter(function (k) { return lead[k]; })
    .map(function (k) { return k + '=' + lead[k]; });
  if (utm.length) lines.push('Campaign: ' + utm.join(' '));
  lines.push('Lead ID: ' + lead.id, 'Received: ' + lead.received_at, '', 'All leads: ' + SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getUrl());
  lines.push('', 'Reply to this email to answer the lead directly.');
  MailApp.sendEmail({ to: to, subject: subject, body: lines.join('\n'), replyTo: lead.email, name: 'Omnikom website' });
}

/** A value that starts like a formula is stored as text, so a lead cannot run a formula in the sheet. */
function cell_(v) {
  var s = String(v == null ? '' : v);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
