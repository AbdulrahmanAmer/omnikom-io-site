import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { insightPages } from "@/lib/insights";
import { pageHead } from "@/lib/site-seo";

const PATH = "/insights/real-estate-transaction-coordinator";
const page = insightPages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/insights_/real-estate-transaction-coordinator")({
  head: () => pageHead(PATH),
  component: RealEstateTransactionCoordinatorPage,
});

function RealEstateTransactionCoordinatorPage() {
  return <ServicePage page={page} />;
}
