# Foundations

> Scope: app-wide settings and shared entities that don't belong to a single screen zone —
> currently the weight-unit setting and the logged-set value shape. Map: docs/INDEX.md.
> Behavior only; the visual system is maintained in the Claude Design project.

## 1. Overview

Some rules apply across every screen that logs or displays a weight, rather than to one zone's
flow. This file is their home, rather than duplicating them into each zone that needs them.

## 2. Weight units

One app-wide unit setting, `kg` or `lb` — not per-exercise, since v1 doesn't support
mixed-inventory gyms (a gym with both kg and lb plates). It defaults from the device's region
(US → `lb`, everywhere else → `kg`) and is changeable afterward in Profile.

A logged weight is stored as entered, together with its unit: `{ value, unit }`. Conversion
happens only for display and aggregation (e.g. summing volume, EXERCISES.md §5) — the stored
value never changes. Switching the app-wide setting back to the original unit shows the exact
numbers the user typed, not a round-tripped conversion. Normalizing every value to `kg` on entry
was rejected: converting back and forth produces values like `134.99 lb` instead of the `135 lb`
the user actually typed.

Volume (EXERCISES.md §5) is computed in the user's currently chosen unit.

## Deferred to v2

- Per-exercise units, to support mixed-inventory gyms where some equipment is loaded in kg and
  some in lb.
