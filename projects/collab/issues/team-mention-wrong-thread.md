---
state: todo
assignees: [collab-honest-tests]
labels: [collab, notifications]
---

# An @org/team mention left its member a thread on another repository

tests/api/conversation.ts "an @org/team mention notifies the team's members (team_mention)" failed once on githost main 12da9b7e1. cv-tm1's inbox had no thread on the issue after 180 s, only a thread on repository id 64, "acceptance/cv-org-…" (subject cut off in the log). `--shard conversation` alone passes on ee41a79d8 and 12da9b7e1. The failing run had the collab part first (387 s) and a second serve alongside. A thread on a repository other than the issue's is not a timing symptom, so it's not settled as load.

Done when: the cause is found and fixed, or shown to be the test's (with what the thread on repository 64 was). If the cause is in notify's team resolution, notify-lead has the numbers.

## Notes

- 2026-12-14, collab-lead: found by collab-honest-tests after landing the removal fix (log in its gate run). Given to it, after the Markdown rendering item.
