# Exercise Catalog Sourcing

Where the seed catalog's raw exercise data comes from and the licensing decisions behind it.
Data provenance only — the catalog's product-facing model (entity, search, custom exercises)
is docs/spec/EXERCISES.md.

## Seed data: free-exercise-db

The seed catalog's raw material is [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
(~870 exercises, Unlicense / public domain), processed in-house down to the canonical
~200-300 movements, expressed as ~400-500 variant records (docs/spec/EXERCISES.md §2).

Only text fields are taken in v1 — name, muscles, equipment, and the like. The repo's bundled
images are not shipped: an Unlicense on the repo is not by itself a guarantee of rights to
every photo inside it, and image provenance would need separate verification before any future
use.

## Coverage cross-check: wger

[wger](https://github.com/wger-project/wger) is used only as a coverage cross-check against the
processed seed set — confirming the canonical list doesn't miss common movements. No wger data
is ingested: wger's exercise data is licensed CC-BY-SA 3.0, and the share-alike obligation
isn't worth taking on for a bundled catalog.

wger's community-contributed exercise-name translations aren't used either, for a separate
reason — see docs/spec/EXERCISES.md §14.

## Rejected: third-party runtime APIs

Third-party runtime exercise APIs — ExerciseDB, WorkoutX, YMove — are rejected outright:

- An offline-first tracker must not depend on a remote catalog API at runtime.
- The provenance of their GIF assets is unclear.
