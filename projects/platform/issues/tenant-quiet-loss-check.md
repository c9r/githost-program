---
state: todo
assignees: []
labels: [githost, auth, tenants]
---

# A tenant can't notice the last event lost when notify never sees it

A tenant resyncs a repository from its Repo DO, or its org from the Account DO, once a gap in that
source's events is older than `GAP_MS` (tenant-team-resync). A gap shows only when a later seq
arrives. Since the marker fix, notify's `readersOf` also notes a seq the index hasn't applied. So
a repository's last event, lost at the index's dead-letter queue, still ages into a resync, as long
as notify saw it.

Three losses are still invisible until the source's next event, which a quiet repository or org
may never send:

- an event lost before both consumers (the router's own dead-letter queue);
- a repository event with nobody to notify (notify doesn't call `readersOf` for it);
- an org event (notify doesn't send org events through `readersOf`).

The lost event may be a collaborator removal, a team grant removal, a member removal or a change to
private. When it is, the person keeps seeing the repository in lists, search, their feed, reviews
and notifications. Git, contents and the API refuse them, because those read the sources.

## What would close it

A periodic check, bounded and paged: the tenant asks each source for its last event seq
(`lastSeq`) a page of sources at a time, and queues `sync` or `members` where the source is ahead
of `applied_seq` or `org_applied` and stays ahead for `GAP_MS`. Each alarm stays within the
tenant's ceiling. A page of repositories needs one call per Repo DO, so either the Registry
answers the last seqs for a tenant's repositories in one call, or the check takes a few Repo DOs
an alarm and goes round slowly.

## Notes

- 2026-12-13, plat-git: filed at platform-lead's request, from plat-d1's read of the
  tenant-team-resync round 2.
