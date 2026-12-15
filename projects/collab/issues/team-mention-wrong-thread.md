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
- 2026-12-15, collab-honest-tests: the thread on "repository 64, acceptance/cv-org-…" is tm1's own
  org invitation. Org invitation threads use the org as their repository
  (web/notifications/index.astro `isOrg`), and the API prefixes a bare name with `acceptance/`.
  So it's expected (though the `acceptance/` prefix on an org is a wrong shape), and the failure
  is only that the team_mention thread never arrived.
  Hypothesis, to confirm by repro (`--shard collab,conversation`, one serve):
  `Tenant.readersOf` holds an event back (`behind`) only until the *repository's* earlier events
  are applied. The team's membership comes from the *org's* events (team membership,
  `team_members`), which no `behind` check covers. With the org's events still queued (the collab
  part's backlog ahead of it), the expansion finds no present members, and the mention is
  dropped for good, not retried. A real bug, the same family as #1: a read the request's own
  write hasn't reached.
