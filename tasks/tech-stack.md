<!-- Template for task cards. Copy to tasks/<branch-short-description>.md at Spec intake.
     Workflow, skip threshold, and stage exit criteria: docs/process/02_TASK_WORKFLOW.md. -->

# Tech stack v1

**Stage:** PR

## Goal
The v1 tech stack (project setup, local storage, state management, testing and verification
tools) and the NFR baseline it rests on are decided with the owner and written into `docs/` by
`docs-manager`. The `docs/OPEN_QUESTIONS.md` row "tech stack beyond React Native" is closed, and
the rows that wait on the stack point at the new doc.

## Out of scope
- Scaffolding the project or writing any code — the first Implement task, with its own card.
- Formalizing the full entity schema (OPEN_QUESTIONS "App-wide data model") — only the data
  shape that drives the storage pick is decided here.
- Code conventions and `.claude/rules/` (separate task, `init-conventions` after the scaffold).
- Wiring CI and the exact lint/typecheck/test commands — tools are chosen here, wiring lands
  with the scaffold.
- Writing the missing spec zones (IN_WORKOUT, HISTORY, PROFILE, navigation IA, builder) — only
  their stack-relevant technical needs are captured.
- v2 sync backend and IAP implementation.

## Inputs (already locked in docs/, not re-decided here)
- `docs/DESIGN.md`: icons via `react-native-svg`; CSS tokens map 1:1 by name to the RN theme;
  component contracts are `.d.ts` files, so TypeScript is implied.
- `docs/spec/FOUNDATIONS.md`: a logged weight is stored as entered, `{ value, unit }`. The
  draft's kg-only normalization (`draft_docs/tech/README.md` §3) is superseded.
- `docs/EXERCISE_SOURCING.md`: the catalog ships bundled; no remote catalog API at runtime.
- `docs/spec/EXERCISES.md`: ~400-500 bundled variant records; fuzzy search over `name` +
  multilingual `aliases[]` is required (§6); no per-exercise media in v1, one shared muscle-map
  SVG (§13).
- `docs/spec/TODAY.md:183`: v1 ships English + Ukrainian, locale auto-detected. Both LTR.
- [draft] Rest timer and workout clock run foreground-only in v1; background notifications are
  v2 (`draft_docs/spec/profile.md:85,113`). Rest end = haptic (default on) + sound (default off).
- [draft] Native needs: drag-to-reorder (builder, active workout), bottom sheet + page sheet,
  share sheet export and `.json` file-picker import, haptics, short audio cue. No camera, health,
  widgets, background tasks or keep-awake anywhere in the specs.
- [draft] Theme setting System/Dark/Light; dual theming vs dark-only not reconciled in `docs/`.
- Data shape is relational: Set → Exercise by stable `exerciseId`; Workout → ordered entries
  and Groups → Sets. Hot queries: catalog search/filter, latest sets per `exerciseId` (`prev`, PR
  detection), per-workout volume aggregation.
- Dev machine is Windows.

## Open questions
All resolved with the owner on 2026-11-29 (see Decisions). New gaps surfaced for
`docs/OPEN_QUESTIONS.md`:
- Where and when the Sentry consent prompt is shown (onboarding, first launch, settings).
- Rest-timer signal when the phone is locked between sets: v1 timers are foreground-only, so a
  locked phone gets no rest-end cue. Options: keep the screen awake during a workout, schedule a
  local notification at rest end, or accept it for v1. Product decision, not stack-blocking.

## Decisions
- Data v1: local-only, no backend, no accounts. v2 is planned to add a backend with a server DB
  and user accounts (owner, 2026-11-29). So the v1 model is sync-ready from day one:
  client-generated UUID v4 ids, `createdAt`/`updatedAt`, soft-delete `deletedAt`, app-level
  `schemaVersion`. v2 accounts will bring the App Store account-deletion requirement.
- Crash reporting: Sentry, opt-in. The user is told what is sent and asked for consent before any
  report leaves the device. The privacy label then declares crash/diagnostics data, and a privacy
  policy URL is needed at release. Where the consent prompt lives is a new spec gap →
  OPEN_QUESTIONS.
- Apple Health / Health Connect: not in v1.
- Min OS: iOS 17+, Android 10+ (API 29) — the project's own floor, above the framework default.
- No Mac: development is Windows-only. iOS builds go through EAS Build in the cloud and are
  tested on a physical iPhone. Local runtime checks run on an Android emulator or device.
- Expo SDK with dev builds and Continuous Native Generation: `ios/` and `android/` are generated,
  not committed. Native libraries are added through config plugins. No Expo Go dependency.
- Accessibility v1: minimum — screen-reader labels on interactive elements only. Font scaling,
  contrast and touch-target rules are deferred to v2.
- No product analytics in v1; Sentry (opt-in) is the only data that leaves the device.
- Storage: `expo-sqlite` + Drizzle ORM. Typed TS schema; drizzle-kit generates SQL migrations,
  bundled and applied on launch (forward-only); live queries drive the UI. Chosen over op-sqlite
  (speed not needed at our volume, not an Expo module) and WatermelonDB (maintenance and
  New Architecture concerns in 2025-2026). v2 sync path: SQLite stays local, synced to a server
  Postgres via PowerSync or an own protocol on `updatedAt`/`deletedAt`.
- State: Zustand, only for ephemeral/session state (active-set cursor, rest timer `endsAt`,
  open sheets) and settings mirrors. Persistent data lives in SQLite, not in stores.
- Testing: Jest (`jest-expo` preset) + React Native Testing Library for unit/component; Maestro
  YAML flows for runtime checks on the Android emulator locally, with EAS Workflows available
  to run the same flows on iOS in the cloud.
- Doc home: new `docs/TECH.md`, sibling to `docs/DESIGN.md`, in the docs' `§ | Topic | Decision`
  table + Decision/Why sections pattern; holds the NFR baseline too. Created by `docs-manager`.
- Language: TypeScript, `strict`.
- Navigation: Expo Router (file-based, on React Navigation). Tabs + stack flow screens; menus,
  confirmations and the picker as native sheets (`presentation: 'formSheet'` with detents). The
  custom numpad is an own component, not a navigation sheet.
- Animation/gestures: Reanimated + Gesture Handler at the SDK-bundled versions.
- Long lists (history, catalog): `@shopify/flash-list`.
- Drag-reorder: library chosen in the first task that needs it, checked against the SDK's
  Reanimated version (no reliable Reanimated 4 confirmation found for
  `react-native-reorderable-list` or `react-native-draggable-flatlist`, Nov 2026).
- i18n: `i18next` + `react-i18next` + `expo-localization`; the decimal separator follows the
  device region, not the UI language.
- Catalog fuzzy search: in-memory `fuse.js` over ~500 records (name + multilingual aliases).
- Native modules: `expo-haptics`, `expo-audio`, `expo-sharing`, `expo-document-picker`,
  `expo-file-system`, `expo-font` (Manrope), `react-native-svg` (locked by DESIGN.md),
  `expo-crypto` for UUID v4.
- Crash SDK: `@sentry/react-native` via its config plugin, initialized only after consent.
- CI/CD: GitHub Actions on PRs (lint, typecheck, tests); EAS Build + EAS Submit for store builds.
- Lint/format: Biome (owner's pick over ESLint + Prettier). Typecheck: `tsc --noEmit`.
- Package manager: pnpm (owner's pick over npm). If an RN library breaks under pnpm's isolated
  layout, the scaffold task sets `node-linker=hoisted`.

## Reuse
none — docs-only task; nothing in the codebase to reuse.

## Plan
- [x] Q1 NFR baseline decided with the owner
- [x] Q2 Expo vs bare decided
- [x] Q3 storage + data-model shape + migrations decided
- [x] Q4 state management decided
- [x] Q5 remaining libraries decided
- [x] Q6 testing and verification tools decided
- [x] Q7 doc home decided
- [x] Owner go-ahead to write the assembled decision set into `docs/`
- [x] `docs-manager`: create `docs/TECH.md` from Decisions + Inputs (NFR baseline first, then
      framework/build, language, storage + migrations + sync-ready fields, state, navigation and
      UI libraries, i18n, native modules, crash reporting and privacy, testing and runtime
      verification, lint/format/typecheck, package manager, CI/CD, deferred items); register it
      in `docs/INDEX.md`
- [x] `docs-manager`: update `docs/OPEN_QUESTIONS.md` — close the tech-stack row; re-point the
      code-conventions, verification-gates and runtime-check rows from "waits on the tech stack"
      to what still remains (wiring at scaffold) with `TECH.md` as related doc; link `TECH.md`
      from the data-model row; add the two new gaps from Open questions
- [x] Owner approves the assembled docs → PR via `ship-pr`
