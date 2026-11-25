/* The words beside the one consent tick box on the Get Started form. Each lead that ticks it is stored with the version
   and these exact words, as the record of what the person agreed to.
   A change of wording is a NEW version (add a key and point CONSENT_VERSION at it), never an edit in place.
   DRAFT (2026-11-25): needs the owner's sign-off and a lawyer's read before omnikom.io. */
export const CONSENT_VERSION = "2026-11-25";
export const CONSENT_TEXTS = {
  "2026-11-25":
    "Yes, Omnikom may contact me about my request and its services by phone call, text message and email, at the phone number and email I entered, including with automated technology. Agreeing is not a condition of buying anything. Message and data rates may apply. Reply STOP to stop texts, or unsubscribe from any email. See our Privacy Policy and Terms.",
};
export const CONSENT_TEXT = CONSENT_TEXTS[CONSENT_VERSION];
