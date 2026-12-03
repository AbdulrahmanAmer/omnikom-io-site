import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/production-teams";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/production-teams")({
  head: () => pageHead(PATH),
  component: ProductionTeamsPage,
});

function ProductionTeamsPage() {
  return <ServicePage page={page} />;
}
