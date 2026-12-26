# Today

> Scope: the Today tab — screen states, the pre-workout flow, and the in-progress workout it
> surfaces. Map: docs/INDEX.md.
> Behavior only; for the visual system see docs/DESIGN.md.

## 1. Overview

Today is the app's entry tab — the screen the app opens into. It drives the pre-workout flow:
starting a workout by repeating the last one, picking one from history, or building one from
scratch — and it is also where an in-progress workout is surfaced, resumed, or discarded.

Shared chrome across all states: a `Header` (title "Today", no back button, no actions) and a
floating `TabBar` with three items, each an icon with a caption under it — Today (`dumbbell`
icon, active), History (`list-lines` icon), Profile (`person` icon). Today is the active tab
root; the full three-tab navigation IA belongs to a future foundations zone file, not here.

The screen renders one of three states, chosen by workout history and whether a workout is in
progress: §2.1 (has history), §2.2 (first launch), §2.3 (workout in progress).

## 2. Screen states

```mermaid
flowchart TD
    Open[Today opens] --> History{Any completed workout?}
    History -->|No| B[State B: first launch]
    History -->|Yes| Progress{Workout in progress?}
    Progress -->|No| A[State A: has history]
    Progress -->|Yes| C[State C: workout in progress]
```

### 2.1 State A — Has history

Composed of two zone components: `TodayWorkoutCard`, then `TodayAltActions` below it.

`TodayWorkoutCard` is a `Card` containing:

- a `ListRow` (size `lg`) — `title` is the workout name (e.g. "Push A"), `meta` is the date:
  relative when under 7 days ago (e.g. "5d ago"), otherwise "28 Jul", with the year only when it
  isn't the current one
- a stats line: `{sets} sets · {totalVolume} {unit} · {duration} min` (e.g. "12 sets · 4540 kg ·
  52 min"), tabular numerals, no thousands separator — `{unit}` is the user's chosen weight unit
  (FOUNDATIONS.md)
- the exercise list, comma-separated (e.g. "Bench press, Dumbbell row, Face pull, Tricep
  pushdown")
- a CTA: `Button` variant=primary, `repeat` icon, label "Repeat last", full width → §4 —
  `secondary` while a workout is in progress (§2.3)

`TodayAltActions` renders below the card:

- a `Divider` labeled "or"
- `Button` variant=secondary, `list-lines` icon, label "Choose from history" → §5
- `Button` variant=secondary, `plus` icon, label "Build from scratch" → §6

Both secondary actions are full buttons, not text links.

### 2.2 State B — First launch (no history yet)

Shown before the user has completed any workout: a single `EmptyState`.

- `title` "Get lifting"
- `description` "Build your first workout, then repeat it with one tap"
- `actionLabel` "Build workout", `actionIcon` `plus` → §6
- `art` slot: empty — no illustration until mascot artwork exists, and no placeholder sits in
  its place (tracked in docs/OPEN_QUESTIONS.md)

Rules `EmptyState` carries into this screen, per the design system's `EmptyState` README:

- **Exactly one CTA** — a second option belongs on the screen below the empty state, never
  inside it, so State B shows no secondary actions at all.
- The CTA renders as a centered fixed-width invitation, not a full-width primary bar.

### 2.3 State C — Workout in progress

A live card sits above the normal State A content (§2.1).

The live card is a `Card` containing:

- a `ListRow` (size `lg`) — `title` is the workout name, `action` is a `LiveDot` showing the
  elapsed clock (e.g. "14:03"). Per the design system's `LiveDot` README, its pulsing accent dot
  means exactly one thing across the product: this session is live.
- a meta line: `{completedSets} of {totalSets} sets` (e.g. "3 of 8 sets")
- two equal-width buttons side by side: `Button` variant=primary "Resume", `Button`
  variant=secondary "Discard"

Below the live card, the State A content (§2.1) renders in full — full opacity, fully
tappable — and its card shows the **next**-most-recent completed workout, since the most
recent one is the in-progress one and hasn't been completed (e.g. live "Push A", card shows
"Pull A · 3d ago"). One difference from §2.1: "Repeat last" renders `secondary` there, so
"Resume" is the screen's only primary button.

- **Resume** opens the in-workout screen (IN_WORKOUT.md) at the saved state.
- **Discard** opens the confirm dialog (§3), discard variant.
- Tapping "Repeat last" or "Build from scratch" opens the confirm dialog (§3), blocked variant,
  instead of performing its own action. The tapped destination is remembered: confirming
  discards the active workout and then continues to that destination. "Choose from history"
  opens History (§5) freely, with no guard of its own.
- **One active workout at a time** — a new workout does not start until the in-progress one is
  completed or discarded.
- **No auto-resume** — landing straight back into an old in-progress workout on app open risks
  surfacing one the user has forgotten about, so Resume is always an explicit tap.

## 3. Confirm dialog

Both variants confirm through the design system's `Dialog` (`danger`), modal, before anything is
deleted. Three things raise it: "Discard" on the live card (§2.3); "Repeat last" or "Build from
scratch" on Today (§2.3); "Repeat workout" on a workout's detail in History (§5). It opens over
whichever screen raised it — Today or History.

Copy shape, per the design system's `Dialog` README:

- the title is the question phrased as the outcome
- the description states the consequence in one line — no second person, no trailing period
- the confirm label repeats the verb from the title, never "OK" or "Yes"
- cancel stays "Cancel"

The description is assembled as `{meta} — {consequence}`, where meta describes the
currently-active workout: `{workoutName} · {completedSets} of {totalSets} sets · {elapsed} min`
(e.g. "Push A · 3 of 8 sets · 14 min"). The meta half is identical in both variants; only the
consequence half changes:

| | Discard (live card's Discard) | Blocked ("Repeat last" / "Build from scratch" on Today, "Repeat workout" in History) |
|---|---|---|
| Title | "Discard active workout?" | "Start new workout?" |
| Consequence | "Logged progress will be permanently deleted" | "A new workout will discard the active one — its logged progress will be permanently deleted" |
| Confirm | "Discard workout" | "Start new workout" |
| Cancel | "Cancel" | "Cancel" |

Both variants delete the in-progress workout on confirm; they differ only in where the user
ends up next. Blocked remembers the destination of the CTA that was tapped, rather than just
clearing the blocker:

```mermaid
flowchart TD
    A[Discard tapped on live card] --> B[Dialog: discard variant]
    C["Repeat last / Build from scratch on Today, or Repeat workout in History"] --> D[Dialog: blocked variant]
    B -->|Confirm| E[Delete in-progress workout]
    E --> F[Return to State A]
    B -->|Cancel| G[Dialog closes, nothing changes]
    D -->|Confirm| H[Delete in-progress workout]
    H --> I[Continue to the tapped destination]
    D -->|Cancel| J[Dialog closes, nothing changes]
```

## 4. Repeat last — cloning

Tapping "Repeat last" (§2.1) starts a new workout cloned from the last completed one and opens
the in-workout screen (IN_WORKOUT.md) directly — there is no builder step in between.

- The new workout takes its exercise list and order from the source workout.
- No logged values carry over — weight and reps start empty, since the point of repeating a
  workout is to log them again.
- The workout's title isn't asked at this point: the Save workout screen asks for it at the
  end of the session, required and prefilled from the source workout's name.

What a repeated workout carries over beyond exercise order — supersets/rounds, per-exercise
rest, set count, rep/RPE targets — and where the in-workout screen's "previous" values are
read from are both open (tracked in docs/OPEN_QUESTIONS.md).

## 5. Choose from history

"Choose from history" (§2.1) switches to the History tab (HISTORY.md) — there is no dedicated
"choose a workout" screen, and opening History this way carries no guard. From there, tapping a
workout card opens its detail, whose bottom bar carries a `primary` `Button` with the `repeat`
icon, "Repeat workout", which starts the same clone as §4 and opens the in-workout screen —
except while another workout is in progress, when it opens the confirm dialog (§3), blocked
variant, instead.

## 6. Build from scratch

"Build from scratch" (§2.1) and State B's "Build workout" (§2.2) both open the in-workout
screen (IN_WORKOUT.md) with an empty workout, `Header` title "New workout". There, the screen
shows an `EmptyState` — `title` "Add your first exercise", `description` "The workout starts
once it has at least one exercise", `actionLabel` "Add exercise" — with its `LiveDot` in `idle`
state ("Not started"), still rather than pulsing. Details belong to IN_WORKOUT.md.

## 7. Onboarding

First launch:

1. App launches.
2. Today renders State B (§2.2).
3. Tapping "Build workout" opens the in-workout screen empty (§6).

No welcome screens, no feature tour, no language selection — locale is auto-detected, and the
app ships English and Ukrainian — and no units selection during onboarding: the weight unit
defaults from device region and is changeable later in Profile (FOUNDATIONS.md). Onboarding is
functional, not marketing.
