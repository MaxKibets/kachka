# Dev Process

Purpose: how code and docs are branched, committed, reviewed, and merged.

| § | Topic | Decision |
|---|---|---|
| 01 | [Branching](#01-branching) | Short-lived branches off `main`, merged back through a PR; `main` is the only long-lived branch. |
| 02 | [Branch naming](#02-branch-naming) | `type/short-description`, with `type` one of `feature`, `fix`, `docs`, `chore`. |
| 03 | [Commit convention](#03-commit-convention) | Conventional Commits, written in English. |
| 04 | [Merge strategy](#04-merge-strategy) | Squash and merge — one commit on `main` per PR, titled by the PR. |
| 05 | [Branch protection](#05-branch-protection) | None configured on `main`; merging is the owner's by convention. |
| 06 | [GitHub account](#06-github-account) | Every remote git/`gh` operation runs as `MaxKibets` via `scripts/asOwner.mjs`. |
| 07 | [Review](#07-review) | Code/config PRs pass `engineering:code-review`; docs-only PRs are reviewed by the owner. |
| 08 | [PR description](#08-pr-description) | The `Summary` + `Test plan` template in `.github/PULL_REQUEST_TEMPLATE.md`, in English. |
| 09 | [Branch cleanup](#09-branch-cleanup) | The owner deletes the merged branch on origin; GitHub doesn't do it automatically here. |

## 01. Branching

**Decision:** A short-lived branch starts from `main` and merges back into it through a pull
request. `main` is the only long-lived branch in this repo.

## 02. Branch naming

**Decision:** A branch is named `type/short-description`, with `type` one of `feature/…`,
`fix/…`, `docs/…`, or `chore/…`.

## 03. Commit convention

**Decision:** Commits follow Conventional Commits and are written in English.

## 04. Merge strategy

**Decision:** PRs merge into `main` by squash and merge: exactly one commit lands on `main`
per PR, titled by the PR's title.

## 05. Branch protection

**Decision:** `main` carries no configured branch-protection rules; merging is the project
owner's call by convention, not by a GitHub-enforced gate.

On Claude's side, two mechanisms stand in for that gate: `scripts/asOwner.mjs` and the deny
rules in `.claude/settings.json` refuse force-push and PR-merge operations.

## 06. GitHub account

**Decision:** Every remote git and `gh` operation runs as the `MaxKibets` GitHub account,
through `scripts/asOwner.mjs`, which checks the authenticated login before a push or PR
creation.

**Why:** Other `gh` accounts present on this machine have no push access to the repo.

## 07. Review

**Decision:** A PR that changes code or config passes the `engineering:code-review` skill
before merge; a docs-only PR is reviewed by the owner instead.

Neither review substitutes for the owner's approval — the owner is the one who merges, in
either case.

## 08. PR description

**Decision:** Every PR description follows the `Summary` + `Test plan` template at
`.github/PULL_REQUEST_TEMPLATE.md`, written in English.

## 09. Branch cleanup

**Decision:** This repo does not have GitHub auto-delete head branches on merge, so the
merged branch is deleted on origin by the owner, using the exact command Claude hands over.

**Why:** The auto-mode classifier refuses that delete-push from Claude itself.

Open items affecting this file are tracked in [docs/OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
