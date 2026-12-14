---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A repository's empty pull requests say the wrong thing

The empty list says "Push a branch, then open one from it" to a signed-out reader who can't, and to a closed filter where it isn't the point; with no pull requests at all it says "No closed pull requests". The agents' footnote (git push … refs/for, POST /pulls) shows to signed-out readers too. GitHub tells a reader who can't act only what's there.

Done when: the empty states say what's there, and suggest pushing only to someone who can write; the footnote shows only to writers.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: fixed on proposal/sweep-collab/1: none at all is one empty state without tabs; pushing is suggested to writers only; the footnote shows to writers; a filter that's empty says why.
- 2026-12-13, sweep-collab: done on githost main (c9ce8e8c). Frames: projects/design/review/sweep-collab/.
