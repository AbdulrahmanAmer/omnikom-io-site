import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/site-helper")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleSiteHelper } = await import("@/lib/site-helper.server");
        return handleSiteHelper(request);
      },
    },
  },
});
