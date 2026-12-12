# App scaffold

**Stage:** Docs sync

## Goal
The repo holds a runnable Expo app on the `docs/TECH.md` stack: a dev build launches on the
Android emulator, `pnpm lint` / `pnpm typecheck` / `pnpm dup` / `pnpm test` are green locally and
in GitHub Actions, and the verification-gates and runtime-check rows of `docs/OPEN_QUESTIONS.md`
are closed (the code-conventions row is re-scoped, see Decisions).

## Out of scope
- Product tables and entities (the entity schema is still an open question).
- Real UI from the design system: tokens, components, Manrope, icons, splash, the floating
  icon-only TabBar. Placeholder screens use plain RN primitives only.
- Stack-flow product screens (in-workout, builder, exercise picker) — not spec'd yet.
- Sentry, haptics/audio/sharing and the other `docs/TECH.md §08` native modules.
- EAS project init, `eas.json`, store builds and submission; Maestro on iOS / EAS Workflows.
- The `init-conventions` quiz (folder architecture, naming, `.claude/rules/`): its own task.
- README quickstart.

## Decisions
- Expo SDK 58 (latest stable on 2026-11-30; RN 0.88.1, React 19.3, compileSdk 37,
  targetSdk 36). Versions of Expo-managed packages come from `expo install`, not hand-picked.
- Node 26 LTS, pinned in `.nvmrc`, `engines.node` and CI. pnpm 11 pinned via `packageManager`;
  default isolated linker, `node-linker=hoisted` only if an RN library breaks.
- App identity: display name `Kachka`, slug and URL scheme `kachka`, iOS bundle identifier and
  Android applicationId `app.kachka`.
- Min OS: iOS 17.0 via the built-in `expo.ios.deploymentTarget` (the `expo-build-properties`
  iOS option is deprecated since SDK 56); Android minSdkVersion 29 via `expo-build-properties`.
- Dev builds through `expo-dev-client`; local Android builds with `expo run:android`.
- Folder layout follows the current `create-expo-app` default until the conventions task
  decides otherwise.
- Navigation: root Stack wrapping a `(tabs)` group with Today / History / Profile (order and
  names from `docs/spec/TODAY.md`), default Expo Router `Tabs` with text labels as placeholder.
- i18n in the scaffold: i18next + react-i18next + expo-localization, `en` and `uk` resources,
  locale auto-detected with `en` fallback; every user-visible string goes through a key.
- Migration harness: Drizzle schema with no tables and one custom baseline migration with no
  DDL; migrations applied on app start, a visible error state if they fail.
- Verification gates: `pnpm lint` (Biome check), `pnpm typecheck` (`tsc --noEmit`), `pnpm dup`
  (jscpd), `pnpm test` (Jest, `jest-expo` + RNTL). Implement runs all four on the chunk; CI
  runs all four on every PR. Maestro flows are local-only (Android emulator).
- Runtime check at Test & verify is owned by a new independent `verifier` subagent
  (`.claude/agents/verifier.md`, main loop authors it with owner approval, plus a `CLAUDE.md`
  Subagents row and Test & verify owner cell). The main loop builds/installs the dev build in
  the background; the verifier drives the installed app with Maestro against the acceptance
  criteria and reports pass/fail per criterion.
- Code-conventions OPEN_QUESTIONS row stays open, re-scoped to block the first feature task
  instead of the first Implement task; the `init-conventions` quiz runs as its own task.
- Template defaults kept: `typedRoutes`, `reactCompiler`, portrait, predictive back off; no web
  target (web config/deps dropped; `react-dom` stays only as a pinned peer).
- Tests live in `src/__tests__/`, never under `src/app/` (Expo Router would treat them as
  routes). RNTL 14 `render`/`fireEvent` are async. TS 6 needs `types: ["jest"]` in tsconfig.
- testID scheme: `<screen>-screen` for screen roots, `tab-<screen>` for tab buttons.
- i18n keys are typed through i18next `CustomTypeOptions` (a wrong key fails `tsc`); `uk` must
  match the `en` shape; detection takes the first supported language in the device list.
- Biome is exact-pinned and excludes `**/*.md`, `.claude`, `draft_docs`; it also formats YAML.
- jscpd scans explicit paths (`src`, `scripts`) with `failOnEmpty` — an `ignore` glob on
  `.claude` matches the absolute worktree path and silently empties the scan.
- pnpm 11 `allowBuilds` in `pnpm-workspace.yaml` keeps blocked build scripts explicit.
- Storage layout: schema `src/db/schema.ts`, client + `useDatabaseMigrations()` in
  `src/db/index.ts`, drizzle-kit output in root `drizzle/` (Biome-excluded, outside jscpd's
  paths); database file `kachka.db`, opened with change listeners.
- `.sql` is inlined by `babel-plugin-inline-import` in `babel.config.js` for Metro and Jest; no
  Metro config needed (export hash identical with and without `sourceExts`). Editing a `.sql`
  without regenerating needs `--clear` / `--clearCache`.
- A migration must hold at least one executable statement: an empty file throws in drizzle's
  reader and a comment-only one hits SQLITE_MISUSE in expo-sqlite. The no-DDL baseline is
  `SELECT 1 WHERE 0;` (returns no row, so drizzle's never-finalized statement completes).
- Startup gate: pending → `null`; failure → `StorageErrorScreen` (`storage-error-screen`,
  key `storageError.body`) + `console.error`; success → the Stack. Router-rendering tests mock
  `@/db` at the module boundary.
- pnpm `allowBuilds`: `@parcel/watcher: false`, `esbuild: false` (prebuilt binaries suffice).
- Generate command `pnpm db:generate` (`drizzle-kit generate`; `--custom --name=<x>` for
  hand-written migrations).
- Maestro launch: `clearState`, then `openLink` to the SDK 58 dev-client URL
  `exp+kachka://?__expo_url=http%3A%2F%2F10.0.2.2%3A8081` with the three `__expo_disable_*`
  automation params; every run starts from clean app data. Metro host `10.0.2.2` fixed; port
  from the `METRO_PORT` flow parameter (header `env: METRO_PORT: ${METRO_PORT || "8081"}`, the
  documented default construct — a plain header value would override `-e`), passed as
  `maestro test -e METRO_PORT=<port>`; on the owner's machine `-e METRO_PORT=8082`.
- CI: `.github/workflows/ci.yml` on `pull_request` → `main` + `workflow_dispatch`, read-only
  token, superseded runs cancelled; checkout v7, setup-node v7 (`cache: pnpm`), pnpm/action-setup
  v6 (version from `packageManager`), major tags not SHAs; the four gates run as independent
  steps once install succeeds.
- `.gitattributes` `* text=auto eol=lf`: Biome expects LF, so a clone with `autocrlf=true` must
  not break `pnpm lint` (the index was already all-LF, no renormalization).
- Review verdicts (deliberate, no change): `openDatabaseSync` runs at module scope, so a failure
  to open the file crashes before the migration gate — rare, revisit with crash reporting;
  locale is detected once per process; testIDs and `app.kachka` repeat across components,
  Jest and Maestro YAML (YAML cannot import a shared constant); `.nvmrc` vs `engines.node`
  serve different consumers; the two `jest.mock("@/db")` blocks differ by need.
- Metro port is not always 8081: on the owner's machine 127.0.0.1:8081 is held by the IIT
  certificate-authority agent (`EUSAProcess.exe`), and `10.0.2.2:8081` from the emulator reaches
  that host loopback port. The smoke flow's Metro host must be a parameter with an 8081 default;
  this machine runs Metro on 8082.
- pnpm `nodeLinker: hoisted` (the `docs/TECH.md §12` fallback): under the isolated layout the
  Android build failed on Windows — `.pnpm/<pkg>@<ver>_<hash>/node_modules/<pkg>` paths pushed
  react-native-screens / react-native-worklets CMake output past the path limit and Ninja
  looped on "build.ninja still dirty". Switching layouts needs Metro and Gradle stopped first
  (they lock `node_modules` files) and `--config.confirm-modules-purge=false` when non-interactive.
- Jest `testTimeout: 20000`: `renderRouter` transforms route modules inside the first test, so a
  cold transform cache (every CI run) took 35 s locally and timed out at the 5 s default under
  disk load.
- pnpm 11 runs a dependency check (and, if needed, an install pass) before every `pnpm <script>`;
  two such passes at once hung `pnpm expo run:android`. Long-running native builds call
  `./node_modules/.bin/expo` directly.
- Windows native-build path limit, part two: even hoisted, CMake embeds the absolute source path
  in native libs' object dirs (`.cxx/.../worklets.dir/D_/DEV/...`), so the project path counts
  twice and the SDK default CMake 3.22.1 (Ninja 1.10.2, not long-path aware) fails `mkdir` past
  260 chars even with LongPathsEnabled. A `subst` drive at the project root breaks Expo
  autolinking (`Couldn't find "package.json" up from path "K:\"`). Local fix: SDK package
  `cmake;4.1.2` (Ninja 1.12.1, both `longPathAware`) wired in via `cmake.dir` in the generated
  `android/local.properties` after `expo prebuild`; no native lib pins a CMake version.
- Runtime check (verifier, 2026-12-12, API 37 emulator, en-US): launch + bundle, migrations on a
  fresh DB (`kachka.db` holds only `__drizzle_migrations` with the baseline row), tab navigation
  and translated titles all pass. The committed smoke flow failed deterministically: the debug
  build requests `ACCESS_LOCAL_NETWORK` (RN debug manifest + expo-dev-launcher), Maestro's
  `clearState` revokes it, and the Android 17 permission dialog blocks the bundle load.
- Smoke flow launch on API 37+: `clearState` → `setPermissions`
  (`android.permission.ACCESS_LOCAL_NETWORK: allow`) → `openLink`; granting up front avoids the
  UI-language-dependent dialog and keeps the DB fresh; below API 37 the grant is a no-op.
- Raw-key guard: `assertNotVisible` text regex `[a-zA-Z][a-zA-Z0-9]*([.][a-zA-Z][a-zA-Z0-9]*)+`
  on every screen the flow visits (Maestro text selectors match the whole text, so real labels
  with spaces never trigger it).
- Raw-key guard limits (verifier): it matches whole element text only and its class has no
  `_`/`-`/`:`, so plural keys like `sets_one` would slip through, and legitimate `word.word`
  text (a domain) would false-fail; widen or scope it when such keys or text appear.
- Runtime check result: all four criteria PASS on the API 37 emulator (smoke flow 2/2 after the
  fix; the raw-key guard proven to fail on dotted text via the Expo Router sitemap).
- Toolchain (Node 26, Temurin JDK 17, Android Studio + AVD, Maestro, Windows long paths) is
  installed by the owner from commands the main loop provides.

## Reuse
- Reuse as is: `.gitignore` — append Expo/Node/native entries, keep every existing line.
- Reuse as is: `.github/PULL_REQUEST_TEMPLATE.md` — untouched; the CI workflow is a clean add
  under `.github/workflows/`.
- Reuse as is: `scripts/asOwner.mjs` — `.mjs`, so ESM regardless of the root `package.json`
  `type`; must keep running under Node 26.
- Reuse as is: i18n key naming `screen.key` (dot-namespaced), from
  `draft_docs/tech/README.md:95` (draft, unconfirmed; adopted here as the scaffold default).
- Lift first: none — no app code exists yet.

## Plan
Chunk A — app skeleton and gates (implementer)
- [x] Expo SDK 58 project at the repo root on pnpm: `package.json` (`packageManager`,
      `engines.node`), `.nvmrc`, TypeScript `strict`, app config with the identity above,
      `expo-dev-client`, iOS 17.0 / Android minSdk 29; `.gitignore`
      appended.
- [x] Expo Router: root Stack wrapping a `(tabs)` group — Today / History / Profile placeholder
      screens on plain RN primitives, with stable `testID`s for Maestro.
- [x] i18n: i18next + react-i18next + expo-localization init, `en`/`uk` resources, locale
      auto-detect with `en` fallback; tab titles and placeholder text via keys.
- [x] Gates: Biome config + `pnpm lint` / `pnpm format`; `pnpm typecheck` (`tsc --noEmit`);
      jscpd config + `pnpm dup`.
- [x] Jest (`jest-expo`) + RNTL with one smoke test; `pnpm test`.

Chunk B — storage harness (implementer)
- [x] `expo-sqlite` + `drizzle-orm` + `drizzle-kit`: `drizzle.config.ts`, a schema module with
      no tables, one custom baseline migration with no DDL, `.sql` bundling for Metro and Jest,
      migrations applied on app start with a visible error state on failure; a test for the
      harness glue.

Chunk C — runtime flow and CI (implementer)
- [x] Maestro smoke flow under `.maestro/`: app launches, Today visible, History and Profile
      reachable by tab.
- [x] GitHub Actions PR workflow: Node from `.nvmrc`, pnpm, frozen lockfile, lint, typecheck,
      dup, test.

Main loop
- [ ] `verifier` subagent (`.claude/agents/verifier.md`) + `CLAUDE.md` Subagents row and
      Test & verify owner cell — drafted, owner-approved before commit.
- [x] Toolchain installed by the owner; dev build built and installed on the emulator.
- [x] Fix (implementer): Metro host/port as a Maestro parameter with an 8081 default, the
      override proven on this machine (port 8082).
- [x] Fix (implementer): smoke flow survives the API 37 local-network permission prompt after
      `clearState` (language-independent), and asserts no raw i18n keys are visible; two
      consecutive passes on this emulator.
- [ ] Machine-only, not in the PR: after the runtime check, hand the owner commands to move
      the Android SDK, AVD and Gradle cache from C: to D: (C: has 14 GB free).
