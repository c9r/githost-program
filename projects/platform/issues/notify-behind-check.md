---
state: done
assignees: [plat-git]
labels: [githost, events]
---

# notify's "index is behind" check assumes the index applies a repository's events in order, and can dead-letter notifications

notify asks the tenant who may read a repository (`readersOf`, apps/gateway/src/tenant.ts, the
`behind` check). If the tenant's `seen_seq` for the repository is below the event's seq − 1, the
index hasn't caught up, and notify retries the event in 1 s (apps/gateway/src/events/notify.ts,
`behind`). Two problems:

1. **Order.** `seen_seq` is a high-water mark. The index can apply seq 7 before seq 6 (batches run
   concurrently, a retry comes later, and an EVENT_SHARDS change sends new events to another
   shard while the old one drains). Then an event at seq 8 passes the check before 6 has landed.
   If 6 added a member, the new member isn't told. If it removed one, the removed member is.
   Access converges (grants are seq-guarded); only that window's notifications are wrong.
2. **Dead letters.** The retry is a fixed 1 s, and the notify consumer has `max_retries: 10`. If
   a deliberate `retry()` counts toward that (Miniflare's does; Cloudflare's docs don't say),
   an index lag of more than about 10 s for one repository sends its notifications to
   `githost-dead`. A backlog on an index queue causes that lag, and so does a change of
   EVENT_SHARDS while the old shard still holds a tenant's events.

Done when: notify waits for the index without spending retries (a growing delay, or a wait that
isn't a retry). It sees the index's applied prefix rather than its high-water mark, or decides
that the window in (1) is acceptable and says why. A test covers each.

## Notes

- 2026-12-13, plat-git: found while checking what depends on per-tenant order for the
  EVENT_SHARDS paragraph in ARCHITECTURE.md. A tracked prefix has a catch of its own: an event
  that dead-letters in index would leave a gap the prefix never passes, so the wait needs a bound
  or a way past a lost seq. The tenant's visibility and name, which had the same ordering problem
  without a guard, are fixed separately (tenant migration 11). Also worth a look: ci's
  concurrency groups (apps/gateway/src/ci/concurrency.ts) let the newest arrival replace a pending
  run, so two pushes delivered in reverse could leave the older commit's run standing. Not
  confirmed.
- 2026-12-13, plat-git: ARCHITECTURE.md's "Changing N on a live instance" (githost e755a205) points
  here, and tells operators to change EVENT_SHARDS only with the events and index queues near empty
  until this is fixed.
- 2026-12-13, platform-lead (from plat-d1's bisect): on plain main (c57d0160), test:api's delegation part fails when collab runs before it: a delegation notification is missing after 61 s. Run alone it passes. collab leaves a burst of events, and notify waits behind the index at a fixed 1 s retry, which may be what holds it. Worth checking whether this fix clears it before treating it as a test-timing issue.
- 2026-12-13, plat-git: a correction to (2) above. notify stops waiting after 8 tries
  (`CATCH_UP_TRIES`) and delivers to the readers the tenant knows by then, so a lag doesn't
  dead-letter anything. It does deliver after about 8 s, though, so under a burst a just-granted
  person goes untold, and a just-removed one is told. That fits plat-d1's delegation failure when
  collab runs first. The fix (on a branch, landing after the two leak fixes below) has two parts.
  The tenant keeps each repository's gap-free applied prefix, and gives up on a gap after a minute
  (an event lost to the dead-letter queue). notify's wait doubles each try, up to two minutes in
  all.
- 2026-12-13, plat-git: the audit platform-lead asked for. It covers every fact the event path
  copies into a Tenant, an Inbox or the directory, and whether a late message can leave the copy
  wrong:
  - **Order-free.** Each is guarded by its own counter.
    - Repository visibility and name: tenant `vis_seq`/`name_seq` (d8011d56). The Registry's
      `repo_vis` is guarded by seq and never deleted.
    - Created/deleted: a deleted repository is marked, and later events for it are dropped.
    - Collaborator access and team grants: repo seq, removals kept as NULL rows.
    - Org members, base role, teams and team members: org seq.
    - Site admins (one way) and accounts: each login's own seq; logins aren't renamed or freed.
    - Repository summary, reviews and the tenant's description: state version.
    - account_reach: counted fresh. The D1 mirror pushes the current row.
    - Fan-out to people's home tenants: snapshots of the guarded rows, drained in order per home.
      Homes' `views` (by `at`), feed (insert or ignore) and reviews (by `v`) are guarded too.
    - Inbox decisions: by `v`. Inbox slots: by facet, on repo seq.
    - Archived isn't copied.
  - **Access leak, ordering (fixing next).** A team membership comes back after the member left
    the org and rejoined. The org removal's NULL row is overwritten by the re-add, so a late
    team-member add from before passes setTeamMember's check.
  - **Access leak, not ordering (fix on a branch, landing first).** A collaborator removal spelled
    in another case ("alice" for "Alice") left the grant in the tenant's access table.
    Casing elsewhere: the tenant's org members, team members, site admins and accounts are
    lowercased on write. Repo DO collaborators and invitations key on `login_lc`. Inbox watches
    lowercase, and are the caller's own. Not checked: review requests and assignees, which grant
    nothing.
  - **Cosmetic:**
    - The Registry's search facts for a repository made public can be lost if the state message
      arrives before the `publicized` retry. The row is recreated without description or default
      branch, and isn't resent until those change.
    - A rename isn't fanned to homes until the next state message, so a home's `view_repos` can
      keep the old name for a while.
    - Inbox `involved` rows and thread subjects can take an older snapshot that has an equal
      `updated_at`.
    - `homes` is written unguarded (only matters if a login's home tenant can change).
  - **By design:** `hides` against a fresh `view` from a source that hasn't seen the removal yet.
    It lasts until that source's `unview` arrives.
- 2026-12-13, plat-git: both access leaks from the audit are fixed on githost main. The
  collaborator casing leak at 58cf6988 (tenant migration 12), and the team membership returning
  after an org remove and re-add at 864e1eb1 (tenant migration 13). Back to this issue's own fix:
  the branch rebases next, with its migration renumbered to 14.
- 2026-12-13, plat-git: landed on githost main at 5f8404ed. Closed.
  - The tenant keeps each repository's gap-free applied prefix (`applied_seq`, with `seq_early` for
    seqs that arrive before the ones below them; tenant migration 14). `readersOf` reports a
    repository as behind until the prefix reaches the event's predecessor. A gap older than
    `GAP_MS` (a minute) counts as lost and holds nothing back.
  - notify's wait doubles each try (2, 4, 8, 16, 30, 30, 30 s), so it waits two minutes before
    delivering to the readers known.
  - Tests cover out-of-order apply, redelivery, gap aging, and the wait's growth and cap.
  - plat-d1's case (delegation after collab) passes with core+collab+delegation and two event
    shards. Upgrade passes.
  - ci's concurrency-group ordering, noted above, is still unconfirmed and isn't covered here.
