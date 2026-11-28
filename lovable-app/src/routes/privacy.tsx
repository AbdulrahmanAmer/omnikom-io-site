import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, type LegalSection } from "@/components/legal-page";
import { pageHead } from "@/lib/site-seo";

// Adapted from the relaunch site's drafted policy (doc/claims-register.md C-28..C-42) to what this site collects.
// A draft for the owner and a lawyer to review; the three details at the end are still to be filled in.
// Booking (2026-11-26): the fields are event 8069806's booking fields (read from the Cal.com API v2 that day); the email and
// request number are the prefill sent by src/lib/booking.ts; the webhook copies them to the lead sheet (deploy/lib/cal-webhook.js).
const sections: LegalSection[] = [
  {
    heading: "Who This Policy Covers",
    body: [
      "This policy applies to visitors to omnikom.io and to people who send us a request through the Get Started form or ask Omnikom Advisor a question. It is written for the United States and in English only.",
      "Omnikom provides managed real estate production support to agent teams, brokerages, investors and acquisition companies, and wholesalers. This website is where those businesses learn about the service and contact us.",
    ],
  },
  {
    heading: "Information We Collect",
    body: [
      "What you give us. When you use the Get Started form we receive your name, work email, phone number, company or team name, the kind of real estate business you run, the services you are interested in, your markets, and anything you write in the notes box. If you tick the box that lets us call, text and email you, we also keep the exact words you agreed to, their version and the time.",
      "Information sent by your browser. When you submit the form we also receive the page you were on, any campaign tags in the link you came from, your browser type, the referring page, and the time of the request. We also receive your network address, which is used to protect the form from abuse and is not stored with your request.",
      "When you book a call. Our booking calendar is provided by Cal.com. When you book, you give your name, your phone number, your biggest challenge or goal, the kind of real estate business you run, the services you are interested in, your markets, any notes, and the time you pick; if you came from the Get Started form, your email and request number are passed along so we can match the booking to your request. Cal.com sends us these details, and any later change or cancellation, and we keep them with your request.",
      'Questions to Omnikom Advisor. The Advisor answers inside your browser from the information on this site. What you type is not saved in full and is not sent to anyone else; when a chat ends, your browser sends us only the short report described under "Our chat assistant" below. If you choose to continue from the Advisor to the Get Started form, the details you gave it (such as your business type, markets or number of callers) fill in the form for you, and they reach us only if you send the form.',
    ],
  },
  {
    heading: "Our chat assistant",
    body: [
      "The chat assistant on this site is automated and runs in your browser. It does not ask for your email or phone number; please do not type personal details into it. When a chat ends, your browser sends us a short report: counts of how the chat went and the questions it could not answer. Email addresses, phone numbers, long runs of digits and the name you gave are removed in your browser before the report is sent. We keep these reports for 30 days and use them only to improve the assistant's answers. If your browser sends a Global Privacy Control signal, no report is sent.",
    ],
  },
  {
    heading: "How We Use Information",
    body: [
      "We use what you send to answer your request, discuss scope, onboarding and commercial terms, and follow up with you about it. If you ticked that box, we may also call, text or email you about Omnikom's services, including with automated technology. You can reply STOP to stop texts, use the unsubscribe link in any email, or tell us any other way. Advisor questions are answered in your browser; the short chat report described under \"Our chat assistant\" is used only to improve the assistant's answers.",
    ],
  },
  {
    heading: "Who We Share It With",
    body: [
      "We share information only with service providers that help us run the website and the form, such as website hosting and security (including the spam check on the form), our booking calendar (Cal.com) for the calls you book, and our email and spreadsheet tools that store and deliver your request. We may also share it when the law requires.",
      "We do not sell personal information.",
    ],
  },
  {
    heading: "Information About Property Owners",
    body: [
      "Our callers contact property owners on behalf of our clients. The records used for that work come through the agreed data workflow, and every list must satisfy the applicable consent, privacy, suppression, and outreach policies before use. Owners can ask us to stop contacting them at any time.",
    ],
  },
  {
    heading: "Cookies and Similar Technology",
    body: [
      "Our website sets no cookies of its own and uses no advertising trackers. It keeps campaign tags and your Advisor answers in your browser tab for the length of your visit. The spam check on the form, provided by Cloudflare, may use what it needs to tell people from automated traffic. Cloudflare Web Analytics counts page views and visitors without cookies. The booking calendar loads from Cal.com only when you click a booking button, and Cal.com may then set a strictly necessary security cookie. Our Cookie Notice lists each of these.",
    ],
  },
  {
    heading: "How Long We Keep It",
    body: [
      "We keep form requests only for as long as we need them to handle your request and any business that follows from it, and then delete them.",
    ],
  },
  {
    heading: "How We Protect It",
    body: [
      "We use reasonable technical and organizational measures to protect information, but no system is perfectly secure.",
    ],
  },
  {
    heading: "Your Choices and Rights",
    body: [
      "You can ask us to show you the information we hold about you, correct it, delete it, or stop contacting you. Depending on the state where you live, you may have additional privacy rights. Send your request through the Get Started form (say what you need in the notes box) or email hello@omnikom.io, and we will respond.",
    ],
  },
  {
    heading: "Children",
    body: [
      "This website is for business users. It is not directed to children under thirteen and we do not knowingly collect their information.",
    ],
  },
  {
    heading: "Changes to This Policy",
    body: ["We may update this policy. The effective date tells you when it last changed."],
  },
];

export const Route = createFileRoute("/privacy")({
  head: () => pageHead("/privacy"),
  component: () => (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="This policy explains what information Omnikom collects through this website, the Get Started form and Omnikom Advisor, how we use it, and the choices you have."
      sections={sections}
      toConfirm={[
        "Effective date: to be confirmed",
        "Legal entity name and mailing address: to be confirmed",
        "Retention period: to be confirmed",
      ]}
    />
  ),
});
