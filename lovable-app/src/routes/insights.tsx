import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { insightPages } from "@/lib/insights";
import { pageHead } from "@/lib/site-seo";

const PATH = "/insights";
const page = insightPages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/insights")({
  head: () => pageHead(PATH),
  component: InsightsPage,
});

function InsightsPage() {
  return <ServicePage page={page} />;
}
