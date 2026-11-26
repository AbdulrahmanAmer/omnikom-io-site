import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { pageHead } from "@/lib/site-seo";

/** Placeholder until the founder's story is written (head 17:12): robots noindex, kept out of the sitemap,
 *  llms.txt and the header nav; only the footer links it. */
export const Route = createFileRoute("/founder")({
  head: () => pageHead("/founder"),
  component: FounderPage,
});

function FounderPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Meet our founder"
        title="Our founder's story is coming soon"
        line="This page is being built. Check back soon."
      />
    </SiteShell>
  );
}
