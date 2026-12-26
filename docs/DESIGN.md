# Design System

The visual system (colors, type, spacing, motion, components) lives outside this repo, in the
claude.ai artifact **"Kachka"** (`https://claude.ai/artifact/UzeoE1ecg8LPAYCRwsGR1e`, slug
`e2b36e92-5d26-44d9-9f7f-9de75363d33d`), namespace `Kachka`. Repo docs never duplicate its
content — this file is the pointer and the contract, not a copy.

Screen mockups — every zone's screens, sheets and dialogs, composed from that system — live in
the claude.ai Design canvas **"Kachka: екрани"**
(`https://claude.ai/artifact/FC2S7aGvXiBcmQWaHiBVJs`, slug
`72ea017d-7315-42b2-88f9-9f8c5cd904dc`): one page per zone plus a light-theme page, Ukrainian
copy only. Both artifacts are private to the owner's account. Artifacts titled "... OLD" are the
previous generation and are not a source.

## Division of authority

- **Behavior** — `docs/spec/` wins: flows, screen structure, rules.
- **Visuals** — the design system wins: tokens, component look and feel, motion.
- A zone with no spec file yet takes its screen structure and states from the canvas, until that
  zone's spec file is written — then the spec file wins.

## Naming contract

The system holds only components used in two or more places; those are implemented 1:1 under
the same name (`Button` implements `Button`). A part that lives on a single screen — a set
table, an exercise card, a rest bar, the number pad, `TodayWorkoutCard` — is not in the system:
it's composed from system components, and its name comes from its zone's spec file. No component
inventory is maintained in this repo; the system artifact is the live inventory.

## What crosses into the repo at implementation time

One-way, design → code:

- `tokens.json` → the RN theme, keeping names 1:1; `px` values become `dp`.
- `index.d.ts` plus each component's own README → the props and behavior contract for its RN
  implementation; `onClick` becomes `onPress`.
- Icon paths from `ICONS` in `bundle.js` → one `Icon` component on `react-native-svg` — no SVG
  asset files.
- Manrope, weights 500/700/800, as font files.

`bundle.js` and `bundle.css` are the web preview and are never copied into the app.

## Drift rules

- A design change that affects behavior → reconcile the affected `docs/spec/` zone file(s).
- A spec need with no matching design component → add a row to `docs/OPEN_QUESTIONS.md`, or
  design the component in the system first.
- A component moves from screen-specific to the system only once a second place needs it.

## Sync mechanism

Authoring stays in the claude.ai artifacts. Claude Code sessions read both through the
claude-artifacts tools (`list_files` / `read_file`, by slug) — read-only from the repo's side.
Each artifact keeps its content as files under `project/`: `project/README.md` (usage rules),
`project/tokens.json`, `project/components/index.d.ts` (props), each
`project/components/<Name>/README.md` (rules per component), and `project/components/bundle.js`
/ `bundle.css` (the web preview). The canvas also holds an installed copy of the system under
`project/ds/kachka/` — that copy is not where the system is edited; the system artifact is.
