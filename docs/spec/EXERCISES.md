# Exercises

> Scope: the exercise catalog — the Exercise entity, the seed catalog, custom exercises,
> search, and collision handling. Map: docs/INDEX.md.
> Behavior only; for the visual system see docs/DESIGN.md.

## 1. Overview

The exercise catalog backs every place the user attaches an exercise to a workout: picking one
while adding it to a workout (IN_WORKOUT.md), and creating a custom exercise when the catalog
doesn't have what they need. The catalog has two layers — a bundled system seed catalog plus
exercises the user creates (§2) — and both layers share one entity shape (§4), so the
in-workout screen, history, and logging code never need to special-case one over the other.

## 2. Two-layer catalog

- **System seed** — bundled with the app, covering roughly 200-300 canonical movements expressed
  as ~400-500 variant records (§3) — chosen to cover the overwhelming majority of real gym
  sessions. Sourced from free-exercise-db and processed in-house down to the canonical set; full
  sourcing and licensing background is docs/EXERCISE_SOURCING.md. The concrete seed list hasn't
  been enumerated yet (tracked in docs/OPEN_QUESTIONS.md).
- **User-created** — mandatory, not a nice-to-have. Enumerating every real-world exercise
  variation isn't achievable, so user-created exercises are the mechanism that covers the long
  tail the seed catalog can't (§8).

## 3. One catalog record per variant

Each real-world variant — different equipment, angle, grip — is its own catalog record, with
its own `id`, history, progress, and personal records: "Bench Press (Barbell)", "Bench Press
(Dumbbell)", "Incline Bench Press (Barbell)" are three separate records, not one base movement
carrying attributes. Equipment, angle, and grip are part of a variant's identity (its `name`),
not attributes layered on a shared base record.

Every history consumer keys on `exerciseId` — the progress chart, personal records, "repeat
last" cloning (TODAY.md §4), backup (§12). If barbell and dumbbell bench press shared one id, a
switch between them would read as a collapse on the progress chart, and every consumer would
need attribute-aware grouping just to tell them apart. Strong and Hevy model variants the same
way.

The seed catalog only lists curated, real-world variants — never an exhaustive cartesian product
of every equipment × angle × grip combination. Rare combinations (e.g. a decline Smith-machine
press) are left to custom exercises (§8) rather than seeded; this is what keeps the picker from
the bloat a full cartesian product would cause, while still giving each real variant its own
history.

`family` (§4) is an optional display-only grouping on top of this — the picker can collapse
"Bench Press" into its variants — and it never merges their history.

## 4. Exercise entity

| Field | Description |
| --- | --- |
| `id` | Stable identifier — never changed or reused, including across a later rename or edit. |
| `name` | Canonical display name — carries the variant's identity (§3). |
| `aliases[]` | Short forms, translations, and slang the user might search by (§6). |
| `family` | Optional grouping key for display only, e.g. all "Bench Press" variants — the picker collapses records sharing a `family` (§3); history and personal records stay per `id` and never merge across one. |
| `primaryMuscles[]` | Muscle groups the movement targets directly; drives the muscle-map highlight (§13). Required for custom exercises (§8). |
| `secondaryMuscles[]` | Muscle groups the movement engages secondarily; also drives the muscle-map highlight (§13). |
| `equipment` | Descriptive/filter field (e.g. barbell, dumbbell, machine, smith). The variant's equipment is already part of its `name` (§3) — this field is for filtering, not identity. |
| `mechanic` | `compound` \| `isolation`. Nullable — empty for custom exercises (§8); drives no v1 behavior. |
| `force` | `push` \| `pull` \| `static`. Nullable — empty for custom exercises (§8); drives no v1 behavior. |
| `loggingType` | `weight_reps` \| `bodyweight_reps` \| `duration` (§5) — determines the set table's columns. Locked after the first logged set (§8). |
| `source` | `seed` \| `user` — which layer (§2) the exercise came from. |
| `deprecated` | Seed-only, optional. `true` once the record is retired — hidden from picker and search for everyone; history stays intact (§10). |
| `replacedBy` | Seed-only, optional. Points at the replacement record's `id` when `deprecated` is set (§10); the app offers a manual merge into it, never performs one silently (§11). |

Workout logs reference exercises by `exerciseId`, and that id is never changed or reused —
including when an exercise is renamed in a later release. The seed catalog carries its own
version number, independent of the app's version, and updates independently with app releases.

## 5. Logging types

`loggingType` (§4) determines the set table's columns:

| Type | Columns | Examples |
| --- | --- | --- |
| `weight_reps` | weight × reps | Bench press, squat, row |
| `bodyweight_reps` | reps, with optional added weight (e.g. a weighted belt) | Pull-ups, push-ups, dips |
| `duration` | time | Plank, dead hang |

**Volume** is `Σ (entered weight × reps)` across a workout's sets. A `bodyweight_reps` set with
no added weight, and every `duration` set, contributes `0` to volume but still counts toward the
set count. Adding the user's body weight into the sum was rejected — it would require asking for
and maintaining a body-weight figure the app otherwise has no use for.

**Dumbbells** are logged as the weight of one dumbbell, as printed on it — volume uses that
entered value, not a doubled figure. Barbell and dumbbell versions of a lift are separate records
(§3), so doubling would affect no progress comparison, and the printed number is the simplest
thing to enter.

Weight values are stored with their unit (FOUNDATIONS.md); volume is computed in the user's
currently chosen unit.

## 6. Search

Aliases and fuzzy search are required — users search by short forms, local-language names, and
slang ("bench", "BP", "жим лежачи"). A single canonical name per exercise makes the picker
unusable in practice. Search excludes archived (§9) and `deprecated` (§10) exercises by default.
Picker layout and interaction live in IN_WORKOUT.md; this zone covers only the entity fields
(`name`, `aliases[]`, §4) search matches against, and the create-bridge rules in §7.

## 7. Search → create bridge

A "Create "{query}"" action is always present at the bottom of search results, even when active
matches are found — search is fuzzy, so a query for a missing exercise often still returns
unrelated non-empty results; if Create only appeared on zero results, the user would never see
it.

| Situation | Result |
| --- | --- |
| Active results found | Show them; "Create "{query}"" stays available at the bottom. |
| No active results | "Create "{query}"" becomes the primary action, name prefilled from the query. |
| No active results, but an archived match | Show "Archived: {name} → Restore" alongside Create. |
| Query matches the old name of a `deprecated` exercise that has `replacedBy` (§10) | Surface the replacement instead. |
| Query matches a `deprecated` exercise with no `replacedBy` | Not shown. |

Pressing Create runs the duplicate check from §8 before the new exercise is saved.

## 8. Custom exercises

A custom exercise is a regular Exercise record (§4) with `source: user` — it carries the same
fields as a seed exercise and participates in search, aliases, and the muscle map identically.
The creation entry point and form live in IN_WORKOUT.md; this zone covers only the resulting entity,
its validation, and its catalog behavior.

**Required at creation:** `name`; `loggingType` (§5) — preselected `weight_reps`, chosen
deliberately up front since it locks after the first logged set; `primaryMuscles` with at least
one group — without it the exercise would show an empty muscle map (§13).

**Optional:** `equipment` (defaults to "other" — for a custom exercise the equipment is usually
already in the name), `secondaryMuscles`, `family` (§3) — attach to an existing family or leave
ungrouped, `aliases`.

**Not shown in the form:** `mechanic` and `force` stay empty for custom exercises — they drive no
v1 behavior and exist in the seed only because free-exercise-db provides them
(docs/EXERCISE_SOURCING.md).

**Duplicate names**, checked when the user saves:

| Match | Result |
| --- | --- |
| Exact match (case- and whitespace-insensitive) with an active exercise | Blocked; offer to open the existing one. |
| Exact match with an archived exercise | Offer to restore it instead — restoring brings its history back too (§9). |
| Alias match or similar name | Non-blocking "Did you mean…" hint only — similar names are often genuinely different exercises (Larsen press vs. bench press), unlike exact duplicates, which are almost always mistakes. |

**Editing** a custom exercise: `name`, `aliases`, `primaryMuscles`/`secondaryMuscles`,
`equipment`, and `family` stay editable at any time; history shows the new name since `id`
doesn't change. `loggingType` locks after the first logged set — switching a plank from
`duration` to `weight_reps` would make every past set meaningless.

Seed exercises are read-only in v1 — the only action available on one is archiving it (§9).
Aliases (§6) already cover "I call it BP"; user name overrides on top of a seed exercise are
deferred to v2.

## 9. Deletion and archiving

| Case | Result |
| --- | --- |
| Custom exercise, no logged sets | Deleted outright. |
| Custom exercise, has logged sets | Archived — hidden from picker and search, still shown in history under its name, restorable. |
| Seed exercise the user doesn't do | Same archiving mechanism — one action hides either catalog layer from the picker. |

Archiving instead of cascade-deleting avoids three rejected alternatives: cascade-deleting the
logged sets silently rewrites past workouts' volume and is irreversible; deleting only the
exercise record leaves orphaned "Deleted exercise" references in history and breaks backup;
forbidding deletion entirely is safe but frustrating.

Archive state is per-user data, stored apart from the seed records themselves — the seed ships
read-only with the app, so a user's archive list layers on top of it rather than modifying it.

Archived exercises live behind an "Archived" filter in the exercise database (opened from
Profile), and each row there has "Restore". Archiving is an action in an exercise's details
there and, for a custom exercise, also in its edit form. The picker's search offers restore as
§7 says.

## 10. Seed lifecycle across versions

The seed catalog evolves release to release under these rules:

- **Seed ids are append-only** — a shipped seed record is never removed.
- **Rename or metadata change** (muscles, equipment, `family`) applies silently; history follows
  the `id`.
- **`loggingType` is never changed** on a shipped record, for the same reason it locks on custom
  exercises (§8). If it was wrong, the record is deprecated and a new record ships with a new id.
- **A user-archived exercise that gets updated stays archived.**
- **Removing a seed exercise** sets `deprecated: true` (§4) instead of deleting the row — hidden
  from picker and search for everyone, history stays intact. This is the same mechanism as user
  archiving (§9), triggered by us instead of the user. Physical removal was rejected (it orphans
  logged sets); converting the record to a user exercise was also rejected (it flips `source` and
  needs a complex migration).
- **`replacedBy`** (§4) points at the replacement record when one exists. The app offers a manual
  merge into it (§11) — it never performs one silently; without `replacedBy` the user would see
  an exercise vanish from the picker with no hint what to use instead. wger's deletion log has a
  `replaced_by` field with the same intent, but applies it as an automatic repoint — we
  deliberately don't (§11).
- **Accidentally shipped duplicates** are resolved by deprecating one with `replacedBy` pointing
  at the other.

## 11. Collision and merging

Two situations can leave two catalog records that should really be one:

- a user-created exercise later ships in a seed update (a collision) — the two are never merged
  automatically; both are kept and a manual merge is offered instead.
- a seed record is deprecated with a `replacedBy` (§10) — the app offers a manual merge into the
  replacement.

A silent automatic merge would rewrite already-logged workout history under the hood, in either
case. Manual merge is only offered between exercises that share the same `loggingType` (§5) — a
`duration` set can't become a `weight_reps` set. StrengthLog applies the same constraint,
requiring matching variables before moving data between exercises.

After a manual merge, the source record has no logged sets left: a custom source is really
deleted (§9's no-history rule); a seed source stays as a `deprecated` record, since seed ids are
never removed (§10).

## 12. Backup requirements

The catalog's own requirements on the backup format — the format itself stays open (tracked in
docs/OPEN_QUESTIONS.md):

- **Included** — all custom exercises, including archived ones (logged sets still reference
  them); the list of seed exercises the user has archived (otherwise they'd reappear after a
  restore); the seed catalog's version number (§4).
- **Not included** — seed exercise records themselves; they ship with the app, and the backup
  only references their ids.
- **Old backup → newer app** — always works, guaranteed by append-only seed ids (§10).
- **Newer backup → older app** — refused, with "Update the app to restore this backup": a
  half-restore is worse than a refusal.

Restore-over vs. restore-instead, and duplicate handling when merging two data sets, are part of
the open backup question (docs/OPEN_QUESTIONS.md), not decided here.

## 13. Media

v1 ships no per-exercise photos, GIFs, or video. Instead, a single reusable vector muscle-map
SVG highlights the worked muscle groups (`primaryMuscles` / `secondaryMuscles`, §4), shared
across every exercise instead of exercise-specific art. One illustration for the whole app
stays consistent with the design system — mixed-source exercise photos would break that
consistency — carries no licensing exposure, and keeps the bundle small.

The muscle-map SVG component doesn't exist in the design system yet (tracked in
docs/OPEN_QUESTIONS.md).

## 14. Localization

v1 ships English and Ukrainian (TODAY.md §7). Seed exercise names are authored in English and
translated into Ukrainian in-house — an LLM pass plus native-speaker review — rather than
reusing wger's community translations, which are uneven and fall back to English for many
languages.

## Deferred to v2

- `assisted_reps` logging type (assisted pull-up machine) — progress is inverted (less
  assistance is better), so personal records and charts would need separate logic; not worth it
  for one or two exercises.
- `distance_duration` logging type (treadmill, rower) — brings new units (km/mi) and pace; most
  users don't log warm-up cardio in a strength tracker.
- User name overrides on top of a seed exercise (§8).
- Per-exercise media (photos, GIF, video).
- Per-exercise instruction/how-to text — free-exercise-db carries it, but translating
  instructions across the target languages is disproportionately expensive for v1.
- Any shared/community exercise catalog.
