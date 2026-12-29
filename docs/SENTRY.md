# Sentry – error tracking i Wean Nicotine

Purpose:

- Explain how Sentry is configured and how to verify it in builds

Audience:

- Maintainers handling diagnostics and release verification
- LLMs assisting with build or monitoring setup

Source of truth:

- Runtime behavior in [`lib/sentry.ts`](../lib/sentry.ts)
- Build-time environment handling in [`app.config.js`](../app.config.js)

Related files:

- [`app/_layout.tsx`](../app/_layout.tsx)
- [`hooks/useAppInitialize.ts`](../hooks/useAppInitialize.ts)
- [`docs/PRIVACY_APP_STORE.md`](./PRIVACY_APP_STORE.md)

Update when:

- DSN handling changes
- Build workflow changes
- Sentry SDK behavior or project policy changes

---

## Architecture

Sentry is configured in three layers:

1. **`initSentry()`** — called at module level in `app/_layout.tsx` before first render
2. **`Sentry.wrap()`** — wraps the root `RootLayout` component for native crash capture
3. **`Sentry.ErrorBoundary`** — wraps the React tree for JS error fallback UI

### Integrations

- **Default integrations** are enabled (ANR detection, app start timing, native crash handling). **Screenshots are NOT attached** — `attachScreenshot` defaults to `false` and we do not enable it, so no screen capture of a health app ever leaves the device. **Session Replay is off** too.
- **`reactNavigationIntegration`** tracks screen transitions via Expo Router's navigation container
  - `enableTimeToInitialDisplay: true` measures render time per screen
- **`tracesSampleRate`**: 20% in production (was 10% in v1.0)

### Privacy hardening

- **`sendDefaultPii: false`** is set explicitly. Sentry will not auto-collect IP, cookies, headers, or other request metadata.
- **`beforeSend` PII scrubber** strips known sensitive keys from `event.extra` before transmission. The list lives in `PII_KEYS` in `lib/sentry.ts` and covers: baseline, pricePerCan, currency, triggers, trigger, raw, pouchesUsedToday, cravingsResistedToday, dailyAllowance, currentDailyAllowance, weeklyReductionPercent, logEntries, userPlan, taperSettings.
- **`beforeBreadcrumb` scrubber** (`scrubBreadcrumb` in `lib/sentry.ts`) sanitizes breadcrumbs, which are a _separate_ path from `event.extra`. Touch breadcrumbs (`ui.click`) label taps by `accessibilityLabel` — and trigger chips are labelled with the trigger name — so the label text and data payload are stripped; `console` breadcrumb messages are stripped too. Navigation breadcrumbs (route names) are kept. Without this, a tap on a "Stress" trigger chip would ride along on the next crash report.
- Callers of `captureError(err, extra)` **must not** pass user values in `extra`. Pass only technical strings (`context`, `screen`, `operation`). The scrubbers are defense-in-depth, not a license to be sloppy.
- Tests for the scrubber live in [`lib/__tests__/sentry-scrubber.test.ts`](../lib/__tests__/sentry-scrubber.test.ts) — extend them when `PII_KEYS` changes.

### Error capture coverage

All catch blocks in the app report to Sentry in production:

| File                                    | Context                                               |
| --------------------------------------- | ----------------------------------------------------- |
| `app/_layout.tsx`                       | ErrorBoundary (automatic)                             |
| `app/index.tsx`                         | App routing                                           |
| `app/(tabs)/home.tsx`                   | Load data, log pouch, log craving                     |
| `app/(tabs)/progress.tsx`               | Load progress data                                    |
| `app/(tabs)/settings/index.tsx`         | Load data, notification status, toggle checkin        |
| `app/(tabs)/settings/notifications.tsx` | Load status, toggle checkin, toggle trigger reminders |
| `app/(tabs)/settings/reset-taper.tsx`   | Start over + data verification                        |
| `app/(onboarding)/index.tsx`            | Onboarding routing                                    |
| `app/(onboarding)/triggers.tsx`         | Complete onboarding                                   |
| `hooks/useAppInitialize.ts`             | App initialization                                    |
| `lib/analytics.ts`                      | Log event, get events, clear old, delete all          |
| `lib/notifications.ts`                  | All schedule/cancel operations                        |
| `lib/db-settings.ts`                    | JSON parse triggers                                   |

---

## Read what a report really holds

The privacy page and the store labels say exactly what Sentry gets, so read a real report instead of
the SDK's docs. Do it again when an update changes the native SDKs (sentry-cocoa, sentry-android) or how
taps are recorded, and compare it with the list in
[`PRIVACY_APP_STORE.md`](./PRIVACY_APP_STORE.md#what-leaves-the-phone). A native crash matters most: it
never passes through `beforeSend`, so only the rules in Sentry clean it.

**What to look for:** no user besides `anonymous`, no IP address, no `user.geo`, no `device.id`, no
`device_app_hash`, no `boot_time`, `[Filtered]` in the install paths, and `[scrubbed]` on every tap on the
app's own controls. Some values look like IDs but aren't: `contexts.app.app_id` is the build's own UUID,
the same on every phone; `expo_constants.session_id` and the trace IDs are new for each launch or report.

### The test build

- Work in a scratch worktree with its own `npm ci`, and with only the DSN in its `.env`. Commit nothing.
- Set `SENTRY_TEST_EVENT=1` for prebuild and build: the app then sends one event and one count at launch
  (`onReady` in `lib/sentry.ts`). Set `SENTRY_DISABLE_AUTO_UPLOAD=true`, so nothing is uploaded.
- Local builds report as `internal`, simulators and emulators as `simulator`. Mark the test issues as
  resolved afterwards.
- 80% of the performance traces are dropped. Set `tracesSampleRate` to 1 in the scratch copy to see them.

### Android

- Use an emulator of your own, and always name it (`adb -s emulator-<port>`): a real phone can be plugged
  in too. Build with
  `./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=4` and Java 17.
- **Before it reaches Sentry:** use a made-up DSN, `http://<32 hex characters>@10.0.2.2:8969/1`, set
  `android:usesCleartextTraffic="true"` in the generated manifest, and save what a small server on
  `127.0.0.1:8969` receives. Envelopes are gzipped and can be chunked. This shows what leaves the phone,
  where Sentry's own page shows what is left after its rules.
- **A Java crash:** `adb shell am crash com.iamjarl.weannicotine`. Wait until the process is gone before
  starting the app again, or the start hangs. `Sentry.nativeCrash()` also only throws a Java exception on
  Android.
- **A real native crash:** after `adb root`, send `SIGSEGV` to the `hades` thread (Hermes) with a small NDK
  program that calls `tgkill`. `kill -11` hits the main thread, whose stack has only system libraries. Read
  `.sentry-native/*.run/*.envelope` in the app's data before the next launch, which sends it.

### iPhone

- On a phone that has Wean from the App Store, give the test build another bundle ID and name, or it
  replaces the app and its log. Set `EXPO_CONFIGURATION=Debug` for prebuild, so the push entitlement is
  the development one (`plugins/withProductionPushEntitlements.js`). Then
  `npx expo run:ios --device <name> --configuration Release --no-bundler`. The phone must be unlocked.
- **The crash:** `Sentry.nativeCrash()` is a real one on iOS. Let the scratch copy look for a file in
  `Documents` once a second and crash when it appears. `xcrun devicectl device copy to` with
  `--domain-type appDataContainer` puts it there, so nobody has to tap. Copy `Library/Caches` out before
  the next launch, which sends the report.
- The test build's own frames have no symbols, because its dSYM isn't uploaded. That isn't the rules' doing.
- A simulator covers taps, app hangs and JavaScript events, but has no battery and other paths.
- On a busy Mac the first build can fail on a timeout in Expo's `@ExpoModule` scan. Build again.
- Uninstall the test app afterwards.

### Last results

| Date       | SDK                               | Where                    | Result                                                                                                                                            |
| ---------- | --------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-18 | 8.33.0 (iOS 1.8.0)                | iPhone                   | Passed once Sentry got rules for `user.geo` and the install path's UUID                                                                           |
| 2026-12-22 | 8.34.0 (Android 1.8.0) and 8.39.0 | Android emulator         | Passed, real native crashes included                                                                                                              |
| 2026-12-23 | 8.39.0                            | iPhone and iOS Simulator | Passed                                                                                                                                            |
| 2026-12-23 | 8.39.0, sent to a local server    | Android emulator         | `boot_time` is in every JavaScript report before #489 and in none after it. Native crashes still send it and `device.id`, and Sentry removes both |

Not read on 2026-12-22 and 2026-12-23: the images' `code_file` in the stored events, which only shows in
the event's JSON in the browser.

---

## Krav

- **EXPO_PUBLIC_SENTRY_DSN** skal være sat ved build (EAS Secret eller `.env` ved lokalt build).
- Sentry sender **ikke** events i `__DEV__` – kun i production builds.

## 1. Konfigurer DSN

- Gå til [sentry.io](https://sentry.io) → dit projekt → **Settings → Client Keys (DSN)**.
- Kopiér DSN (fx `https://xxx@xxx.ingest.sentry.io/xxx`).

**Lokal udvikling (valgfrit):**
Kopiér `.env.example` til `.env` og sæt:

```bash
EXPO_PUBLIC_SENTRY_DSN=https://din-dsn@xxx.ingest.de.sentry.io/xxx
```

**Production (EAS build):** Opret EAS Secret:

```bash
eas env:create --name EXPO_PUBLIC_SENTRY_DSN --value "https://din-dsn@xxx.ingest.sentry.io/xxx" --environment production --visibility plaintext
```

## 2. Verificer at Sentry virker

- **Production build:** Når DSN er med i buildet, sendes fejl og crashes automatisk.
- **Tjek i Sentry:** Åbn dit projekt på [sentry.io](https://sentry.io). Events dukker op efter reel brug eller TestFlight.
- **Navigation breadcrumbs:** Screen transitions vises automatisk i event-detaljer.

## 3. Lokalt build (IPA med Sentry)

Ved **`eas build --local`** skal DSN sættes i terminalen:

```bash
export EXPO_PUBLIC_SENTRY_DSN="https://din-dsn@xxx.ingest.de.sentry.io/xxx"
eas build --profile production --platform ios --local
```

## 4. Fejlsøgning

**Ingen events i Sentry:**

1. **DSN i build:** Ved lokalt build: `export EXPO_PUBLIC_SENTRY_DSN` i shell. Ved sky-build: `eas env:list --environment production`.
2. **Sentry-projekt:** Tjek at du kigger i det rigtige projekt/org, og at projektet ikke er pauseret.
3. **Netværk:** Enheden skal kunne nå Sentry ingest URL. Vent 1–2 minutter.

## 5. Valgfrit: source maps

For læsbare stack traces upload source maps med **SENTRY_AUTH_TOKEN**. Appen virker også uden.
