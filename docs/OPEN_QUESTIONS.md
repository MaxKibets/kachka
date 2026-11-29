# Open Questions

A live tracker for unresolved decisions across the project. Each row points at the doc that
covers the topic, when such a doc exists. Status values look like "Open, non-blocking" or
"Open, blocking `<what>`".

| Question | Status | Related doc |
| --- | --- | --- |
| Illustration style for History's empty-state icon | Open, non-blocking | — |
| Illustration style for Today's empty-state mascot | Open, non-blocking | TODAY.md |
| What a repeated workout carries over beyond exercise order — supersets/rounds, per-exercise rest, set count, rep/RPE targets | Open, blocking repeat-last implementation | TODAY.md |
| Where a cloned workout's "previous" set values are read from — the cloned session, or the newest session containing each exercise | Open, non-blocking | TODAY.md |
| Muscle-map SVG component not yet built in the design system | Open, blocking exercise catalog v1 media | EXERCISES.md |
| Concrete seed list (~200-300 movements, ~400-500 variant records) not yet enumerated | Open, non-blocking | EXERCISES.md |
| Target language list for exercise-name translation | Open, non-blocking | EXERCISES.md |
| App-wide data model / entity schema, not yet formalized — blocks the exact backup JSON structure | Open, blocking backup implementation | — |
| Where the archived-exercises list lives and how restore is reached (likely Profile/settings) | Open, non-blocking | EXERCISES.md |
