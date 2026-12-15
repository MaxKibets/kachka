# Task Workflow

Purpose: how non-trivial work is tracked by a task card through the spec → PR pipeline in
`CLAUDE.md`.

| § | Topic | Decision |
|---|---|---|
| 01 | [Task card definition and location](#01-task-card-definition-and-location) | One Markdown card per non-trivial unit of work, at `tasks/<branch-short-description>.md`. |
| 02 | [Skip threshold](#02-skip-threshold) | A card is skipped only when the task needs no decisions, no discussion, and fits one session. |
| 03 | [Task card lifecycle](#03-task-card-lifecycle) | Created at Spec intake, updated in place through every stage, mined and deleted at PR. |
| 04 | [Task card template](#04-task-card-template) | Six mandatory sections: `Stage`, `Goal`, `Out of scope`, `Decisions`, `Reuse`, `Plan`. |
| 05 | [Task start](#05-task-start) | Rule-based: a non-trivial task's Spec intake begins by creating the card, no slash command. |
| 06 | [Plan stage ownership](#06-plan-stage-ownership) | The main assistant writes the Plan, using `search-manager` for reconnaissance. |
| 07 | [Stage exit criteria](#07-stage-exit-criteria) | Each stage has one concrete, verifiable exit condition. |
| 08 | [Decision durability](#08-decision-durability) | At Docs sync, a card's `Decisions` that must outlive the task move into `docs/`; everything else is deleted with the card. |

## 01. Task card definition and location

**Decision:** Every non-trivial unit of work is tracked by one Markdown task card, created
from `tasks/_template.md` at `tasks/<branch-short-description>.md` — e.g. `tasks/workout-timer.md`
for branch `feature/workout-timer`.

`tasks/` is a working directory, not project documentation: the main assistant creates and
edits cards directly, and cards are Claude-facing, so they are written in English.

**Why:** A card survives context compaction and session changes, and subagents read it with a
plain Read instead of needing the context re-transferred.

## 02. Skip threshold

**Decision:** Every non-trivial task gets a card. A card is skipped only when all three hold:
no project decisions to record, scope obvious without discussion, and the work fits one
session (a typo fix, a dependency bump, a small docs-only tweak).

## 03. Task card lifecycle

**Decision:** A card is created at Spec intake, committed on the task branch so it reaches
origin, kept current in place — its `Stage:` line and Plan checkboxes updated by the main
assistant at every stage transition — then mined for the PR description and deleted by the
`ship-pr` skill in a final `chore:` commit before the PR opens.

Task card lifecycle, creation through deletion:
```mermaid
flowchart TD
    A[Created at Spec intake] --> B[Updated in place through each stage]
    B --> C[Decisions reviewed at Docs sync]
    C --> D[Mined for the PR description, then deleted]
```

**Why:** `main` never carries a task card, only `tasks/_template.md`. The task's history after
merge lives in the PR; a decision that must outlive the task moves into `docs/` (§08) instead
of sitting in a stale working file.

## 04. Task card template

**Decision:** A card carries six mandatory sections — `Stage`, `Goal`, `Out of scope`,
`Decisions`, `Reuse`, and `Plan` with checkboxes. A task may add sections, such as `Risks`,
when genuinely needed.

## 05. Task start

**Decision:** Starting a card is rule-based rather than a slash command: Spec intake for a
non-trivial task begins by creating the card.

## 06. Plan stage ownership

**Decision:** The main assistant writes the Plan itself, using `search-manager` for
reconnaissance. The built-in `Plan` agent is optional, at the assistant's judgment, for
architecturally heavy tasks.

## 07. Stage exit criteria

**Decision:** Each stage has one concrete, verifiable exit condition.

| Stage | Exit condition |
|---|---|
| Spec intake | Card created; `Goal` and `Out of scope` filled; open questions resolved. |
| Plan | `Reuse` filled from one `search-manager` query (what to reuse as is, what to lift first); lifts become the first Plan checkboxes; the rest of the Plan written. |
| Implement | All Plan checkboxes done; every extraction candidate the `implementer` reported carries a verdict — lift now (a new dispatch) or deliberate duplication recorded as a `Decisions` line. For a docs-only task: `docs-manager` has written the change and the owner has approved the assembled result. |
| Test & verify | The full test suite is green; for a change with a runtime surface, the `verifier` subagent has reported pass per acceptance criterion (`03_VERIFICATION.md`); n/a for a change with no runtime surface (docs-only, config-only). |
| Review | `engineering:code-review` run, plus a `search-manager` reuse sweep handed the branch's changed file list (skipped when the branch changes under ~50 lines of code and adds no new source file); no unaddressed findings; findings go to `implementer` or to a main-loop direct edit under the `CLAUDE.md` threshold — never to `--fix` or `/simplify`, which edit code outside both. n/a for a docs-only branch. |
| Docs sync | `docs-manager` was dispatched with the branch's changed file list and the card's `Decisions`; stale docs updated, or none affected. |
| PR | Opened through the `ship-pr` skill; card deleted from the branch. |

## 08. Decision durability

**Decision:** At Docs sync, the card's `Decisions` are reviewed. A decision that must outlive
the task is written into `docs/` by `docs-manager` — product decisions into the spec, owed
work into `docs/OPEN_QUESTIONS.md`. A "deliberate, don't fix" note about a single site becomes
a one-line comment at that site, written with the code. Everything else is deleted with the
card.

Only `Decisions` is reviewed: `Out of scope` is deleted with the card, so a constraint meant
to outlive the task must be written as a `Decisions` entry from the start.

Open items affecting this file are tracked in [docs/OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
