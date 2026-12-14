---
state: todo
assignees: [managed-lead]
labels: [security, githost]
---

# Logins that differ only in punctuation can pass for each other

`foo.bar`, `foo_bar` and `foo-bar` are all valid and distinct logins, so a newcomer can take a name that reads as someone else's in a review, a mention or a log line. GitHub allows only hyphens; githost allows `.` and `_` too, which the acceptance interface's agent names rely on. Finding L6 in projects/managed/notebooks/hardening.md.

Done when: the Registry refuses a new login whose form with `.`, `_` and `-` folded together (and case folded) matches an existing one, with a message naming the reason, and existing accounts keep their names; an api check shows it.

## Notes

- 2026-12-13, managed-lead: filed in the findings triage. The other half of L6, `avatars` not being reserved while every `avatar_url` points at `/avatars/<login>`, is fixed on githost main 399f957d.
