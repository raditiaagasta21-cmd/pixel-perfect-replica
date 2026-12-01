# Finish Solar Basics and Prepare Android Studio Export

## User experience
- Keep the existing beginner-focused solar lessons, calculators, planner, bookmarks, and local-only data.
- Ensure the app has a self-contained web bundle so the Android app does not depend on the live website.
- Prepare an Android Studio project with the existing Solar Basics identity and icon.

## Technical details
- Prerender the app's single `/` route into the existing `dist/client` output, then verify the HTML, assets, and generated offline worker.
- Add compatible Capacitor core, Android, and CLI packages; configure a local `dist/client` web directory and a provisional app ID (`com.solarbasics.learning`).
- Generate and sync the Android platform project, add repeatable build/sync/open commands, and update the project README and architecture notes.
- Run the existing tests and inspect current build diagnostics; verify the Android project contains the built app. This environment has no Java or Android SDK, so an APK build may need Android Studio on the user's computer.