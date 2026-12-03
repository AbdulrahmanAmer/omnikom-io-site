import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/who-we-help/wholesalers";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/who-we-help/wholesalers")({
  head: () => pageHead(PATH),
  component: WholesalersPage,
});

function WholesalersPage() {
  return <ServicePage page={page} />;
}
