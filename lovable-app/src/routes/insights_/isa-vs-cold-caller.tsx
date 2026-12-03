import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { insightPages } from "@/lib/insights";
import { pageHead } from "@/lib/site-seo";

const PATH = "/insights/isa-vs-cold-caller";
const page = insightPages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/insights_/isa-vs-cold-caller")({
  head: () => pageHead(PATH),
  component: IsaVsColdCallerPage,
});

function IsaVsColdCallerPage() {
  return <ServicePage page={page} />;
}
