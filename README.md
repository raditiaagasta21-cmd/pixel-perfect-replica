# Solar Panel Basic Knowledge

A beginner-friendly solar learning and planning app. Lessons, calculators, bookmarks, learning progress, and saved plans stay on this device.

## Run the web app

Install dependencies with Bun, then start the local preview:

```sh
bun install
bun run dev
```

## Open the Android project

Install Android Studio and its Android SDK first. The web app is bundled into the native project, so the Android app does not depend on the hosted website.

```sh
bun install
bun run android:sync
bun run android:open
```

The Android Studio project is in `android/`. After web changes, run `bun run android:sync` again before opening or running the project. The app ID is currently `com.solarbasics.learning` and can be changed before publishing.

This workspace does not include Java or the Android SDK, so create and run APKs from Android Studio on a machine with those tools installed.
