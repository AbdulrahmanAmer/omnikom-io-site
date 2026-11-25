import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, type LegalSection } from "@/components/legal-page";
import { createPageMeta } from "@/lib/seo";

// DRAFT for the owner and a lawyer (site-legal skill, 2026-11-25). Every statement about what the site stores or loads
// is checked by deploy/e2e-form.mjs step A7 (cookies, browser storage, outside hosts); change both together.
// Sources: Google Fonts privacy FAQ https://developers.google.com/fonts/faq/privacy ; Cloudflare Cookie Policy
// https://www.cloudflare.com/cookie-policy/ and Turnstile Privacy Addendum https://www.cloudflare.com/turnstile-privacy-policy/
// (read 2026-11-25).
const sections: LegalSection[] = [
  {
    heading: "The Short Version",
    body: [
      "Omnikom's website sets no cookies of its own and uses no analytics or advertising trackers. Nothing on it follows you across other websites, which is why there is no cookie banner.",
    ],
  },
  {
    heading: "What the Website Keeps in Your Browser",
    body: [
      "Campaign tags. If you arrive through a link with campaign tags (such as utm_source), the site keeps them so your request shows how you found us.",
      "Omnikom Advisor answers. If you answer the Advisor's guided questions, your answers are kept so they can fill in the Get Started form for you.",
      "Scroll positions. The site remembers how far down each page you were, so the Back button takes you to the same place.",
      "All three are kept in your browser tab's session storage, not in cookies, and are cleared when you close the tab.",
    ],
  },
  {
    heading: "Outside Services the Website Loads",
    body: [
      "Google Fonts. The site's typefaces load from Google's servers, so Google receives your network address, the page address and your browser's standard details. Google says its Fonts service does not set cookies.",
      "Cloudflare. Cloudflare hosts the website and runs the spam check on the Get Started form, which loads once you start filling in the form. To tell people from automated traffic, Cloudflare may set strictly necessary cookies, as described in its Cookie Policy and its Turnstile Privacy Addendum.",
      "Omnikom Advisor. Questions you type go through our own server to the AI service that writes the answer. Your browser does not load anything from that service.",
    ],
  },
  {
    heading: "Your Choices",
    body: [
      "You can block or delete cookies and site data in your browser settings. If you block Cloudflare's cookies, the spam check may not work, and then the Get Started form cannot be sent.",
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
  head: () => ({
    meta: createPageMeta(
      "Cookie Notice | Omnikom",
      "What Omnikom's website keeps in your browser, which outside services it loads, and the choices you have.",
    ),
  }),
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
