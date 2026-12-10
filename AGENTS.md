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

## Application structure

- Keep this module frontend-only; hydrate saved drafts, published selections, and publish history from demo LocalStorage after mount, never create backend services.
- Store sample catalog data separately from pure selection rules; shared rules keep management and storefront preview consistent and directly testable.
- Use the index route for the dedicated management page and dialogs for the sample catalog and storefront preview; this preserves a single focused admin module.
- Keep catalog filtering and dependent category options in pure shared rules, and the selection interface in a focused dialog component; this makes advanced filtering and capacity behavior directly testable without backend services.
- Store the official hierarchy independently of sample products and derive category options from its parent IDs; empty catalog branches must remain selectable without inventing descendants.
- Classify sample products only with official category paths and leave unmatched samples uncategorized; preserve product IDs and selections when taxonomy changes.
- Keep selected-product controls in a focused component and use shared immutable ID-only rules for removal and ordering; catalog records must never be mutated.
- Keep draft preview separate from the published storefront; save establishes a reset checkpoint, while explicit confirmed publishing updates the storefront and activity history.

- Keep daily update transitions and storage validation in pure rules with a focused browser hook; this makes unlimited manual publishing and corrupt-storage recovery directly testable.
