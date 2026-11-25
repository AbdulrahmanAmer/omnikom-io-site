import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, type LegalSection } from "@/components/legal-page";
import { createPageMeta } from "@/lib/seo";

// Adapted from the relaunch site's drafted policy (doc/claims-register.md C-28..C-42) to what this site collects.
// A draft for the owner and a lawyer to review; the three details at the end are still to be filled in.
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
      "Questions to Omnikom Advisor. What you type into the Advisor is sent to our AI service provider to write the answer. We do not save the conversation, so please do not type personal or sensitive details into it.",
    ],
  },
  {
    heading: "How We Use Information",
    body: [
      "We use what you send to answer your request, discuss scope, onboarding and commercial terms, and follow up with you about it. If you ticked that box, we may also call, text or email you about Omnikom's services, including with automated technology. You can reply STOP to stop texts, use the unsubscribe link in any email, or tell us any other way. We use Advisor questions only to answer them.",
    ],
  },
  {
    heading: "Who We Share It With",
    body: [
      "We share information only with service providers that help us run the website and the form, such as website hosting and security (including the spam check on the form), our email and spreadsheet tools that store and deliver your request, and the AI service that writes Advisor answers. We may also share it when the law requires.",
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
      "Our website sets no cookies of its own and uses no analytics or advertising trackers. It keeps campaign tags and your Advisor answers in your browser tab for the length of your visit. The spam check on the form, provided by Cloudflare, may use what it needs to tell people from automated traffic. Our Cookie Notice lists each of these.",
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
      "You can ask us to show you the information we hold about you, correct it, delete it, or stop contacting you. Depending on the state where you live, you may have additional privacy rights. Send your request through the Get Started form, say what you need in the notes box, and we will respond.",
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
  head: () => ({
    meta: createPageMeta(
      "Privacy Policy | Omnikom",
      "How Omnikom collects, uses and protects information from visitors and people who contact us, and the choices you have.",
    ),
  }),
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
