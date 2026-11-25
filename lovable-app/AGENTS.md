<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture Decisions

- Store supplied logo variants as CDN asset pointers and use them in the shared shell; derive the local favicon from the same source so branding stays consistent.

- Use a shared marketing shell with separate file-based routes for the six requested pages; this keeps the compact site map consistent and the homepage focused on conversion.
- Keep conversation history and scripted enquiries temporary; AI FAQ requests run through a server-only Gateway boundary, and no flow may imply enquiry delivery.
- Ground AI answers in shared service and pricing data used by the site; this prevents independent FAQ facts drifting from the published pages.
- Use AI Elements and AI SDK UI-message streams for the helper, preserving protocol step markers on follow-up turns; this keeps streaming history compatible.
- Persist only AI access-denial state in a service-only table, not conversations; this prevents automatic replays of blocked requests across restarts.
- Use the assistant's hero variant for the centred homepage, revealing its transcript after the first action; keep other pages on the existing panel variant so the AI and enquiry behaviour stays shared.
