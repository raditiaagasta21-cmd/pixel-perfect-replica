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

## Solar app boundaries

Keep bundled lessons, formulas, and storage helpers in `src/lib`, user-facing solar screens in `src/components/solar`, learning preferences in local storage, and saved plans in IndexedDB; this keeps the learning and planning experience modular and backend-free.

Keep primary navigation and local progress state in `SolarApp`, with focused calculator, planner, learning, project, and bookmark screens; this separates the app shell from each user workflow.

Generate offline caching with `vite-plugin-pwa` and register its service worker through one preview-guarded wrapper; this keeps published installs usable offline without stale editor caches.

Keep Capacitor pointed at the prerendered `dist/client` bundle with no remote server URL; this keeps Android builds self-contained and leaves the browser app independent of native APIs.
