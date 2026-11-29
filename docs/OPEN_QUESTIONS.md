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
| App-wide data model / entity schema, not yet formalized — blocks the exact backup JSON structure | Open, blocking backup implementation | TECH.md |
| Where the archived-exercises list lives and how restore is reached (likely Profile/settings) | Open, non-blocking | EXERCISES.md |
| Code conventions: path-scoped agent rule files under `.claude/rules/`, their file format, and the check that enforces them — the stack is chosen, wiring lands with the scaffold task | Open, blocking the first Implement task | 02_TASK_WORKFLOW.md, TECH.md |
| Verification gates: which lint, typecheck, duplication and test commands run at Implement and at Test & verify, and which of them CI runs on a PR — the tools are chosen, wiring lands with the scaffold task | Open, blocking the first Implement task | 02_TASK_WORKFLOW.md, 01_DEV_PROCESS.md, TECH.md |
| Runtime check of a change against its acceptance criteria: how the running app is driven (simulator, emulator, or web build) and whether an independent verifier agent does it, with its launch recipe — the tools are chosen, wiring lands with the scaffold task | Open, blocking Test & verify of the first task with a runtime surface | 02_TASK_WORKFLOW.md, TECH.md |
| Where and when the Sentry crash-reporting consent prompt is shown (onboarding, first launch, or settings) | Open, non-blocking | TECH.md |
| Rest-timer signal when the phone is locked between sets — v1 timers are foreground-only, so a locked phone gets no rest-end cue; options are keeping the screen awake during a workout, scheduling a local notification at rest end, or accepting it for v1 | Open, non-blocking | — |
