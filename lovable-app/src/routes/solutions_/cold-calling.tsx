import { createFileRoute } from "@tanstack/react-router";

import { ServicePage } from "@/components/service-page";
import { servicePages } from "@/lib/service-pages";
import { pageHead } from "@/lib/site-seo";

const PATH = "/solutions/cold-calling";
const page = servicePages.find((p) => p.path === PATH)!;

export const Route = createFileRoute("/solutions_/cold-calling")({
  head: () => pageHead(PATH),
  component: ColdCallingPage,
});

function ColdCallingPage() {
  return <ServicePage page={page} />;
}
