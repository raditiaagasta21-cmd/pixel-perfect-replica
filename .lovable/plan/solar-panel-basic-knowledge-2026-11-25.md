# Solar Panel Basic Knowledge

Build the uploaded brief into a mobile-first, offline-friendly solar learning and planning app at `/`.

## User experience
- Replace the template page with a compact home dashboard and five persistent destinations: Home, Learn, Calculators, Projects, and Bookmarks; place Settings on Home.
- Add substantive beginner lessons, component and system guides, safety notes, and four guided projects with locally bundled diagrams and short knowledge checks.
- Implement the six requested calculators with editable, validated inputs, results, explanations, and reset actions; label estimates as preliminary.
- Add a saved system planner with appliance inputs, estimates, compatibility cautions, budget checklist, and local save/rename/delete plus JSON import/export.
- Persist preferences, bookmarks, quiz progress, and plans locally, and provide a PWA/offline shell with no external runtime dependencies.

## Technical approach
- Keep the app in the existing TanStack Start route and use a focused local content/calculation module with browser storage and IndexedDB.
- Define the engineering-inspired green/yellow palette and typography as semantic tokens in `src/styles.css`.
- Add the web manifest and a same-origin service worker for the installable offline experience; register it client-side only.
- Keep calculations independent and test concrete formulas/validation in the existing test setup.
- Record the new app structure in `AGENTS.md`; do not add a backend or external services.

## Verification
- Run relevant calculation tests, inspect the latest build log, and exercise the core mobile flows in the preview, including calculator results and saved local plans.
