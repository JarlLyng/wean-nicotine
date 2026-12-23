# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **Android: error and performance reports no longer say when the phone was last started.** Sentry's software adds that time, down to the millisecond, and it was only removed when the report arrived. The app now takes it out before sending. The app's filter doesn't see a crash in Android's own code, so there it's still removed on arrival. (#488)

## [1.8.0] - 2026-11-18

iOS build 28, live in the App Store since 2026-11-24. Android versionCode 20, live on Google Play since 2026-12-22. Crash reports no longer tell one phone from another, the app counts two features anonymously, and Wean now needs iOS 16.4 or later.

### Changed

- **A few anonymous feature counts.** The app counts that something was logged and that the plan was opened to edit, so I can see which features help. A count carries no user and nothing from your log, not even whether it was a pouch or a craving. (#448)
- **Crash reports no longer tell one phone from another.** Each report used to carry a random ID for the installation, and on iPhone also a value worked out from the phone's vendor ID. Reports now have the same anonymous user on every phone and leave those IDs out, and the app no longer records sessions. The app also stops asking Expo for updates at launch, a request that carried another random ID, so fixes come through the App Store. (#444)
- **Wean needs iOS 16.4 or later.** It is built on Expo SDK 58, which builds with Xcode 27 and Apple's scene life cycle, as App Store uploads need from April 2027. iPhones that cannot run iOS 16.4 (iPhone 6s, 7 and the first SE) keep the version they have. (#352)
- Android no longer declares portrait as a required hardware feature (#456). `orientation: 'portrait'` made Android treat `android.hardware.screen.portrait` as required, so Google Play could filter out devices that don't report it and warned at each production release. A config plugin (`plugins/withPortraitNotRequired.js`) declares it with `required="false"`; the app still runs in portrait. Android versionCode 20.

### Internal

- Expo SDK 55 to 58, one SDK at a time: React Native 0.88, React 19.3, Reanimated 4.7, TypeScript 6 and Jest 30. expo-router no longer uses React Navigation, and no longer brings in `decode-uri-component`, which clears its security alerts (#431). React Compiler's lint rules are met in Button, the progress ring, breathing and Start Over. Export Data writes its file with `writeSync`, as `write()` turned asynchronous.
- Sentry gets a shared user (`initialScope`, and `setUser` in `onReady` for the native scope), `anonymizeEvent` in `beforeSend` and `beforeSendTransaction`, and no session tracking; `updates.enabled` is false (#444). Tested on Android 16 with a release build pointed at an unreachable DSN: the queued JavaScript reports carry no installation ID, device ID, device hash or session. A native crash still gets Android's device ID from sentry-android, so a Sentry data-scrubbing rule is to remove `contexts.device.id` and `contexts.app.device_app_hash` at ingestion before this release ships. The iOS privacy manifest moves to `ios.privacyManifests`, which Expo adds to the Xcode project: the old plugin wrote `PrivacyInfo.xcprivacy` but never added it, so it didn't ship. It now also declares Crash Data, Performance Data and Other Diagnostic Data, not linked, no tracking, as Sentry's own manifest does (#444).
- Sentry's environment follows the build (#444, #448): `production` only for a `production` EAS build on a real phone, `simulator` in the iOS Simulator or an Android emulator (`expo-device`), `internal` for preview, capture and local builds. App hangs from a simulator build of 1.7.2 had landed in production. The two feature counts go through `countFeatureUse`, and `beforeSendMetric` keeps only the listed counts and attribute values and drops the user. `ios.privacyManifests` adds Product Interaction (not linked, Analytics). A local build with `SENTRY_TEST_EVENT=1` sends one test event and count. Tested on Android 16 with a release build pointed at an unreachable DSN: counts with only release, environment and SDK, the test event and a transaction with the `anonymous` user and no device ID or hash, no session, and no installation ID anywhere.
- The app runs on Android, though it is not on Google Play yet (#435). Tested in the Android emulator on Android 16 (API 36): onboarding, logging, Progress, the tools, reminders and Start Over. What Android needed is in this release. The tab bar draws its icons with Phosphor, as the rest of the app does, where iOS keeps SF Symbols. Export Data hands the CSV file to the share sheet through `expo-sharing`, as React Native's share on Android sends only text. Settings, Send Feedback and Sentry name the Android build and system, not iOS's. Cards drop Android's elevation shadow, which showed as a grey frame through their translucent background, and an off switch keeps a visible thumb. Onboarding keeps Continue and Skip above the gesture bar, and the screens with a text field move up for the keyboard on Android too: Android now draws edge to edge, so the window no longer shrinks for it. The Android package is `com.iamjarl.weannicotine`, permissions that libraries bring along and Wean never uses are blocked, and `eas.json` builds an APK for internal builds and an app bundle for production. iOS is unchanged.
- The Android launcher icon shows the whole carrot (#452). Its adaptive foreground was the opaque iOS icon, so launchers cropped the leaves and the tip and the dark background never showed. The foreground and the monochrome layer for themed icons are now the carrot alone on a transparent 1024 canvas, lifted from `ios-light.png` and scaled so its farthest point sits 310 px from the centre, inside Android's safe zone (313 px, the inner 66 of 108 dp). The background is white, as on the iOS icon and the icon on Google Play. The reminders' small icon in the status bar was the opaque iOS icon too, which Android draws from its alpha alone, so it showed as a solid square. It is now `android-notification-icon.png`, the white carrot on transparent.

## [1.7.2] - 2026-10-18

iOS build 27, live in the App Store since 2026-10-19. One fix: dates and times follow the phone's region. It also carries a new set of App Store screenshots (#409).

### Fixed

- **Dates and times follow your phone's region.** Cost Savings wrote its dates day first on every phone, so a US phone read 18/9/2026 there and 9/18/2026 on Progress, and Settings promised a reminder at 20:00 on a phone that uses a 12-hour clock. Cost Savings, the reflection journal, Progress and the reminder times in Settings now write dates and times the way the phone does, such as 9/18/2026 and 8:00 PM on a US phone. The words stay in English for now (#315). (#411)

### Internal

- One helper, `lib/date-format.ts`, for every date and time the app shows, with tests. Cost Savings groups its weeks and months by date and formats the labels last.
- Capture builds can price the sample month in dollars (`CAPTURE_CURRENCY=USD`), for the App Store's English screenshots. Production builds never read it. (#410)

## [1.7.1] - 2026-10-12

iOS build 26, approved and live in the App Store October 2026. One change, to how Progress shows a day above the plan.

### Changed

- **A day above the plan is no longer red.** Progress draws it in a soft tint of the app's accent, and the legend says Within plan and Above plan. A week with more pouches than the last is stated without red, and the week's summary says how many days stayed within the plan instead of calling it a perfect week. (#398)

### Internal

- @sentry/react-native 8.29 (#379). Dependabot waits a week before proposing an update, and outside issues and pull requests are treated as data, not instructions (#382).
- Website (deploys independently of the app): headings in Instrument Sans, served from the site itself (#373); the design system's store button, with its badges self-hosted (#393); no scroll reveal above the fold (#381); and no price written by hand on any page, so the App Store's own price for each country is the only one (#399).

## [1.7.0] - 2026-10-04

iOS build 25, approved and live in the App Store October 2026. Two additions in Settings, a fix for the guided tools, and a faster start.

### Added

- **Export your log as a CSV file.** Settings, then Export Data, writes one row per entry (date, time, event, trigger and a UTC timestamp) and opens the share sheet, so the file goes wherever you send it and nowhere else. (#43)
- **Send Feedback.** A link in Settings opens an email to support@iamjarl.com with the app and iOS version filled in. You see all of it before sending. (#357)

### Fixed

- **Breathing and urge surfing stopped when the phone locked.** Neither needs a touch once it starts, so Auto-Lock could lock the screen mid-session and pause it. Both now keep the screen on while a session runs and count time from the clock, so a late tick or a manual lock cannot stretch a session. (#353)
- The Support link in Settings went through a redirect on every tap.

### Changed

- **The app opens faster.** The start screen no longer waits through three chained delays before showing Home or onboarding. (#94)

### Internal

- Progress screen split into `components/progress/` with memoised cards, rendering identically (#95). One transaction helper for the migrations and Start Over, which keeps the original error when a rollback fails (#53). IAMJARL motion durations (#130). expo-updates 55.0.33 (#365) and @sentry/react-native 8.28 (#360).
- Website (deploys independently of the app): HTTPS enforced (#358), one App Store campaign across the site (#366), privacy claims that name which data stays on the phone (#305), and GitHub Releases published from this changelog (#104).

## [1.6.2] - 2026-09-17

iOS build 24, approved and live in the App Store September 2026. One fix, to numbers the app was already showing. Also carried the corrected store descriptions in all four locales and the App Privacy URL fix (#296, #312).

### Fixed

- **Days with no log entries were counted as days with zero pouches used**, so missing data was rewarded exactly like perfect adherence. Money saved, pouches avoided, days under limit and the milestone thresholds all credited a full baseline for every unlogged day, meaning someone who stopped logging for a fortnight came back to a better number than someone who logged honestly and went over twice. A day now counts only when it has at least one entry of any type; a resisted craving with no pouch still counts as a real zero. Both screens say what the figures rest on. (#320)

## [1.6.1] - 2026-07-18

iOS build 23, approved and live in the App Store July 2026. Small patch: refreshed app icons, a privacy hardening, and a layout fix.

### Fixed

- **Progress "Daily Usage" title and legend collided.** The title and the 4-item legend (Under limit / Over / No data / Upcoming) were on one row and crammed together on-device; the legend now stacks below the title and wraps. (#254)
- Sentry now scrubs breadcrumbs, not just `event.extra`. Touch (`ui.click`) breadcrumbs label taps by their `accessibilityLabel` — trigger chips carry the trigger name — and `console` breadcrumbs could log stray text; both are stripped via a new `beforeBreadcrumb` scrubber so no health signal rides along on a crash report. Navigation route names are kept. (privacy hardening; #252)

### Changed

- Refreshed app icons.

## [1.6.0] - 2026-07-14

iOS build 22, approved and live in the App Store July 2026. Small quality release that also carries the ASO metadata pass (new SV/NO subtitles + rebuilt keyword fields per locale, entered in App Store Connect with this version).

### Added
- **Expected-timeline preview on the Pace onboarding step.** Selecting a pace now shows "From N a day at X%, you'd reach zero in about W weeks (~M months)", computed from the exact production formula so it matches what the app will actually do. (#123)

### Changed
- Home undo window extended from 5s to 10s — a mistap writes real data, and the old window was tight for users with motor impairments. (#124)
- Softened the baseline onboarding copy/hint: realistic placeholder, the 1–100 range surfaced before submit, and a gentler validation message. (#131)
- Progress empty-state now uses a Phosphor icon instead of a 📊 emoji, matching the icon system. (#135)

### Fixed
- Closed a notification cancel/schedule race by scheduling with stable identifiers, so rapid reminder toggles can no longer leave duplicate reminders. (#96)

### Internal
- Toast surface/text moved to `static.*` design tokens (#133); milestone achievement-time semantics unified into one day-walk across pouch/money/craving thresholds (#92); removed dead `webpack.config.js` (#116). Lint is now warning-free.
- Website (deploys independently of the app): hero LCP image → AVIF/WebP via `astro:assets` (#142); da/sv/no homes DRYed into a shared `NordicHome` component (#100); internal links from the top-ranking blog article into the taper cluster (#237).

## [1.5.0] - 2026-07-06

iOS build 21, approved and live in the App Store July 2026 (build 20 was superseded before release to fold in refreshed app icons). Theme: insight + the finish line — the app now delivers the usage-pattern promises from the blog, acknowledges reaching the goal, and gently helps when the pace doesn't fit.

### Added
- **Trigger tagging on pouch logs.** After "Used a pouch", an optional dismissible chip row ("What triggered it?") offers the user's own onboarding-selected triggers. One-tap logging is unchanged — tagging is an optional second tap, never required. Stored per entry (schema migration v8, nullable — existing history untouched). The tag is scrubbed from any Sentry payload like all user data. (#220)
- **Patterns card on Progress.** Pouches broken down by time of day (morning/afternoon/evening/night) and by tagged trigger over the trailing 30 days. Descriptive primary-colored bars — no red, no "worst time" framing. Hidden until 10+ pouches are logged; honest footnote when only some pouches are tagged. (#221)
- **Gentle pace suggestion.** When usage runs ≥20% over the allowance across the trailing two complete weeks, Home shows a calm, dismissible "Going over most days?" card linking to Edit plan. Dismissal snoozes it for 7 days — it never nags. Framed as pace-fit information, never failure. (#222)
- **Goal-reached celebration.** The first time the whole-pouch daily target hits zero, Home shows a one-time trophy card ("You reached your goal") with the cumulative pouches-avoided number, one success haptic, and gentle next steps. Explicitly not a streak or "days clean" counter; re-arms only if the plan is edited above zero again. (#223)
- **In-app review prompt** via expo-store-review, asked only at positive moments (goal celebration acknowledged; 100+ pouches avoided on Progress) and hard-gated: plan ≥14 days old, ≥90 days between asks, never after Reset. No network calls, no user data. (#180)
- **20 new unit tests** — total now 87.

### Changed
- **Whole-pouch daily target.** The Today ring now shows "3" instead of "3.5" — floored, so staying under the shown number always means staying under the real allowance. The decimal precision still drives the taper math and Progress chart unchanged. (#219)
- Magic numbers (pouches per can, milestone thresholds, notification defaults, nudge tunables) consolidated into `lib/constants.ts`. No behavior change. (#112)

## [1.4.1] - 2026-06-01

iOS build 19. Hotfix for build 18 — Buttons were unresponsive across the entire app, including the welcome-screen "Get Started" CTA which blocked onboarding completely.

### Fixed
- Buttons not responding to taps. The 2px focus-ring landed in 1.4.0 wrapped the `Pressable` style in a callback, but `Animated.createAnimatedComponent(Pressable)` silently disables press handling when given a callback style. Reverted to an array style. Focus-ring re-implementation deferred to a future iteration that uses `onFocus`/`onBlur` state instead — iOS does not surface keyboard-focus state anyway.

## [1.4.0] - 2026-05-31

User-visible changes shipped with iOS build 18.

### Added
- **Onboarding progress dots** below the header on baseline, pace, price, and triggers — visual progress through the 4-step setup, with `accessibilityRole="progressbar"` for screen readers.
- **Hold-to-confirm Reset Taper.** Two-second press-and-hold with an animated primary-coloured fill replaces the one-tap "Delete Everything" alert. Light/warning haptics on iOS at start and fire.
- **Breathing completion celebration.** Bigger duotone check, "Nicely done." headline, and a session-count subtext that switches between first-session copy and a running total. Matches the "wean don't punish" tone.
- **Bar-chart legend** now documents all four states: Under limit, Over, No data, Upcoming.
- **Calm error state on Today.** When the data load fails (parse error / transient SQLite), the screen surfaces a "Couldn't load right now" card with a Try again button instead of routing the user back through onboarding.
- **Deep-link to OS notification settings.** Permission-denied alerts now offer "Open Settings" via `Linking.openSettings()` so the user can flip the system toggle without leaving the app for a settings safari.
- **17 new unit tests** for `cost-savings.ts` and `notifications.ts` — total now 60.

### Changed
- IAMJARL design-system pass: realigned `typography` line-heights to the IAMJARL pairings (xs 12/16, sm 14/20, base 16/24, lg 18/28, xl 24/32, xxl 36/44). Dropped legacy `neutral.*`, `semantic.info`, `'3xl'`, and `fontWeights.medium: '500'` from `lib/theme.ts`. Nine inline `'500'` weight usages updated to `'600'`.
- Milestone palette now reads from `colors.warning` / `colors.success` / `colors.primary` instead of hardcoded `#FF9500` / `#FFD700` / `#FF6B35` / `#4CAF50` / `#CE63FF` — auto-flips in dark mode.
- Switch off-track in dark mode bumped from `border.subtle` (rgba white 0.12) to `border.default` (rgba white 0.18) so the affordance is visible against `#000`.
- Touch targets ≥ 44pt across segmented control (Progress) and currency pills (Price onboarding).
- ProgressScreen reads all five week/breakdown/total queries via `Promise.all` instead of sequentially, cutting cold-load latency.
- `useHomeData` removed its self-healing recreation of `user_plan` — the cache table no longer exists.
- Currency typing centralized: `parseCurrency()` helper, `CurrencyCode` imported via `lib/models.ts`. Dropped one `as any` cast in `tools/cost-savings.tsx` and the 5-way `===` chain in `db-settings.ts`.

### Fixed
- **Notifications race.** `NotificationsScreen`'s one-shot self-heal could re-create a trigger reminder concurrently with a user toggle, leaving an orphan. New `cancelled` flag + `didSelfHealRef` guard the heal so it can never run twice or after unmount.
- Removed 2 `as any` router-push casts (tools index, reflection journal link) in favour of proper `Href` typing.
- Onboarding question titles and Settings section header now carry `accessibilityRole="header"` so screen readers can navigate by landmark.
- IAMJARL focus ring (2px) on `Button` when keyboard-focused.

### Internal
- `lib/db.ts`: migrations are now transactional and idempotent. `BEGIN`/`COMMIT`/`ROLLBACK` per migration; `schema_version` only advances on success. Legacy ALTERs use `PRAGMA table_info` to detect already-applied columns instead of the swallow-all-errors `ignoreError`.
- Migration v6 creates the `analytics` table inside the migration runner (moved from `analytics.ts`'s inline CREATE).
- Migration v7 `DROP TABLE IF EXISTS user_plan` — the cache was never read for display.
- Removed 6 unused exports across `lib/`: `calculateTotalProgress`, `detectMilestones`, `scheduleTriggerReminder` (singular), `countLogEntriesByType`, `deleteAllLogEntries`, `deleteTaperSettings`. Deleted dead `lib/db-web-stub.ts`.
- New UI primitives: `OnboardingProgress`, `Input` (default + display variants), `Chip` (filled / outline), `ListItem`. `baseline.tsx` migrated as a demo.

## [1.3.1] - 2026-04-30

### Added
- Public-repo polish: issue templates, `CONTRIBUTING.md`, `SECURITY.md`, `CODEOWNERS`.
- CI workflow (`App (lint + typecheck + tests)`, `Website (build)`, CodeQL).
- Dependabot config grouping app + website minor/patch bumps.

### Fixed
- Sentry data leak: runtime aligned with public privacy claims (`lib/sentry-scrubber.ts`).
- Social previews: PNG `og:image` so renderers actually display it.
- Favicon variants generated from 1024×1024 source.
- CodeQL workflow-permissions finding closed; dependency overrides for `ws`, `brace-expansion`, `@tootallnate/once`, `uuid`.

### Changed
- Pace preset "Very gentle" → "Gentle" for consistency.
- Edit Plan inputs redesigned; design system bumped to v0.2.0.
- Toast slides in from the top with guaranteed contrast.

## [1.3.0] - 2026-04-15

### Added
- Cravings resisted tracking + milestones based on resisted cravings.
- Cost-savings tool with currency-aware projections.
- Reflection journal entries.
- App Store metadata synced with v1.3.0 submitted texts.

### Changed
- Website/App Store copy updated to reflect the new tooling.

## [1.2.0] - 2026-03-20

### Added
- "Why Taper" section across localized website pages.
- Localized landing pages (DA / SV / NO).
- Dependency refresh across the stack.

## [1.1.0] - 2026-02-25

### Added
- Sentry integration for app + website (privacy-conscious, scrubbed).
- Website UI styling and animation pass.
- Bumped dependencies; tuned Expo SDK.

## [1.0.0] - 2026-02-14

### Added
- Initial iOS App Store release.
- Onboarding (welcome → baseline → pace → price → triggers).
- Daily logging, undo, daily allowance.
- Progress screen with 7-day bar chart and milestones.
- Tools: breathing, urge-surfing, reflection.
- Settings: notifications, theme, edit plan, start over.
- Local-only SQLite persistence; no accounts, no cloud sync.

---

[Unreleased]: https://github.com/JarlLyng/wean-nicotine/compare/v1.8.0...HEAD
[1.8.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.7.2...v1.8.0
[1.7.2]: https://github.com/JarlLyng/wean-nicotine/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/JarlLyng/wean-nicotine/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/JarlLyng/wean-nicotine/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/JarlLyng/wean-nicotine/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/JarlLyng/wean-nicotine/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/JarlLyng/wean-nicotine/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/JarlLyng/wean-nicotine/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/JarlLyng/wean-nicotine/releases/tag/v1.0.0
