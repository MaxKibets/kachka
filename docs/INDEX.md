# Documentation Map

Single source of truth for navigating this repo's documentation. Organized by directory, one
sentence per entry stating each file's purpose — enough to decide "is what I need in here?"
without opening the file.

## Root

- [README.md](../README.md) — placeholder stub, just the title and no real content yet;
  skip opening it. Intended to eventually hold the project overview, prerequisites, and
  quickstart for installing and running the app locally.
- [draft_docs/](../draft_docs/) — legacy pre-reset draft documentation, kept read-only;
  consult only to clarify intent that `docs/` doesn't cover yet, never authoritative, and
  out of scope for docs-manager to edit.

## `docs/`

- [INDEX.md](INDEX.md) — this file; the documentation map itself.
- [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) — live tracker of unresolved decisions, each
  pointing at the doc that covers the topic when one exists.
- [TECH.md](TECH.md) — the v1 technology choices and the NFR baseline they rest on.
- [DESIGN.md](DESIGN.md) — pointer to the design system's and the screen mockups' external
  source of truth, and the contract for how they cross into spec and code.
- [EXERCISE_SOURCING.md](EXERCISE_SOURCING.md) — where the seed exercise catalog's data comes
  from and the licensing decisions behind it.

## `docs/spec/`

- [_pattern.md](spec/_pattern.md) — the pattern every spec file follows.
- [FOUNDATIONS.md](spec/FOUNDATIONS.md) — app-wide settings and shared entities that no single
  screen zone owns.
- [TODAY.md](spec/TODAY.md) — the Today tab: starting a workout and handling one already in
  progress.
- [EXERCISES.md](spec/EXERCISES.md) — the exercise catalog: the movements available for
  logging workouts, bundled and user-created.

## `docs/process/`

- [_pattern.md](process/_pattern.md) — the pattern every process file follows.
- [01_DEV_PROCESS.md](process/01_DEV_PROCESS.md) — how code and docs are branched, committed,
  reviewed, and merged.
- [02_TASK_WORKFLOW.md](process/02_TASK_WORKFLOW.md) — how a task card tracks non-trivial work
  through the stage pipeline in `CLAUDE.md`.
- [03_VERIFICATION.md](process/03_VERIFICATION.md) — the gates and runtime-check recipe that
  verify a change.
