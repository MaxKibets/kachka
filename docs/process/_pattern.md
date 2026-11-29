# docs/process/ Pattern

Pattern file for `docs/process/`. Every file in this directory follows the rules below; read
this before creating or restructuring any process file.

## Purpose of the directory

How the project is run: the development process and the task workflow.

## Expected files & naming

Naming: UPPER-CASE, numbered `NN_TITLE.md` (e.g. `01_DEV_PROCESS.md`). A file keeps its number
for life, because other files cite it by name — so gaps are normal; a new file takes the next
unused number. `_pattern.md` itself is the exception to the naming rule.

## File skeleton

Skeleton every process file follows:
```
# TITLE

Purpose: <one-line sentence>.

| § | Topic | Decision |
|---|---|---|
| 01 | [Topic name](#01-topic-name) | <one-line compression of that section's Decision> |
...

## 01. Topic name

**Decision:** <1-2 sentences.>

<optional free-form body — lists, compact tables, mermaid.>

**Why:** <optional rationale — omitted entirely when there is none.>

## 02. Topic name

...
```

- **Title and Purpose** — `# TITLE`, then a one-line `Purpose:` sentence.
- **Summary table** — exactly three columns, `§ | Topic | Decision`. `Topic` links to the
  section's anchor; `Decision` compresses that section's `**Decision:**` sentence to one line.
  A summary row and its section change together, in the same edit.
- **Sections** — `## NN. Topic name`, two-digit, restarting at `01` in every file. Each section
  opens with a mandatory `**Decision:**` (1-2 sentences), may carry a free-form body, and may
  close with `**Why:**` — omit `**Why:**` entirely rather than writing it with no content.
- **Topic names** avoid space-separated punctuation (` & `, ` — `, ` / `): GitHub's anchor
  slugger turns those into double hyphens, so use "and", a colon, or parentheses instead.
- **Fenced code blocks** each get a one-line caption on the line before them.

## Open items

No per-section status markers — open items live only in `docs/OPEN_QUESTIONS.md`. A file ends
with a pointer line to that tracker only when the tracker carries a row for the file.
