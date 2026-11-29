---
name: ship-pr
description: Branch, commit, push and open a PR in this repo (MaxKibets/kachka) from the main loop. Use whenever a unit of work is ready to commit or turn into a PR, and for any branch operation. Never merges.
---

# Account and limits

Every command that reaches GitHub goes through `node scripts/asOwner.mjs git|gh <args>`. The script
supplies the MaxKibets token and credential helper, checks the login before a push or
`gh pr create`, and refuses force-push, deleting `main`, `gh pr merge` and `gh repo delete`. Never
call `gh` or a remote `git` command bare. Local git (`status`, `diff`, `add`, `commit`, `branch`)
runs directly. If the script stops on the login, tell the owner.

Never force-push, rewrite `main`, or merge a PR: merging is the owner's. A merge conflict that needs
a judgment call goes to the owner, not a guess.

Work branches start from `origin/main` and merge back into it.

# Branch

`type/short-description` (`feature/workout-timer`, `fix/set-rounding`, `docs/today-zone`,
`chore/ci-setup`). With a card, the short-description is the card's filename
(`tasks/workout-timer.md` → `feature/workout-timer`). Starting committable work on `main` or an
unrelated branch means a new branch first: fetch, then branch from `origin/main`.

# Commit

1. Read `git status` and the scoped `git diff`. Stage by path, never `-A` or `.`.
2. Stop and tell the owner if the diff holds anything that looks like a secret.
3. Conventional Commits prefix (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`), message
   in English via heredoc, ending with the session's attribution trailer.
4. When the classifier refuses a commit that touches `.claude/agents/**` (it can read as
   self-modification), that commit is the owner's: leave those paths unstaged and say so.

The card is committed with the work on its branch, so the task survives sessions and machines.

# Push

`node scripts/asOwner.mjs git push -u origin <branch>` on a new branch, without `-u` after. Before
pushing more commits to an open PR, check it is still open: the owner merges without announcing.

# PR

1. Mine the card's Goal, Decisions and Plan for the body, then delete the card in a final `chore:`
   commit. A PR's diff never adds a card; `tasks/_template.md` is the only one on `main`.
2. Push, then `node scripts/asOwner.mjs gh pr create --base main` with a title in Conventional
   Commits form and this body, in English:

   ```
   ## Summary
   <1-3 bullets>

   ## Test plan
   <checklist of how it was verified>
   ```

   ending with the session's PR attribution line.
3. Bind the PR in the app (`get_status`, then `bind_pr` if it is not reported) and stop at the link.

# After the owner merges

GitHub does not delete head branches here. The merged branch is deleted on origin with
`node scripts/asOwner.mjs git push origin --delete <branch>` (the script refuses `main`). Auto
mode's classifier refuses that push from Claude as destructive, so hand the owner the exact command;
delete the local branch and remove the task's worktree yourself.
