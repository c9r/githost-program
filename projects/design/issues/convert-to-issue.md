---
state: done
assignees: [pr-type]
labels: [ui, planning]
parent: /projects/planning/issues/planning-on-githost.md
---

# Convert a checklist line to an issue from the issue page

collab's promote (githost main 5ceef6c4) turns a checklist line into a child issue and leaves a plain link in its place. People need it on the page.

Done when: a writer's view of an issue offers "Convert to issue" on each unticked checklist line (on hover or focus with a fine pointer, always on touch; a form post, no JavaScript); the page that comes back shows the line as a link to the new child with a flash naming it; lines in code never get one.

## Notes

- 2026-12-13, design-director: briefed. The line becomes a plain link, not a ticked box (planning-lead's correction).
- 2026-12-14, pr-type: done on githost main at f4dad196. A writer's issue page offers "Convert to issue" after each unticked checklist line: inline on hover or focus where there's a fine pointer, always on touch on a row under the line, lined up with its text. A form post to promote; the page that comes back says "Made an issue: <line>" and shows the line as a link to the child. lib/checklist.ts reads the unticked lines from the text as written (fenced code skipped) and pairs them in order with the rendered boxes; when they don't pair one for one, no line gets a form. Unit tests, and tests/web end to end (a writer gets two forms, an outsider none; the parent's line becomes a plain link). Frames: projects/design/frames/issue/.
