import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/solutions/transaction-coordination";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/solutions_/transaction-coordination")({
  head: () => pageHead(PATH),
  component: TransactionCoordinationPage,
});

function TransactionCoordinationPage() {
  return <ServicePage page={page} />;
}
