# Lead sheet: Google Apps Script (owned by amer@omnikom.io)

`Code.gs` is a web app that receives each Get Started lead from the Pages Function `/api/lead`, writes one row to the
Sheet "Omnikom website leads" (tab "Leads"), then emails the team (dave@omnikom.io for now, owner 2026-11-25; change it
with the Script Property NOTIFY_TO). It answers `{"ok":true,...}` only after the row is written; the website tells the
visitor "sent" only then.

Each row holds the request, the page and campaign tags, and the consent answer: "OK to call, text and email" (yes/no),
the wording version and the exact words the person agreed to. The row's "Received" time is the consent time.

## Set up (once)
1. As amer@omnikom.io, turn on the Apps Script API: https://script.google.com/home/usersettings
2. Push the code with clasp (kept outside this repo, with `Secret.gs` holding the shared secret, never committed),
   run `setup()` once from the editor and accept the permissions. It creates the Sheet and copies the secret into
   Script Properties.
3. Deploy as a web app: execute as "Me", who has access "Anyone". Put its URL in the Pages secret
   `LOVABLE_LEAD_ENDPOINT` and the same secret in `LEAD_SHARED_SECRET`.
4. Send one TEST lead through the preview and check the row and Dave's email.

## Test
`node integrations/apps-script/test-code.mjs` runs Code.gs against stand-ins for the Sheet and Mail services (row
written before ok, wrong secret refused, spreadsheet formulas neutralised, consent columns and email lines).
