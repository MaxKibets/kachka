# Verification

Purpose: the gates and the runtime-check recipe that verify a change at Implement, Test &
verify, and CI.

| § | Topic | Decision |
|---|---|---|
| 01 | [Verification gates](#01-verification-gates) | `pnpm lint`, `pnpm typecheck`, `pnpm dup`, `pnpm test`; Implement runs all four on the chunk, Test & verify runs the full set, CI runs all four on every PR. |
| 02 | [Runtime check recipe](#02-runtime-check-recipe) | The main loop builds, installs and boots the dev build on an Android emulator and starts Metro; the `verifier` subagent drives it with Maestro against the acceptance criteria. |

## 01. Verification gates

**Decision:** Four gates check a change: `pnpm lint` (Biome check), `pnpm typecheck` (`tsc
--noEmit`), `pnpm dup` (jscpd), `pnpm test` (Jest, `jest-expo` + RNTL). At Implement, the
`implementer` runs all four on its chunk plus the chunk's related test files. At Test & verify,
the main loop runs the full set from the background. CI (`.github/workflows/ci.yml`) runs all
four on every pull request into `main`. Maestro is not part of CI — it runs locally only,
against an Android emulator.

## 02. Runtime check recipe

**Decision:** For a change with a runtime surface, the main loop builds and installs the dev
build on an Android emulator and starts Metro, then hands off to the `verifier` subagent, which
drives the installed app with Maestro against the task card's acceptance criteria.

Main-loop steps, in order:
```mermaid
flowchart TD
    A[Boot the Android emulator] --> B[expo prebuild]
    B --> C["Point Gradle at an SDK CMake >= 4.1 via local.properties"]
    C --> D["Build and install: expo run:android --no-bundler"]
    D --> E["Start Metro: expo start --dev-client --port METRO_PORT"]
    E --> F[Hand off to verifier]
```

- `expo prebuild` generates `android/`. Its generated `android/local.properties` then needs a
  `cmake.dir` line pointing at an SDK-installed CMake ≥ 4.1 (its bundled Ninja is long-path
  aware) — the SDK's default CMake 3.22.1 ships Ninja 1.10.2, which is not, and fails on CMake
  object paths past 260 characters.
- The build/install command invokes `./node_modules/.bin/expo run:android --no-bundler`
  directly rather than through `pnpm`: pnpm 11 runs a dependency check before every script, and
  two such checks running at once — this one alongside another `pnpm` command — can hang the
  native build.
- Metro serves the dev build on `METRO_PORT`, defaulting to 8081; a different port is used when
  8081 is already held on the host.
- The `verifier` subagent runs `maestro test -e METRO_PORT=<port> .maestro/`, plus any ad-hoc
  flows it writes for criteria not covered by a committed flow.

The committed smoke flow's launch sequence is `clearState` → `setPermissions`
(`android.permission.ACCESS_LOCAL_NETWORK: allow`) → `openLink` to the dev-client URL.
`setPermissions` is needed because `clearState` revokes that permission, and on Android API 37+
its grant dialog blocks the debug build's bundle load; granting it up front avoids a
UI-language-dependent dialog and keeps every run's database fresh. Below API 37 the grant is a
no-op.

Every screen the flow visits is also checked for a raw i18n key with a text-regex guard —
`[a-zA-Z][a-zA-Z0-9]*([.][a-zA-Z][a-zA-Z0-9]*)+`, asserted not visible. The guard matches only an
element's whole text, and its character class has no `_`, `-`, or `:`, so a plural key like
`sets_one` would slip through, and legitimate dotted text (such as a domain name) would
false-fail; widen or scope the guard if such keys or text start appearing on screen.
