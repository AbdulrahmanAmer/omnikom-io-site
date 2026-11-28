import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/site-seo";

// DRAFT for the owner and a lawyer (site-legal skill, 2026-11-25). Every statement about what the site stores or loads
// is checked by deploy/e2e-form.mjs step A7 (cookies, browser storage, outside hosts); change both together.
// Sources: Google Fonts privacy FAQ https://developers.google.com/fonts/faq/privacy ; Cloudflare Cookie Policy
// https://www.cloudflare.com/cookie-policy/ and Turnstile Privacy Addendum https://www.cloudflare.com/turnstile-privacy-policy/
// (read 2026-11-25). Cloudflare Web Analytics (added by the omnikom.io zone, not by this build): "does not use any client-side
// state, such as cookies or localStorage, to collect usage metrics" https://www.cloudflare.com/web-analytics/ ; "does not collect or
// use your visitors' personal data" https://developers.cloudflare.com/web-analytics/about/ (both read 2026-11-25).
// Cal.com (2026-11-26, measured in a real browser for the booking button): no Cal.com request before a click; after the popup
// opens the only cookie is __cf_bm on .cal.com. The 30-minute life is from the Cloudflare Cookie Policy cited above. Cal.com's own
// privacy policy (https://cal.com/privacy) was not re-read for this line: the lawyer should check it.
const sections: LegalSection[] = [
  {
    heading: "The Short Version",
    body: [
      "Omnikom's website sets no cookies of its own and uses no advertising trackers. Nothing on it follows you across other websites, which is why there is no cookie banner.",
    ],
  },
  {
    heading: "What the Website Keeps in Your Browser",
    body: [
      "Campaign tags. If you arrive through a link with campaign tags (such as utm_source), the site keeps them so your request shows how you found us.",
      "Omnikom Advisor answers. When you continue from the Advisor to the Get Started form, the details you gave it (such as your business type, markets or number of callers) are kept in this browser tab so they can fill in the form for you.",
      "Scroll positions. The site remembers how far down each page you were, so the Back button takes you to the same place.",
      "All three are kept in your browser tab's session storage, not in cookies, and are cleared when you close the tab.",
    ],
  },
  {
    heading: "Outside Services the Website Loads",
    body: [
      "Google Fonts. The site's typefaces load from Google's servers, so Google receives your network address, the page address and your browser's standard details. Google says its Fonts service does not set cookies.",
      "Cloudflare. Cloudflare hosts the website and runs the spam check on the Get Started form, which loads once you start filling in the form. To tell people from automated traffic, Cloudflare may set strictly necessary cookies, as described in its Cookie Policy and its Turnstile Privacy Addendum.",
      "Cloudflare Web Analytics. To count page views and visitors, the site loads a script from Cloudflare, which says Web Analytics uses no cookies or local storage to collect these counts and does not collect or use visitors' personal data.",
      'Cal.com. The booking calendar behind the "Book a 15-min call" and "Pick a time now" buttons comes from Cal.com, and nothing from Cal.com loads until you click one. Once the calendar opens, Cal.com receives your network address, your browser\'s standard details and what you enter, and Cloudflare, which protects Cal.com, may set a strictly necessary cookie named __cf_bm on cal.com to tell people from automated traffic. Cloudflare\'s Cookie Policy says it expires after 30 minutes.',
      'Omnikom Advisor. The Advisor answers inside your browser and loads nothing from outside services. What you type is not saved in full; when a chat ends, your browser sends us only the short report described under "Our chat assistant" in our Privacy Policy, and none if your browser sends a Global Privacy Control signal.',
    ],
  },
  {
    heading: "Your Choices",
    body: [
      "You can block or delete cookies and site data in your browser settings. If you block Cloudflare's cookies, the spam check may not work, and then the Get Started form cannot be sent; the booking calendar may not open either, and you can still reach us through the form or by email.",
      "The website does not track you across other sites, so it does not change anything when your browser sends a Do Not Track signal.",
    ],
  },
  {
    heading: "Changes to This Notice",
    body: [
      "We will update this notice when the website adds or removes a service listed here. The effective date tells you when it last changed.",
    ],
  },
];

export const Route = createFileRoute("/cookies")({
  head: () => pageHead("/cookies"),
  component: () => (
    <LegalPage
      eyebrow="Legal"
      title="Cookie Notice"
      intro="This notice explains what Omnikom's website keeps in your browser and which outside services it loads."
      sections={sections}
      toConfirm={["Effective date: to be confirmed"]}
    />
  ),
});
