# Project

A React Native (iOS + Android) gym workout tracker. A hobby project; v1 ships free, monetization planned for v2. Target audience — international, release on App Store + Google Play.

This file holds routing and process rules only, not project facts. Project state — the spec, the
process, open decisions — lives in `docs/**`, mapped by `docs/INDEX.md`; the process detail behind
the sections below is in `docs/process/`.

# Documentation layout

- `docs/` — the single source of truth for the spec and all project documentation. Navigate
  via `docs/INDEX.md`. All new documentation is written here and nowhere else.
- `draft_docs/` — the legacy pre-reset draft (spec, tech, visual, wireframes, handoff
  context). Read-only reference: consult it to clarify intent when `docs/` doesn't cover
  something yet, but treat anything found only there as unconfirmed until it's migrated
  into `docs/`. Never edit it. On any conflict, `docs/` wins.

# Workflow: spec → PR

Every unit of work moves through these stages; each stage names its owner.

```mermaid
flowchart TD
    A[Spec intake] --> B[Plan]
    B --> C[Implement]
    C --> D[Test & verify]
    D --> E[Review]
    E --> F[Docs sync]
    F --> G[PR]
```

| Stage | Purpose | Owner |
|---|---|---|
| Spec intake | Turn a raw request into a scoped task; create the task card; surface open questions before work starts | main assistant |
| Plan | Design the approach and the affected files; map what to reuse and what to lift first with one `search-manager` query into the card's `Reuse` section (lifts become the first Plan checkboxes); fill the card's Plan section | main assistant (`Plan` agent optional for architecturally heavy tasks) |
| Implement | Make the change | code/config: **`implementer` subagent (mandatory for carded Plan chunks)**, main assistant for direct edits under the threshold (see Implement dispatch); `docs/**`: **`docs-manager`** |
| Test & verify | Run the full test suite and check the change against its acceptance criteria; suites run from the main loop with `run_in_background`, never inside an agent; for a change with a runtime surface the main loop builds and installs the dev build, then hands the runtime check to `verifier` | suites and the build: main assistant; runtime check: **`verifier`** |
| Review | Check correctness, security, performance, and reuse across the whole branch diff before merge; findings go to `implementer`, or to a main-loop direct edit under the threshold — never `--fix` or `/simplify`, which edit code outside both | `engineering:code-review` skill; reuse sweep by `search-manager`, handed the changed file list (it cannot run git) and asked what existing code each addition duplicates (skipped when the branch changes under ~50 lines of code and adds no new source file) |
| Docs sync | Bring `docs/` in line with the change; a card decision that must outlive the task is written into `docs/` | **`docs-manager`** (dispatched with the changed file list and the card's `Decisions`) |
| PR | Commit, push, open the pull request with summary + test plan | main assistant (**`ship-pr` skill, mandatory**) |

Test & verify and Review apply to branches that change code or config. A docs-only branch goes from
Implement to PR, once the owner has approved the assembled result.

When a new subagent takes over a stage, update its "Owner" cell in the same change.

# Task cards

Every non-trivial unit of work is tracked by a task card — one markdown file created at Spec
intake from `tasks/_template.md`, named after the branch short-description
(`tasks/workout-timer.md` ↔ `feature/workout-timer`). Full rules (skip threshold, lifecycle, stage
exit criteria) live in [docs/process/02_TASK_WORKFLOW.md](docs/process/02_TASK_WORKFLOW.md).
Routing rules:

- The main assistant creates and edits task cards directly — `tasks/` is a working directory,
  not project documentation, and is outside `docs-manager`'s scope.
- Cards are Claude-facing → written in English; update the `Stage:` line and Plan checkboxes
  on every stage transition.
- A card lives only on its task branch: the `ship-pr` skill mines it for the PR description and
  deletes it in the final commit before opening the PR. `main` contains only `tasks/_template.md`.
- Skip the card only when ALL hold: no project decisions to record, scope obvious without
  discussion, work fits a single session (typo/bump/small docs-only tweaks).
- **Source and config files must never cite a `tasks/*.md` path in a comment.** The card is deleted
  before its own PR opens, so such a pointer dangles by construction. If the fact must outlive the
  task, it is a Docs sync item.

# Subagents

| Agent | Responsibility | When to invoke | Scope boundary |
|---|---|---|---|
| `docs-manager` | Sole authority for creating/editing/reconciling everything under `docs/` — spec files, pattern files, the doc map | Any create/edit/update/delete/reconcile on files in `docs/`; the Docs sync stage; whenever a change elsewhere makes existing docs stale | Scope is `docs/` and nothing outside it — the root `README.md` and `draft_docs/**` included |
| `search-manager` | Read-only project search: `docs/INDEX.md` map first, then codebase, then `draft_docs/` as a last-resort draft reference; returns synthesized answers with `file:line` citations | Any exploratory search beyond a single targeted lookup (>2-3 Glob/Grep/Read calls) during Spec intake/Plan/Implement; the Plan stage's `Reuse` query and the Review stage's reuse sweep; every `/ask` question | Never edits anything; `draft_docs/` findings are always marked "draft, not confirmed"; doesn't satisfy the caller's own pre-`Edit` `Read` requirement — see Search discipline below |
| `implementer` | Edits project code and configuration files (everything in the repo except `docs/**`, `README.md`, `tasks/**`, `CLAUDE.md`, `.claude/**`, `draft_docs/**`), apart from the main loop's direct edits under the threshold | Implement stage of carded tasks — dispatched per chunk of related Plan checkboxes with the card as the brief (see Implement dispatch below) — and any ad-hoc code/config change above the direct-edit threshold | Never edits docs (`docs-manager`), `README.md`, `tasks/**`, `CLAUDE.md`, `.claude/**` (main loop); never runs git mutations (main loop, `ship-pr`); the task card is read-only for it — it reports back, the main session updates the card |
| `verifier` | Independent runtime check: drives the installed dev build on the Android emulator with Maestro and judges the change against the card's acceptance criteria, pass/fail per criterion with evidence | Test & verify of any change with a runtime surface, once the main loop has built and installed the dev build and started Metro | Never edits repo files (`.maestro/` included — flows worth keeping are reported to `implementer`); never builds/installs the app or runs the Jest suite (main loop); writes only into the scratch directory it is given |

New subagents must be added to this table (name, responsibility, invocation trigger, scope
boundary) in the same change that introduces them — this table is the single source of truth
for which subagent owns which kind of work.

Enforcement: any operation that falls under a subagent's "Responsibility" column MUST be
delegated to it via the Agent tool — never hand-edited from the main loop. Files listed under a
subagent's "Scope boundary" as excluded are edited directly by the main loop instead.

`CLAUDE.md`, `.claude/**` and `README.md` are authored in the main session with explicit user
approval, out of scope for all subagents to **edit**.

Git and PR work runs in the main loop through the `ship-pr` skill, with standing, project-scoped
authorization to commit, push, and open PRs autonomously — no per-action confirmation —
overriding the default "confirm before push" caution for exactly those three actions. Every path
in the repo is committed this way, `CLAUDE.md` and `.claude/**` included. Never merging and never
force-pushing are enforced by `scripts/asOwner.mjs` and the deny rules in `.claude/settings.json`.

# Implement dispatch

Carded Plan chunks and every code/config change above the direct-edit threshold route through
`implementer`.

Direct-edit threshold: outside a dispatched chunk, the main loop edits code/config itself when it
already knows the exact change, it needs no exploration, and it touches at most 2 files and about
20 changed lines. It runs the project's lint, typecheck and the related test files (whichever
exist) before committing. Anything larger, or a change that turns out to need exploration, is
dispatched.

Orchestration protocol (the main session's duties — the agent's own duties live in its agent
file):

- Before dispatch: bring the task card up to date (fresh session decisions → `Decisions`), then
  keep the prompt thin — card path + which Plan checkboxes form the chunk. For no-card ad-hoc
  fixes the dispatch prompt itself is the full brief.
- Chunking: group related checkboxes so each chunk ends in a verifiable state — judgment call
  at dispatch time.
- Verification in a brief stops at lint, typecheck and the chunk's related test files. Never ask
  for the full suite: it belongs to Test & verify, where the main loop runs it in the background.
- Acceptance: the agent returns a structured report (checkbox status, deviations, decision
  candidates, extraction candidates, verification evidence, doc-staleness flags); the main session
  reviews it, checks the card's boxes, and appends `Decisions` itself — the agent never edits the
  card. Each extraction candidate gets a verdict: lift now (a new dispatch) or deliberate
  duplication (a `Decisions` line with the reason). Doc-staleness flags go to `docs-manager` at
  Docs sync.
- Corrections: batch every fix to the just-delivered chunk into one `SendMessage` to the same
  agent (its context is still warm), unless the whole fix list is under the direct-edit threshold;
  new scope = a new dispatch. Every call re-sends the whole context, so once the agent's
  completion reports 300k+ tokens (its final context), dispatch a fresh implementer with the card
  and the open fix list instead.

# Search discipline

Codebase/doc search that goes beyond a single targeted lookup (roughly more than 2-3
Glob/Grep/Read calls), and any ad-hoc question the user asks mid-workflow about how the project
or code works, is delegated to `search-manager` — not run inline in the main loop. A single,
precisely-targeted lookup (you already know the file, or one Grep call answers it) stays direct.

Exception for main-loop edits: a dispatched `implementer` or `docs-manager` reads what it edits
inside its own run. But for the files the main loop edits directly (`tasks/**`, `CLAUDE.md`,
`.claude/**`, `README.md`, and code under the direct-edit threshold), `search-manager`'s findings
only tell you *where* to look — the file must still be freshly read with the main loop's own
`Read` tool immediately before `Edit`, since a subagent's `Read` does not satisfy `Edit`'s
same-conversation precondition.

# Commands

| Command | Purpose | Scope |
|---|---|---|
| `/ask <question>` | Explicit forced path for the user to get a project/codebase question answered via `search-manager` without spending main-session context on the search | User-facing only; always delegates, never answers inline |
| `/grill-me` | Interviews the user one question at a time down each branch of a plan/design's decision tree until reaching shared understanding; delegates codebase-answerable questions to `search-manager` | User-facing only; invoked to stress-test a plan before committing to it |
| `/ship-pr` | Branches, commits, pushes and opens a PR in this repo as MaxKibets via `scripts/asOwner.mjs`; mines and deletes the task card; stops at the PR link | Skill: the main loop at the PR stage and for any branch/commit, or the user directly; never merges |

New commands must be added to this table in the same change that introduces them — same
single-source-of-truth rule as the Subagents table above.

# Compact instructions

Auto-compaction can fire mid-workflow, so the summary must keep verbatim:

- the branch, the active task card path and its `Stage:` line;
- every agent still running or awaiting a `SendMessage` resume: its ID, what it was dispatched
  for, and its open fix list;
- background task IDs and what each one runs;
- user decisions and requirements not yet written to the card.

In a subagent, keep the dispatch brief, the files changed so far, the verification results, and
the deviations and decision / extraction candidates its final report must list.

Drop tool output that the card or a commit already records, full diffs, and logs of passing runs.
