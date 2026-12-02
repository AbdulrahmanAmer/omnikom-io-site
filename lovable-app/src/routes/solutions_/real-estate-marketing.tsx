import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/solutions/real-estate-marketing";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/solutions_/real-estate-marketing")({
  head: () => pageHead(PATH),
  component: RealEstateMarketingPage,
});

function RealEstateMarketingPage() {
  return <ServicePage page={page} />;
}
