> **DRAFT - not legal advice.** Written by the site-legal skill on 2026-11-25 for [MISSING: business.legal_name - What is the exact legal name of the business, as registered with the state?] (public name Omnikom) from the facts in this file's Review notes (no facts.json yet). A licensed lawyer must read and approve it before it is published. Remove this box and the "Review notes" section only after that approval.

# Get Started form: consent wording (version B)

Live on the preview in `lovable-app/src/components/get-started-form.tsx`; the words are kept in one place,
`lovable-app/deploy/lib/consent.js` (version `2026-11-25`). Each lead that ticks the box is stored with the version and these
exact words (Sheet columns "OK to call, text and email", "Consent version", "Consent wording"). A change of wording is a new
version, never an edit in place.

## Notice at collection (under the button, always shown)
CEO build brief, Get Started "Consent note", used word for word:

> By submitting, you agree to be contacted about your request through the information you provided. See our Privacy Policy.

## The one tick box (owner 2026-11-25 03:59: "one checkbox ... they agree to [us] contacting them by any means")
Unticked by default. Sending the form does not depend on it: without the tick, Omnikom answers the request itself and
nothing more.[^us-tcpa-pewc]

Stored text:

> Yes, Omnikom may contact me about my request and its services by phone call, text message and email, at the phone number and email I entered, including with automated technology.[^us-tcpa-pewc][^us-tcpa-texts-are-calls][^us-tcpa-one-to-one] Agreeing is not a condition of buying anything.[^us-tcpa-pewc] Message and data rates may apply.[^us-ctia-messaging] Reply STOP to stop texts, or unsubscribe from any email.[^us-tcpa-revocation][^us-canspam] See our Privacy Policy and Terms.

"Privacy Policy" links to /privacy, "Terms" to /terms. Signing is the tick plus the "Request My Team Plan" button
[CHECK: lawyer confirms an electronic tick box is enough].

## Button text
"Request My Team Plan" (unchanged). Agreement lives in the tick box, never on the button.

## Why one box and not required
- The owner asked for one light box that covers calls, texts and email. One box is kept; the skill's usual separate
  marketing-email box is folded into it at his request [CHECK: lawyer accepts one combined box].
- It is optional because consent to automated calls and texts must be given freely, and the skill's rule is that it is
  never a condition of sending the form. A required box would also cost form completions.

## Review notes (remove before publishing)
- **Facts this page relied on:** after_form.calls, texts, marketing_email = yes (owner message 2026-11-25 03:59, "contacting
  them by any means"); form fields name, work email, phone number (both CEO docs list Phone Number as required), company,
  business type, services, markets, notes.
- **Open questions:**
  - [CHECK: after_form.automated_dialing_or_texting_platform - Will follow-up calls or texts go through a dialer or texting platform? The line says "including with automated technology" to cover it; drop those words if every call and text is dialled and typed by hand.]
  - [CHECK: after_form.who_contacts - Is it Omnikom's own team (Dave for now) who calls and texts, never a partner?]
  - [CHECK: after_form.stop_keyword_works - Does replying STOP stop texts automatically in the texting tool? It must be honored within 10 business days either way.]
  - [MISSING: after_form.text_sender_number - Which number will texts come from?]
  - [MISSING: after_form.help_keyword_works - Does replying HELP get an automatic reply? Until it does, the line leaves "Reply HELP for help" out.]
  - [MISSING: privacy_contact.mailing_address - The postal address every marketing email must carry.]
  - [MISSING: business.legal_name]
- **Operating notes (not page text):** no calls or texts before 8 a.m. or after 9 p.m. in the person's local time; check the
  National Do Not Call Registry unless the person's consent or inquiry covers the call.[^us-tcpa-hours-dnc] Leads who left the box
  unticked get a reply about their request only.
- **Sources:**

[^us-tcpa-pewc]: US-TCPA-PEWC - 47 CFR 64.1200 (a)(2), (a)(3), (f)(9), https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-47?part=64&section=64.1200 (read 2026-11-21, site-legal references) - CONFIRMED.
[^us-tcpa-texts-are-calls]: US-TCPA-TEXTS-ARE-CALLS - FCC 23-107 para. 5 and 8, https://docs.fcc.gov/public/attachments/FCC-23-107A1.txt (read 2026-11-21) - CONFIRMED.
[^us-tcpa-one-to-one]: US-TCPA-ONE-TO-ONE - 11th Cir. No. 24-10277 and FCC DA 25-621, https://docs.fcc.gov/public/attachments/DA-25-621A1.txt (read 2026-11-21) - CONFIRMED. The line names only Omnikom.
[^us-tcpa-revocation]: US-TCPA-REVOCATION - 47 CFR 64.1200 (a)(10); FCC 26-67, https://docs.fcc.gov/public/attachments/FCC-26-67A1.txt (read 2026-11-21) - CONFIRMED; FCC 26-67's effective date (2026-11-25 by calculation) UNCONFIRMED as a stated date.
[^us-ctia-messaging]: US-CTIA-MESSAGING - CTIA Messaging Principles and Best Practices sec. 5.1.1, 5.1.2.1, https://api.ctia.org/wp-content/uploads/2023/05/230523-CTIA-Messaging-Principles-and-Best-Practices-FINAL.pdf (read 2026-11-21) - an industry code of the carriers, NOT a law.
[^us-canspam]: US-CANSPAM - https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business (read 2026-11-21) - CONFIRMED.
[^us-tcpa-hours-dnc]: US-TCPA-HOURS-DNC - 47 CFR 64.1200 (c)(1), (c)(2) (read 2026-11-21) - CONFIRMED.
