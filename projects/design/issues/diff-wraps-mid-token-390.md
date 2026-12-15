---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# Diffs on a phone break code inside a token

Phones soft-wrap diff lines (a deliberate choice, content.css), but overflow-wrap: anywhere splits ".at(-1)!.t / rim()" mid-name, and an added file keeps an empty old-line gutter of about 65px. GitHub scrolls.

Done when: at 390 a diff line breaks only between tokens, and an added file's empty gutter gives its width to the code.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: on proposal/sweep-collab/2: Hl offers <wbr> after punctuation and Diff uses Hl; an added file hides its old-line column on a phone.
- 2026-12-13, sweep-collab: done on githost main (823e7d87). Hl offers <wbr> after punctuation only in runs of 28+ characters, never inside a string; Diff draws through Hl; an added file hides its old-line column on a phone.
