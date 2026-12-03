import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/who-we-help/real-estate-teams";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/who-we-help/real-estate-teams")({
  head: () => pageHead(PATH),
  component: RealEstateTeamsPage,
});

function RealEstateTeamsPage() {
  return <ServicePage page={page} />;
}
