---
state: done
assignees: [plat-git]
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
- 2026-12-13, plat-git: landed on githost main at 586b203b, which closes this.
  - Each tenant sweeps its sources every `CHECK_EVERY_MS` (an hour): the org first, while its events
    are tracked, then repositories by id. A step takes `CHECK_CALLS` (3) sources, steps are 500 ms
    apart, and the cursor is `check_after` in tenant_meta.
  - Each call is a one-row `accessPage` or `memberPage`, which carries the source's last seq. A
    source ahead of what the tenant has applied gets a mark, which ages into a resync.
  - The sweep runs only in an alarm without a resync page, so the alarm stays at 14 subrequests or
    fewer (ceiling 16). The cost is one call per repository an hour.
  - The Registry doesn't hold event seqs, so the check can't ask for a page of repositories in one
    call. It goes round a few Repo DOs at a time instead.
  - Checks: the tenant-path unit files and slots, api core with two shards, tsc, lint, fmt and
    sources.
- 2026-12-14, plat-git: platform-lead pointed out that an hourly sweep doesn't scale: it wakes every
  Repo DO every hour, and a tenant with 100k repositories can't finish a sweep in an hour. Landed
  on githost main at 899fb892:
  - **Primary path:** a `githost-dead` consumer (src/events/dead.ts, 8 a batch, one Tenant call
    each). Each dead repository event, or an org's own event, is marked in its tenant already
    aged, so the next alarm resyncs that source. Cost is proportional to losses.
  - **Backstop:** the sweep, now daily (`CHECK_EVERY_MS`). It catches losses before any consumer.
  - **Org tracking from the first event (plat-d1's window):** org envelopes carry the account's
    `type` (account migration 12 backfills it). A tenant keeps `org_login`. A new org tenant
    starts at seq 0, and tenants from before start at the first event they saw (tenant migration
    18). The members resync rewrites the org's own account row.
  - api collab's subrequest audit fails on main for `DELETE {repo}/pulls/{n}/requested_reviewers`
    (no ceiling). That isn't from this change; it's reported to platform-lead.
