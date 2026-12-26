# Rebuild the design system and the screen mockups

**Stage:** PR

## Goal
A new Kachka design system (claude.ai "Design System" artifact) built from reusable atoms with a
refreshed look, and the screen mockups recomposed on it (claude.ai "Design" canvas), replacing the
two migrated artifacts marked OLD. `docs/` points at the new pair.

## Out of scope
- React Native implementation of the theme or any component.
- Mascot, logo and muscle-map artwork (open rows in `docs/OPEN_QUESTIONS.md`).
- Behavior changes to `docs/spec/`. A composition change that would need one is raised first.

## Decisions
Owner, 2026-12-26:
- The look is refreshed; current token values are the starting point, not a constraint. 2-3 visual
  directions on one screen come first, the owner picks one, only then is the system built.
- The system holds atomic, widely reusable components. Components specific to one place
  (`SetTable`, `ExerciseCard`, `RestBar`, keypad parts, ...) are not required in it.
- Screens keep their structure as the base; weak spots get concrete proposals per screen, approved
  before drawing.
- What to fix first: bloated documentation, excess and duplicated tokens, components and their
  missing states.
- The old look suits the owner, so the new one stays close to it. Of directions A/B/C only A goes
  on, developed into three variants; the owner picked A2 (set panel) as the base of the system.

## Sources
- Old system: artifact `627f3226-0244-41c1-b8ca-643c9a7c448a` ("Kachka Design System OLD").
- Old screens: artifact `2d95a206-6950-4b3b-9283-138dfb56a1ad` ("Kachka OLD"), 8 screens.
- Direction options: canvas `c1729545-d110-4f11-a4d8-29e35e76e2b9` (A calm: Manrope, tonal layers;
  B scoreboard: Fira Sans Extra Condensed, rules instead of cards; C focus: Geologica, one exercise
  as a solid block). All text and border pairs pass contrast in both themes. Sofia Sans was dropped:
  it renders Bulgarian letterforms for Ukrainian text.
- Variants of A: same canvas, page `a-variants`, each with In Workout (dark, light), Today (dark) and
  atoms. All keep Manrope and the old neutrals. A1 calibrated: closest to the old look, primary
  button `#C94A0E` so white text passes contrast, current set as a tinted row. A2 set panel: dark
  text on `#F26522`, current set as an editable panel with a 58px complete button, finished sets
  muted. A3 one accent: borderless warm tonal layers, orange only for the current set, primary
  buttons, switches, focus and the live dot; no icon tiles, floating Finish bar. 140/140 contrast
  pairs pass.
- **New system: artifact `e2b36e92-5d26-44d9-9f7f-9de75363d33d` ("Kachka")**, namespace `Kachka`.
- **New screens: canvas `72ea017d-7315-42b2-88f9-9f8c5cd904dc` ("Kachka: екрани")**, 70 frames on 7
  pages (Today, Workout, Organize and Save, History, Exercises, Profile, light theme).
- New system type `23336be2-ea67-47fa-abc1-ead8c645a326`, canvas type
  `bcd2878f-a88d-4094-a616-8e39d8a5fd8a`.

## Audit of the old system
- Contrast under 4.5:1: 6 of 18 text/ground pairs in dark (`text-3`, `danger`), 13 of 18 in light
  (`text-2` on `bg`/`surface-2`, `text-3`, `accent`, `warmup`, `danger` on `bg`/`surface-2`). White
  on accent is 3.15:1; `#0E0E0E` on accent is 6.12:1.
- One weight (700) for all text, 10px micro labels, finished sets drawn louder than the current one.
- Tokens declared twice (`tokens.json`, `tokens/*.css`), bundle stored twice, no self-hosted font,
  no pressed states, no reduced-motion rule.
- README is 25 KB and mixes usage rules with provenance; CHANGELOG has 31 sections.
- Screens are clean: no raw colors, no undefined tokens. 7 of 39 components appear only inside other
  components.

## Conflicts to resolve
- `docs/TECH.md` §01 and §14 defer contrast and touch-target rules to v2; a new palette can meet
  contrast at no extra cost, which would move that item into v1.
- `docs/DESIGN.md` naming contract maps every design component 1:1 to an RN component; with an
  atoms-only system it no longer covers screen-specific components. Its project ids and the
  DesignSync section are stale.
- Old README says kg-only; `docs/spec/FOUNDATIONS.md` §2 says kg or lb.
- Old Privacy mockup says no crash reporting; `docs/OPEN_QUESTIONS.md` has a Sentry consent row.

## Reuse
- Nothing to lift: `src/` has no theme, tokens, fonts or icons, only `StyleSheet.create` in
  `placeholder-screen.tsx`. `docs/TECH.md` names no styling library; it does decide
  `react-native-svg`, Manrope via `expo-font`, and native sheets (`formSheet`) for menus,
  confirmations and the exercise picker, with the number pad as an own component.
- `docs/spec/` covers only Foundations, Today and Exercises. For In Workout, History, Profile, Save
  Workout and Organize the old mockups are the behavior source; `draft_docs/` is unconfirmed.
- Icon path data comes from the old system's `Icon` component.

## Inventory (approved by the owner, 2026-12-26)
Rule: a component enters the system only when at least two screens, or two different places, use it.
- Atoms (12): Icon, Button (absorbs CTAButton with a `hold` mode and TextButton), IconButton, Chip,
  Badge (was Tag), Field (Input, NoteField, search), ValueTile (StatBlock, set-panel cells, keypad
  readout; `empty` state), Check (CheckCircle; sets and list selection), Switch, Divider
  (RowDivider, SectionDivider, RestDivider), Progress, LiveDot (LiveIndicator).
- Containers (8): Card, ListRow (ItemHeader, TextList, IconChip), Header, BottomBar, TabBar, Sheet
  (ActionSheet, KeypadSheet), Dialog, EmptyState.
- Out, composed on their screen: SetTable, ExerciseCard, RestBar, keypad parts, DataTable, DropSlot,
  MediaSlot, ExerciseGlyph, MascotSlot, LoadingDots.
- Tokens (40): 15 color, 8 type styles, 7 spacing, 4 radius, 1 shadow, 5 size.
- A2 set panel fixes against the old behavior: empty kg/reps at start (`docs/spec/TODAY.md` §4),
  the "Set N" label opens the set menu, Finish keeps hold-to-confirm, the RPE cell can be hidden.
- Column order kg, reps, RPE as drawn in A2; the old order was RPE, kg, reps.
- Changed while building: light `control` is `#E9E5DD` (it was almost equal to `bg`, so controls on the
  screen ground vanished); focus ring, progress and live dot use `accent-text`, since `accent` is
  under 3:1 on light grounds; Cancel in a dialog is neutral, not orange; Button got a `sm` size for
  `quiet` ("Clear", "Set 2").
- Finish really holds for 600 ms; the old mockup only showed the hint and fired on a tap. 600 ms comes
  from `draft_docs/spec/finish.md`, unconfirmed.
- Icons: 23 of the old 24 (`flag` was unused). Paths live only in `ICONS` in the bundle, no SVG
  assets. Manrope is the hosted Google face in the system; the app needs its font files.
- Checked in a real render: 0 contrast, touch-size, overflow or console problems in both themes at
  960 and 390 px; 22/22 behavior checks (hold, keyboard, focus, labels).

## Screen changes (approved by the owner, 2026-12-26)
Read from the old mockups' code and a render of every screen, sheet and dialog in Ukrainian. `[S]`
changes a confirmed spec line or settles an open question; it goes into `docs/` at Docs
sync. Screens with no spec yet (In Workout, Organize, Save, History, Profile) take the approved
behavior from here until their spec file exists.

All screens
1. Menus and option lists are stacks of identical centered buttons -> `ListRow`s; the current option
   has a `Check`, delete is last and in `danger`.
2. Today shows "5d ago", History "11.08.26" -> relative up to 7 days, then "28 Jul"; the year only
   when it is not the current one.
3. Ukrainian screens keep English parts (SET, PREVIOUS, KG, REPS, RESTING, Skip rest), mix informal
   and formal address, use two words for Cancel, call volume "Вага", hard-code kg -> informal
   address, "Скасувати" everywhere, "Обʼєм", unit from settings, decimal mark by language.
4. `[S]` Tab bar is icon-only and History uses a hamburger glyph -> captions under the icons
   (`docs/spec/TODAY.md` §1; `TabBar` gets a visible label).

Today
5. `[S]` Two orange buttons with a live workout -> "Repeat last" is secondary while one is in
   progress (§2.1, §2.3).
6. `[S]` "Choose from history" asks to delete the live workout before History is even seen -> it opens
   History freely; the dialog appears on "Repeat workout" there. That button has no guard today when
   History is reached by the tab (§2.3, §5).
7. `[S]` Live card: "3 of 8" has no noun and "started 14 min ago" repeats the clock -> "3 of 8 sets".
8. `[S]` First launch promises "a suggested pick" that does not exist -> copy names only building from
   scratch (§2.2).

In Workout
9. Finished sets are the loudest, the current one is a thin ring -> A2 set panel (already chosen).
10. Every exercise is expanded; the first card fills half the view and the current set is off screen
    -> only the current exercise is expanded, the rest are one line with "4 of 4"; tap opens.
11. Weight, reps and RPE are three sheets, each with its own Save: 5 taps besides digits for a set,
    7 with RPE -> one pad with the values on top, "Next" moves on, the last button logs the set: 3
    taps, 4 with RPE.
12. RPE is prefilled with 8 on sets not done yet, so it is logged unasked -> starts empty.
13. "Previous 20 × 12" is only text -> a tap fills both values; the set still starts empty (§4 holds)
    and needs the check.
14. Superset = two full tables, so every round jumps between them; rest is set on each exercise ->
    grouped by round, the current round lists its exercises one under the other, one rest per round,
    a menu on the superset.
15. Rest bar hides the totals and the list, its only orange button is Skip -> clock, next set named,
    -15 / Skip / +15 all secondary; the list gets matching bottom padding.
16. Finish is orange all session and fires on a tap -> secondary with a 600 ms hold; primary once
    every set is done.
17. Static title, the header menu does nothing -> title is the workout name; menu has "Reorder
    exercises" and "Discard workout".
18. Only weight × reps is drawn -> also `bodyweight_reps` (reps, optional added weight) and `duration`
    (EXERCISES.md §5).
19. The set menu hides behind the set number; two buttons switch one property -> the "Set 2" label is
    a button, warm-up is one `Switch`; an empty set is deleted without a dialog.
20. An empty workout shows a bar of zeros and a dead Finish -> no bar until the first exercise.

Organize
21. No drag handle, only a hint -> a handle on every row, hint removed; the menu item and the title
    share one name, "Впорядкувати вправи".
22. A superset is made by adding an empty card at the end and dropping exercises into its middle half;
    one with 0-1 members vanishes silently on Done -> "Create superset" turns on selection, two or
    more picked rows are joined with one button. Dragging in and out stays.
23. Ungroup is a cross that reads as delete -> quiet button "Ungroup".
24. Back silently drops the changes -> they apply at once, "Done" only closes.

Save Workout
25. The result sits under the form -> totals first, then name and note; a line says how many sets were
    not done and will not be saved.
26. "Не зберігати" / "Відмінити збереження?" / "Скасувати" are three near-synonyms and delete is as
    large as Save -> the bar holds only Save; "Discard workout" is at the end of the page with the
    same dialog wording as on Today.
27. Helper text is always under both fields -> only errors; the note label says "optional".

History
28. A card gives counts but not what was trained, so it is hard to choose from -> the same composition
    as the Today card, with exercise names.
29. Every card has a menu that repeats the tap, plus a "Tap to open" subtitle -> both removed; delete
    moves to the detail's menu.
30. A note is a form-like box with an orange button -> up to two lines of plain text.
31. Detail lacks the workout note and totals, shows "0 kg" for pull-ups -> totals and note on top,
    "bodyweight", RPE column only when RPE was logged.

Exercises (picker and database)
32. One list drawn two ways -> one composition: the picker is a sheet with checks (TECH.md §06), the
    database opens details on tap (now the tap does nothing).
33. A 94px row with the same dumbbell in a dashed frame -> 63px `ListRow` without it, about 10 rows
    instead of 7; muscles in `text-2`, orange only for selection.
34. Selection is shown four times (tray, counter, row, button) -> removable chips, check, count in the
    button. Order is the order of picking; reordering lives in Organize.
35. "Create" is there twice with no results and only in the bar otherwise -> "+" in the header and a
    "Create "{query}"" row always last, primary when nothing is found (EXERCISES.md §7).
36. Filter by muscle only -> also by equipment (400-500 records are planned).
37. Half of the detail screen is media and how-to text that v1 does not ship (EXERCISES.md §13) -> a
    sheet: muscle map slot, muscles, equipment, type, and the actions from the row menu.
38. `[S]` No archive (EXERCISES.md §9) -> an "Archived" filter chip in the database with "Restore" on
    the rows; settles the open question.

Create / edit exercise
39. 44 muscle chips in three blocks -> two rows, primary and secondary, each opening a list; no
    separate group (the entity has none).
40. Two types and a how-to editor -> three types, how-to removed, type locks after the first logged
    set; equipment and aliases are optional rows.
41. Save is dead with no reason -> active, errors on the fields; a taken name offers "Open existing"
    or "Restore" (EXERCISES.md §8).
42. Red trash in the header -> at the end of the form, "Delete" or "Archive" depending on logged sets.

Profile
43. No weight unit -> row "Weight units: kg / lb" (FOUNDATIONS.md §2).
44. Default rest opens a full number pad -> value with -15 / +15 and 60, 90, 120, 180; the same sheet
    for an exercise's rest.
45. `[S]` Privacy says no crash reports, TECH.md §09 has opt-in Sentry -> a "Crash reports" switch, off
    by default, saying what is sent; no prompt elsewhere; privacy text corrected.

Drawing notes: `TECH.md` §06 calls confirmations native sheets, `TODAY.md` §3 and the new system use a
modal `Dialog`; the screens follow the latter and the TECH line is a Docs sync item. What a repeated
workout carries over stays open; the mockups keep the old assumption (same set count, "previous" per
set).

Drawn, 2026-12-26:
- Every screen mounts the components of the new system; the screens add only layout. For that the
  system got visible `TabBar` captions (item 4) and support for a Design canvas.
- The button that starts a superset reads "Новий суперсет": "Створити суперсет" wraps at half width.
- Ukrainian only. Not drawn: the English version, the "Restore" offer inside the form when the taken
  name is archived (item 41; the picker has it), the optional `family` field (EXERCISES.md §8).
- Placeholders: muscle map picture, contact address on Privacy. "412 вправ" is a sample number.
- Assumption to confirm at review: a bodyweight set adds nothing to the volume (drawn as "0 кг").
- Checked in a local render: 0 contrast, cut text, off-screen, touch-size or console problems on all
  70 frames in both themes. The live canvas was looked at only from afar, on one page.

## Docs sync brief (owner's go-ahead, 2026-12-26)
The owner has seen the screens and asked for this step. Facts to bring into `docs/`; wording is
`docs-manager`'s.

`DESIGN.md` (rewrite; the claude.ai/design projects, their ids and DesignSync are gone):
- Design system: claude.ai artifact "Kachka", `https://claude.ai/artifact/UzeoE1ecg8LPAYCRwsGR1e`, slug
  `e2b36e92-5d26-44d9-9f7f-9de75363d33d`. Screens: Design canvas "Kachka: екрани",
  `https://claude.ai/artifact/FC2S7aGvXiBcmQWaHiBVJs`, slug `72ea017d-7315-42b2-88f9-9f8c5cd904dc`, one page
  per zone plus a light-theme page, Ukrainian copy only. Both are private to the owner's account. The
  artifacts titled "... OLD" are the previous generation and are not a source.
- Read through the claude-artifacts tools (`list_files`, `read_file` by slug); both keep their content
  as files under `project/`. The canvas holds an installed copy of the system in `project/ds/kachka/`,
  which is not the place to edit it.
- In the system: `project/README.md` (usage rules), `project/tokens.json`,
  `project/components/index.d.ts` (props), `project/components/<Name>/README.md` (rules per
  component), `project/components/bundle.js` and `bundle.css` (web preview).
- Authority: behavior in `docs/spec/` wins, visuals in the system win. A zone with no spec file yet
  takes its structure and states from the canvas until that file is written, then the file wins.
- Naming contract: the system holds only components used in two or more places. Those are implemented
  1:1 under the same name. A part that lives on one screen (set table, exercise card, rest bar, number
  pad, `TodayWorkoutCard`) is not in the system: it is composed from system components and its name
  comes from the zone's spec file. No component inventory in the repo.
- Crossing into the repo: `tokens.json` -> RN theme, same names, px = dp; `index.d.ts` plus the
  component README -> props and behavior contract, `onClick` becomes `onPress`; icon paths from `ICONS`
  in `bundle.js` -> one `Icon` on `react-native-svg` (no SVG files any more); Manrope 500, 700, 800 as
  font files. `bundle.js`/`bundle.css` themselves are never copied.
- Drift rules stay, with one more: a component is added to the system when a second place needs it.

`INDEX.md`: the `DESIGN.md` entry covers the design system and the screen mockups.

`TECH.md`:
- §06: confirmations are the modal `Dialog` (`TODAY.md` §3), not native sheets; menus and the exercise
  picker stay native sheets, the numpad stays an own component.
- §08: Manrope in weights 500, 700, 800.
- §09: consent is a "Crash reports" switch in Profile, off by default, whose text says what is sent
  (technical crash data, no workouts or notes); no prompt anywhere else.
- §01, §14 and the summary table: the system's colors and control sizes already meet 4.5:1 contrast and
  44 px targets in both themes. v1 adds no check of that in the app, and font scaling stays deferred.
  State this as a fact about the design, not as a new v1 requirement.
- §07 stays as it is: the decimal separator follows the device region.

`spec/TODAY.md`:
- §1: `TabBar` items have captions under the icons (Today, History, Profile).
- §2.1: date is relative when under 7 days ("5d ago"), then "28 Jul", with the year only when it is not
  the current one.
- §2.2: description "Build your first workout, then repeat it with one tap"; no illustration until
  artwork exists, and no placeholder in its place (open question stays).
- §2.3: meta line is `{completedSets} of {totalSets} sets`, without "started"; the State A card's "Repeat
  last" is secondary here, so "Resume" is the only primary button; "Choose from history" opens History
  freely. "Repeat last" and "Build from scratch" still open the blocked dialog.
- §3: blocked variant is raised by "Repeat last", "Build from scratch" and "Repeat workout" in History's
  detail (over that screen); table header and diagram follow. Drop "no entry animation" and
  `actionLayout`: motion and layout are the system's.
- §5: "Repeat workout" goes through the blocked dialog while a workout is in progress.
- §6: `Header` title "New workout"; `EmptyState` title "Add your first exercise", description "The workout
  starts once it has at least one exercise".
- Component names: `ScreenHeader` -> `Header`, `ItemHeader` -> `ListRow` (size lg), `SectionDivider` ->
  `Divider`, `LiveIndicator` -> `LiveDot`, `ConfirmDialog` -> `Dialog` (`danger`), `Button` accent ->
  `primary`, `MascotSlot` -> the `art` slot of `EmptyState`. References to `*.prompt.md` files go.

`spec/EXERCISES.md` §9: archived exercises live behind an "Archived" filter in the exercise database
(opened from Profile), each row has "Restore"; archiving is an action in the exercise's details there,
and for a custom exercise also in its edit form.

`spec/_pattern.md`, `FOUNDATIONS.md`, `EXERCISES.md`, `TODAY.md`: the fixed disclaimer line names "the Claude
Design project", which no longer exists; point it at `docs/DESIGN.md` and keep it verbatim in all four.

`OPEN_QUESTIONS.md`: remove the archived-list row and the Sentry-consent row, both settled. Everything
else stays open, the repeated-workout rows included.

Status, 2026-12-26: done, not committed. The auto-mode check first denied seven of the edits (`TODAY.md`
§1, §2.1, §2.3, §3 and `EXERCISES.md` §9); the owner allowed them in chat and `docs-manager` made them.

Not in this sync: spec files for In Workout, Organize, Save Workout, History, Profile. Their approved
behavior (list above) goes into the PR description.

## Plan
- [x] Three visual directions on the In Workout screen, owner picks one (A)
- [x] Three variants of A on In Workout and Today, owner picks one (A2)
- [x] Atom inventory and token list approved by the owner
- [x] Design System artifact: tokens, 20 components with states, README, cover
- [x] Per-screen list of weak spots and proposed changes approved by the owner
- [x] Design canvas with the recomposed screens
- [x] Docs sync: `docs/DESIGN.md`, `docs/INDEX.md`, `docs/TECH.md` and the settled `[S]` lines in
  `docs/spec/` and `docs/OPEN_QUESTIONS.md` via `docs-manager`
