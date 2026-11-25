import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, type LegalSection } from "@/components/legal-page";
import { createPageMeta } from "@/lib/seo";

// Adapted from the relaunch site's drafted terms to this site's services. A draft for the owner and a lawyer to review.
const sections: LegalSection[] = [
  {
    heading: "Using This Website",
    body: [
      "By using this website you agree to these terms. If you do not agree, please do not use it.",
    ],
  },
  {
    heading: "Acceptable Use",
    body: [
      "Use the site, the Get Started form and Omnikom Advisor honestly. Do not send false information, try to disrupt or test the security of the site, collect information from it by automated means, or use it for anything unlawful.",
    ],
  },
  {
    heading: "The Site Is Not an Offer",
    body: [
      "Service terms, data definitions, operating hours, and legal requirements are governed by the service agreement. All prices in USD.",
      "Descriptions of the service on this site are general. Scope, start dates and commercial terms are confirmed with you before activation.",
    ],
  },
  {
    heading: "What the Service Is",
    body: [
      "Omnikom provides managed real estate production support: seller prospecting calls, lead follow-up, marketing execution and transaction administration, as described on this site. Clients keep their CRM, records, customer relationships, negotiations, offers and final decisions, and licensed or restricted work stays with authorized professionals.",
    ],
  },
  {
    heading: "Omnikom Advisor",
    body: [
      "Omnikom Advisor gives general answers drawn from the pricing and service information on this site. It can make mistakes and does not make offers or commitments. The service agreement governs.",
    ],
  },
  {
    heading: "No Guarantees",
    body: [
      "Omnikom does not guarantee a specific number of leads, appointments, signed contracts, sales or profits.",
    ],
  },
  {
    heading: "Client Responsibilities",
    body: [
      "Clients remain responsible for their own licensed or transactional work, for the follow-up on every opportunity, and for lawful use of the information they receive.",
    ],
  },
  {
    heading: "Our Content",
    body: [
      "The text, design and materials on this site belong to Omnikom or its licensors. You may view them for your own business evaluation but may not copy or republish them without permission.",
    ],
  },
  {
    heading: "Disclaimers and Liability",
    body: [
      "The site is provided as is. To the extent the law allows, Omnikom is not liable for losses that come from using the site or relying on its general descriptions.",
    ],
  },
  {
    heading: "Changes",
    body: [
      "We may update these terms. Continued use of the site after an update means you accept it.",
    ],
  },
];

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: createPageMeta(
      "Terms | Omnikom",
      "The terms that cover your use of omnikom.io, the Get Started form and Omnikom Advisor.",
    ),
  }),
  component: () => (
    <LegalPage
      eyebrow="Legal"
      title="Terms"
      intro="These terms cover your use of omnikom.io. They are not the terms of the service itself, which are set out in a service agreement."
      sections={sections}
      toConfirm={[
        "Effective date: to be confirmed",
        "Legal entity name and mailing address: to be confirmed",
        "Governing-law state: to be confirmed",
      ]}
    />
  ),
});
