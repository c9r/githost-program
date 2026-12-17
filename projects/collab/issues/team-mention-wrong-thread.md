---
state: done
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
- 2026-12-15, collab-honest-tests: the gap is confirmed in code and by a unit test, but the failed run wasn't
  reproduced end to end (it needs the org's events delayed behind the repository's). Fix on its way to main. `readersOf` held
  an event back (`behind`) only until the repository's earlier events were applied. A team mention's
  members (`team_members`), whether its actor can see the team (`memberRole`) and whether a member
  reads (`org_members`) all come from the org's own events, which nothing waited for. With those
  queued behind a backlog, the expansion found no members and the mention was dropped for good.
  Fix (src/tenant.ts `orgBehind`): when a batch has a team mention, the org's tenant asks the
  org's Account for its newest event seq (one call, only then; Tenant ceiling 16). If it hasn't
  applied that far, the item is `behind` and notify retries it, as for a repository. The seq is
  marked in seq_early rid 0, so a lost org event ages into the members resync, and a gap older
  than GAP_MS no longer holds anything. Considered instead: having each org change apply its own
  events to the tenant in its request (as #1 did for removals). That costs every org write a Tenant
  call plus a directory lookup, since the index doesn't feed a member's home tenant when it
  doesn't know that home, so it was rejected. Not handled: an org tenant that has applied none of
  its org's events (org_applied unset) doesn't wait. It can't know its org's login yet, and its
  repositories can't exist before the org's account event.
  Test: apps/gateway/test/tenant-index.test.ts "a team mention waits for the org's own events":
  fails without the fix (behind undefined), passes with it. Not in notify's team resolution
  itself, so nothing for notify-lead.
- 2026-12-15, collab-honest-tests: landed on githost main as 39f004ba9 (src/tenant.ts orgBehind, with
  its test in apps/gateway/test/tenant-index.test.ts). The conversation part passes 7/7, both team-mention checks included.
