import { createFileRoute } from "@tanstack/react-router";

import { FounderPage } from "@/components/founder-page";
import { pageHead } from "@/lib/site-seo";

export const Route = createFileRoute("/founder")({
  head: () => pageHead("/founder"),
  component: FounderPage,
});
