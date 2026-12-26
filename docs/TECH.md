# Tech Stack

Purpose: the v1 technology choices — project setup, storage, state, libraries, testing — and
the NFR baseline they rest on.

| § | Topic | Decision |
|---|---|---|
| 01 | [NFR baseline](#01-nfr-baseline) | Local-only v1 (no backend, no accounts); iOS 17+ / Android 10+; Windows-only dev; minimal accessibility; no Apple Health / Health Connect. |
| 02 | [Framework and build](#02-framework-and-build) | Expo SDK 58 (RN 0.88) with dev builds and Continuous Native Generation; no Expo Go dependency. |
| 03 | [Language](#03-language) | TypeScript, `strict`. |
| 04 | [Storage and data model](#04-storage-and-data-model) | `expo-sqlite` + Drizzle ORM, typed schema, bundled forward-only migrations, sync-ready fields from day one. |
| 05 | [State management](#05-state-management) | Zustand for ephemeral/session state only; persistent data lives in SQLite. |
| 06 | [Navigation and UI libraries](#06-navigation-and-ui-libraries) | Expo Router on React Navigation; Reanimated + Gesture Handler; `@shopify/flash-list` for long lists. |
| 07 | [Internationalization](#07-internationalization) | `i18next` + `react-i18next` + `expo-localization`; English and Ukrainian at launch. |
| 08 | [Native modules](#08-native-modules) | `expo-haptics`, `expo-audio`, `expo-sharing`, `expo-document-picker`, `expo-file-system`, `expo-font`, `react-native-svg`, `expo-crypto`. |
| 09 | [Crash reporting and privacy](#09-crash-reporting-and-privacy) | `@sentry/react-native`, opt-in, initialized only after consent; the only data leaving the device in v1. |
| 10 | [Testing and runtime verification](#10-testing-and-runtime-verification) | Jest (`jest-expo`) + React Native Testing Library; Maestro flows on the Android emulator locally, EAS Workflows for iOS. |
| 11 | [Lint, format and typecheck](#11-lint-format-and-typecheck) | Biome; `tsc --noEmit`; duplication via jscpd. |
| 12 | [Package manager](#12-package-manager) | pnpm. |
| 13 | [CI/CD](#13-cicd) | GitHub Actions on PRs; EAS Build + EAS Submit for store builds. |
| 14 | [Deferred to v2](#14-deferred-to-v2) | Server backend and accounts with SQLite sync; font scaling (the design system's colors and control sizes already meet contrast and touch-target rules). |

## 01. NFR baseline

**Decision:** v1 is local-only — no backend, no user accounts. Minimum OS is iOS 17+ and
Android 10+ (API 29), above the Expo/React Native default floor. Accessibility support is
minimal: screen-reader labels on interactive elements only. The design system's (`docs/DESIGN.md`)
colors and control sizes already meet 4.5:1 contrast and 44px touch targets in both themes, but
v1 adds no runtime check of that; font scaling stays deferred (§14). Apple Health and Health
Connect are not in v1.

Development runs on Windows, with no Mac in the toolchain: iOS builds go through EAS Build in
the cloud and are tested on a physical iPhone; local runtime checks run on an Android emulator or
device.

**Why:** v2 is planned to add a server backend and user accounts, so the v1 data model stays
sync-ready from day one (§04) even though no account or sync code ships in v1.

## 02. Framework and build

**Decision:** Expo SDK 58 (React Native 0.88, React 19.3), using dev builds (`expo-dev-client`)
and Continuous Native Generation (CNG): `ios/` and `android/` are generated, not committed.
Native libraries are added through Expo config plugins. No Expo Go dependency.

App identity, set in `app.json`: display name `Kachka`, slug and URL scheme `kachka`, iOS bundle
identifier and Android `package`/`applicationId` `app.kachka`. The minimum OS floor (§01) is
enforced there too: iOS 17.0 through the built-in `expo.ios.deploymentTarget` (the
`expo-build-properties` iOS option is deprecated since SDK 56); Android `minSdkVersion` 29
through `expo-build-properties`.

## 03. Language

**Decision:** TypeScript, `strict`.

**Why:** Already implied by `docs/DESIGN.md`'s component contracts, which ship as `.d.ts`
files.

## 04. Storage and data model

**Decision:** `expo-sqlite` + Drizzle ORM. A typed TypeScript schema; `drizzle-kit` generates
SQL migrations, bundled with the app and applied on launch, forward-only. Live queries drive the
UI.

The schema follows a relational shape: Set → Exercise by stable `exerciseId`; Workout → ordered
entries, and Groups → Sets. Hot queries are catalog search/filter, latest sets per `exerciseId`
(`prev` values, PR detection), and per-workout volume aggregation — volume is computed in the
user's currently chosen unit (`docs/spec/FOUNDATIONS.md`).

Every table holding user data (workouts, sets, custom exercises, and the like) carries
sync-ready fields from day one: a client-generated UUID v4 id, `createdAt` / `updatedAt`, and a
soft-delete `deletedAt`. Seed exercises keep their own stable catalog `id` instead
(`docs/spec/EXERCISES.md §4`), not a client-generated UUID. `schemaVersion` is a single
app-level value for the whole database/backup, not a per-table column. A logged weight is
stored as entered, `{ value, unit }` (`docs/spec/FOUNDATIONS.md`). The bundled exercise catalog
(`docs/EXERCISE_SOURCING.md`) — ~400-500 variant records (`docs/spec/EXERCISES.md §2`) — is
searched in-memory with `fuse.js`, matching `name` and multilingual `aliases[]`; where those
records physically live is not yet decided.

The schema module (`src/db/schema.ts`) and the generated migration bundle (`drizzle/`, written
by `pnpm db:generate` → `drizzle-kit generate`) are both committed; the Drizzle client and the
startup migration hook live in `src/db/index.ts`. `.sql` migrations are inlined as strings via
`babel-plugin-inline-import` (`babel.config.js`) for Metro and Jest alike. A migration file must
hold at least one executable statement — an empty file throws in drizzle's migration reader, and
a comment-only file hits `SQLITE_MISUSE` in `expo-sqlite` — so a migration with no DDL (the v1
baseline) is written as `SELECT 1 WHERE 0;`, a query that returns no rows.

On app start, the root layout renders nothing while migrations are pending, the
`StorageErrorScreen` on failure (also logged via `console.error`), and the app once they succeed.

**Why:** Chosen over `op-sqlite` (its extra speed isn't needed at this volume, and it isn't an
Expo module) and WatermelonDB (maintenance and New Architecture concerns as of 2025-2026). The
v2 sync path keeps SQLite local, synced to a server Postgres via PowerSync or an own protocol on
`updatedAt` / `deletedAt`.

## 05. State management

**Decision:** Zustand, used only for ephemeral/session state — the active-set cursor, the rest
timer's `endsAt`, open sheets — and as a mirror for settings. Persistent data lives in SQLite,
not in stores.

## 06. Navigation and UI libraries

**Decision:** Expo Router (file-based, built on React Navigation). Tabs plus stack-flow screens;
menus and the exercise picker are native sheets (`presentation: 'formSheet'` with detents);
confirmations use the design system's modal `Dialog` component (`docs/spec/TODAY.md` §3), not a
native sheet. The custom numpad is its own component, not a navigation sheet. Reanimated and
Gesture Handler run at the versions bundled with the Expo SDK. Long lists (history, catalog) use
`@shopify/flash-list`.

Drag-reorder (builder, active workout) has no library picked yet: it's chosen in the first task
that needs it, checked against the SDK's Reanimated version — as of November 2026 there was no
reliable Reanimated 4 confirmation for `react-native-reorderable-list` or
`react-native-draggable-flatlist`.

## 07. Internationalization

**Decision:** `i18next` + `react-i18next` + `expo-localization`. v1 ships English and Ukrainian,
with the locale auto-detected; both are LTR (`docs/spec/TODAY.md`). The decimal separator
follows the device region, not the UI language.

Keys are dot-namespaced per screen (`screen.key`, e.g. `today.title`) and typed through
i18next's `CustomTypeOptions`, so a wrong key fails `tsc`; the `uk` resource must match the
`en` shape exactly. Locale detection takes the first device-preferred language the app ships,
falling back to `en`.

## 08. Native modules

**Decision:** `expo-haptics`, `expo-audio`, `expo-sharing`, `expo-document-picker`,
`expo-file-system`, `expo-font` (Manrope, weights 500/700/800), `react-native-svg` (locked by
`docs/DESIGN.md`), and `expo-crypto` for UUID v4 generation.

## 09. Crash reporting and privacy

**Decision:** `@sentry/react-native`, added through its config plugin and initialized only
after the user consents. Consent is a "Crash reports" switch in Profile, off by default, whose
text states what is sent (technical crash data, no workouts or notes); there is no consent
prompt anywhere else. No product analytics ships in v1; Sentry's opt-in crash/diagnostics data
is the only data that leaves the device.

The privacy label declares crash/diagnostics data, and a privacy policy URL is needed at
release.

## 10. Testing and runtime verification

**Decision:** Jest with the `jest-expo` preset, plus React Native Testing Library, for unit and
component tests. Maestro YAML flows cover runtime checks on the Android emulator locally, with
EAS Workflows available to run the same flows on iOS in the cloud.

Tests live under `src/__tests__/`, never under `src/app/` — Expo Router treats every file there
as a route. Interactive elements carry a stable `testID`, consumed by both RNTL and Maestro:
`<screen>-screen` for screen roots, `tab-<screen>` for tab buttons. Maestro flows are committed
under `.maestro/`.

## 11. Lint, format and typecheck

**Decision:** Biome for lint and format. Typecheck via `tsc --noEmit`. Duplication is checked by
jscpd.

Biome's `files.includes` excludes Markdown, `.claude/`, `draft_docs/`, and the generated
`drizzle/` output; it also formats YAML. jscpd scans explicit paths (`src`, `scripts`) with
`failOnEmpty` rather than an `ignore` glob — an `ignore` on `.claude` would match the absolute
worktree path and silently empty the scan.

**Why:** Biome over ESLint + Prettier — the owner's pick.

## 12. Package manager

**Decision:** pnpm 11, pinned via `packageManager` in `package.json`. Node 26 LTS, pinned in
`.nvmrc` and `engines.node`.

**Why:** pnpm over npm is the owner's pick. `nodeLinker: hoisted` (`pnpm-workspace.yaml`)
replaces the default isolated layout: on Windows, the isolated layout's
`.pnpm/<pkg>@<ver>_<hash>/node_modules/<pkg>` paths pushed `react-native-screens` /
`react-native-worklets` CMake output past the path limit, and Ninja looped on "build.ninja still
dirty".

## 13. CI/CD

**Decision:** GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, duplication, and
tests on every pull request into `main`. EAS Build and EAS Submit handle store builds and
submission. Maestro runs locally only, on the Android emulator — not part of CI.

## 14. Deferred to v2

**Decision:** A server backend and user accounts, with the v1 SQLite data syncing to it (§04);
account support brings the App Store account-deletion requirement. Accessibility: font scaling.
Contrast and touch-target rules are not on this list — the design system already meets them
(§01) — only a runtime check for either is deferred.

Open items affecting this file are tracked in [docs/OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).
