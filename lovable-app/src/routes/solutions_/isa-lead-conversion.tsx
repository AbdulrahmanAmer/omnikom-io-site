import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/solutions/isa-lead-conversion";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/solutions_/isa-lead-conversion")({
  head: () => pageHead(PATH),
  component: IsaLeadConversionPage,
});

function IsaLeadConversionPage() {
  return <ServicePage page={page} />;
}
