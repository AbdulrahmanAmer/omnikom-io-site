import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/who-we-help/investors";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/who-we-help/investors")({
  head: () => pageHead(PATH),
  component: InvestorsPage,
});

function InvestorsPage() {
  return <ServicePage page={page} />;
}
