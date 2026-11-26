# Lead sheet: Google Apps Script (owned by amer@omnikom.io)

`Code.gs` is a web app that receives each Get Started lead from the Pages Function `/api/lead`, writes one row to the
Sheet "Omnikom website leads" (tab "Leads"), then emails the team (hello@omnikom.io, owner 2026-11-25 06:36; change it
with the Script Property NOTIFY_TO). It answers `{"ok":true,...}` only after the row is written; the website tells the
visitor "sent" only then.

Each row holds the request, the page and campaign tags, and the consent answer: "OK to call, text and email" (yes/no),
the wording version and the exact words the person agreed to. The row's "Received" time is the consent time.

## Bookings (Cal.com)

The last four columns say whether the person booked the 15-minute call: **Booked** (No / Yes / Rescheduled /
Cancelled), **Meeting time (LA)**, **Booking ID** and **Booking updated at**. Every new row starts with Booked = No.
The Pages Function `/api/cal-webhook` checks Cal.com's signature and forwards each booking event here
(`action=booking`). The row is found by the lead id the thank-you link carries, then by the booking id, then by the
email (any case); a booking with no row gets a new row marked "Booked without form". The same event twice changes
nothing, and an older event cannot undo a newer one. Every webhook, signed or not, gets a line in the tab
`Booking log` (called `booking-events` before 2026-11-26; `events_` renames it) (unsigned ones at most 50 a day). `styleSheet()` (run from the editor; `setupBooking` runs it too) puts Leads first with a green tab and Booking log second with a grey one, styles and filters both headers, freezes up to the Name column, and colours Leads rows by Booked (Yes green, Rescheduled yellow, Cancelled red, "Booked without form" blue) with conditional rules; running it again replaces them. `nightlyCheck()` runs each night, asks Cal.com (API v2, Script
Property `CALCOM_API_KEY`) for the event's bookings from 14 days ago on, and fixes and logs any row a webhook missed.

## Set up (once)

1. As amer@omnikom.io, turn on the Apps Script API: https://script.google.com/home/usersettings
2. Push the code with clasp (kept outside this repo, with `Secret.gs` holding the shared secret, never committed),
   run `setup()` once from the editor and accept the permissions. It creates the Sheet and copies the secret into
   Script Properties.
3. Deploy as a web app: execute as "Me", who has access "Anyone". Put its URL in the Pages secret
   `LOVABLE_LEAD_ENDPOINT` and the same secret in `LEAD_SHARED_SECRET`.
4. Send one TEST lead through the preview and check the row and Dave's email.
5. Bookings: push this version, run `setupBooking()` once from the editor and accept the new permissions (connect
   to an external service, run on a schedule). Then Deploy > Manage deployments > edit the web app > Version: New
   version > Deploy, so the URL stays the same. Add the Script Property `CALCOM_API_KEY` for the nightly check.

## Test

`node integrations/apps-script/test-code.mjs` runs Code.gs against stand-ins for the Sheet, Mail, UrlFetch and trigger
services (row written before ok, wrong secret refused, spreadsheet formulas neutralised, consent columns and email
lines, booking matching, repeats, cancels, reschedules, the log tab and the nightly check).
