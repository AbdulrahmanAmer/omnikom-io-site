import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { insightPages } from "@/lib/insights";
import { pageHead } from "@/lib/site-seo";

const PATH = "/insights/real-estate-team-marketing-support";
const page = insightPages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/insights_/real-estate-team-marketing-support")({
  head: () => pageHead(PATH),
  component: RealEstateTeamMarketingSupportPage,
});

function RealEstateTeamMarketingSupportPage() {
  return <ServicePage page={page} />;
}
