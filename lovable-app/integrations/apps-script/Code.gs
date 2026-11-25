/**
 * Omnikom website leads (version B Get Started form): a Google Apps Script web app owned by amer@omnikom.io.
 *
 * The Pages Function /api/lead (lovable-app/deploy/functions/api/lead.js) POSTs each lead here, urlencoded, with a
 * shared secret. This script stores one Sheet row, then emails the team, and answers JSON:
 *   {"ok":true,"id":"L-…","mailed":true|false}   only after the row is written
 *   {"ok":false,"error":"…"}                        nothing stored
 * The website tells the visitor "sent" only on ok:true.
 *
 * Setup (once, as amer@omnikom.io): run setup() from the editor and accept the permissions. It creates the Sheet
 * "Omnikom website leads" (or reuses SHEET_ID), and copies the shared secret from Secret.gs (kept out of git) into
 * Script Properties. Then deploy as a web app: Execute as "Me", access "Anyone".
 *
 * Script Properties: SHARED_SECRET (required), SHEET_ID (set by setup), NOTIFY_TO (optional, overrides NOTIFY_TO_DEFAULT).
 */

var NOTIFY_TO_DEFAULT = 'hello@omnikom.io'; // owner 2026-11-25 06:36: lead notifications go to hello@omnikom.io (was dave@)
var SHEET_NAME = 'Leads';
var SPREADSHEET_TITLE = 'Omnikom website leads';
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
];
var LIMITS = { name: 120, email: 200, phone: 40, company: 160, contact_consent: 10, consent_version: 20, consent_wording: 1000, business_type: 80, services: 300, markets: 300, notes: 3000, page: 500, referrer: 500, browser: 300, source: 40 };
var EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;

function doPost(e) {
  var p = (e && e.parameter) || {};
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('SHARED_SECRET');
  if (!secret) return reply_({ ok: false, error: 'not-configured' });
  if (!safeEqual_(String(p.secret || ''), secret)) return reply_({ ok: false, error: 'unauthorized' });

  if (p.action === 'health') {
    var sh = sheet_(props);
    return reply_({ ok: true, rows: Math.max(0, sh.getLastRow() - 1) });
  }

  var lead = {};
  for (var i = 0; i < COLUMNS.length; i++) {
    var key = COLUMNS[i][0];
    var max = LIMITS[key] || 200;
    lead[key] = String(p[key] == null ? '' : p[key]).replace(/\u0000/g, '').trim().slice(0, max);
  }
  if (!lead.name || !lead.email || !lead.company) return reply_({ ok: false, error: 'invalid' });
  if (!EMAIL_RE.test(lead.email)) return reply_({ ok: false, error: 'invalid' });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return reply_({ ok: false, error: 'busy' });
  }
  var id, row, sheet;
  try {
    sheet = sheet_(props);
    id = 'L-' + Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMdd-HHmmss') + '-' + Math.floor(Math.random() * 9000 + 1000);
    lead.id = id;
    lead.received_at = lead.received_at || new Date().toISOString();
    lead.mailed = 'pending';
    row = COLUMNS.map(function (c) { return cell_(lead[c[0]]); });
    sheet.appendRow(row);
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
    var last = sheet.getLastRow();
    var idCol = 2, mailedCol = COLUMNS.length;
    if (sheet.getRange(last, idCol).getValue() === id) sheet.getRange(last, mailedCol).setValue(mailed ? 'yes' : 'FAILED');
  } catch (err) {
    console.error('mark failed: ' + (err && err.name));
  }
  return reply_({ ok: true, id: id, mailed: mailed });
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
  }
  return sh;
}

function notify_(lead, props) {
  var to = props.getProperty('NOTIFY_TO') || NOTIFY_TO_DEFAULT;
  var oneLine = function (s) { return String(s || '').replace(/[\r\n]+/g, ' ').slice(0, 80); };
  var subject = 'New website lead: ' + oneLine(lead.name) + (lead.company ? ', ' + oneLine(lead.company) : '');
  var lines = [
    'A new lead came in through the Get Started form on the Omnikom website.',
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
