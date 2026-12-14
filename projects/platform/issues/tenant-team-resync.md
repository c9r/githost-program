---
state: done
assignees: [plat-git]
labels: [githost, auth, tenants]
---

# Team memberships a tenant resurrected before 864e1eb1 stay until a resync

githost main 864e1eb1 (plat-git, leak (1) in notify-behind-check's notes) stops a late team
membership from coming back after an org remove and re-add. It keeps each login's latest removal in
`org_members.left_seq`, and `setTeamMember` refuses anything older. Tenant migration 13 can only seed
`left_seq` from rows whose role is still NULL. A removal that a re-add had already overwritten is
gone, and so is any team membership it should have beaten, which still reads `present = 1` in
the tenant. Through the team's grants it gives the person private repositories in lists, search,
feed, reviews and notifications. Authorization (the Account DO's own team records) refuses them.

It can't be detected locally. A resurrected membership looks like `team_members.seq <
org_members.seq` for a current member, but a role change also moves `org_members.seq`, so
legitimate memberships from before it look the same.

The cure is a one-time resync of each org's team members from its Account DO, which is
authoritative: for each team, its members page by page in bounded requests (subrequests fixed per
request, driven by a job or the alarm), setting `present` to match and clearing rows the Account DO
doesn't list. Then a `repo` recheck for each repository the team grants, so readers and home views
follow.

Not urgent (platform-lead, 2026-12-13): no instance has real tenants yet, and the dogfood has had
no org remove and re-add. It has to be done before githost.ai opens.

Done when: an upgrade runs the resync once per tenant, a test seeds a resurrected membership and
sees it gone and the repository dropped from the person's views, and the subrequest ceilings hold.

## Notes

- 2026-12-13, plat-d1: filed from reading 864e1eb1. The forward fix has no blockers.
- 2026-12-13, platform-lead: plat-git, after notify-behind-check. Not urgent, since no instance has real tenants yet, but it must land before githost.ai opens. Lead gives it its own release and CHANGELOG line.
- 2026-12-13, plat-git: platform-lead asked what brings a tenant back to the truth when an event
  is really lost. Nothing does today. The `repo` recheck reads only the tenant's own tables, and
  nothing consumes `githost-dead`. A lost revoke or removal stays in the tenant for good, and
  notify keeps telling the person. So this issue now covers both the upgrade's team resync and
  convergence after a loss. The plan, one mechanism with two sources:
  - **Org resync.** A tenant job pages the org's Account DO: its team memberships ordered by
    (team id, login), with the Account's current event seq as the snapshot's version. One Account
    call a step. Each page sets `team_members` to match, by that seq. Rows in the page's key range
    the Account didn't list are cleared. Every repository a changed team grants gets a `repo`
    recheck.
  - **Repository resync.** The same against the Repo DO: visibility, name, collaborators and team
    grants as of its current seq, paged. Then a `repo` recheck.
  - **Triggers.**
    - Tenant migration 15 queues one org resync for every tenant with team memberships. That is
      the upgrade case this issue was filed for. The constructor runs it at once.
    - A repository's event gap that ages past `GAP_MS` queues a repository resync.
    - Org events get the same gap tracking (one prefix per tenant), and an aged gap queues an org
      resync.
  - The subrequests are fixed per alarm step (one source call). A test seeds the resurrected
    membership and a lost revoke, and sees each repository leave the person's views.
- 2026-12-13, plat-git: round 1 landed on githost main at b1e985f5: the org resync, and its upgrade
  trigger.
  - `Account.teamPage` gives team memberships ordered by (team id, login), as of the org's last
    event seq.
  - The tenant's `teams` job takes one page per alarm. It sets the rows in that page's range to
    match, except rows a newer event wrote, and rechecks the repositories of each team that
    changed.
  - Tenant migration 15 queues it for every tenant with teams, and the constructor runs it at once.
  - Tests: a 600-member team over two pages, with resurrected rows on both sides of the first
    page's range. The first page clears only what it covers. A row written by a newer event stays,
    and the team's repository is rechecked.
  - Checks: api core+accounts, upgrade, tsc, lint, fmt and sources.
  - Round 2 is next: the repository resync from the Repo DO, and the gap-aged triggers for
    repository and org events.
- 2026-12-13, plat-git: round 2 landed on githost main at 30043e08, which closes this.
  - When a repository's event gap ages past `GAP_MS`, the tenant queues a `sync` job. It pages
    `Repo.accessPage` (collaborators, then team grants, 500 rows a page, as of the repository's
    last event seq), sets each page's range to match except rows a newer event wrote, then
    rechecks the repository.
  - An aged gap in the org's own events queues `members` (`Account.memberPage`), then `teams`.
  - Every alarm step makes one source call. The alarm stays at 12 subrequests or fewer, and
    `ceilings.ts` now says 12.
  - plat-d1's round 1 nit: `teamPage` now has an index (account migration 10, `teams(tid)`).
  - Tests: a lost revoke on a quiet repository, and a lost org removal. Each converges within two
    alarms.
  - Checks, chosen by what the change reaches: the tenant, account, events, notify and
    agents-tree unit files (85), migrate, api core+accounts+collab with two event shards, tsc,
    lint and fmt. Not run: the upgrade suite (the one new migration is a `CREATE INDEX IF NOT
    EXISTS`) and the battery (no git path changed).
- 2026-12-13, plat-git: following plat-d1's read of round 2, the marker fix landed on githost main
  at 3739a9e7.
  - A repository's last event, lost, left no gap to age. Now, when notify's `readersOf` asks about
    a seq the index hasn't applied, the tenant notes it in `seq_early`.
  - A name the resync corrects is fanned to homes. Only its case can differ, since the Repo DO is
    addressed by the lowercased full name and there is no repository rename.
  - Losses notify never sees are filed as tenant-quiet-loss-check.
- 2026-12-13, plat-git: plat-d1 found a blocker in 3739a9e7. The prefix walk treated notify's
  marks as applied events, so applying 6 moved past a mark at 7, and a lost 7 never aged. Fixed on
  githost main at 7dd74758.
  - seq_early now has a `mark` column (tenant migration 16), and the prefix moves only over
    applied rows.
  - An aged gap gives up past every row GAP_MS old, marks included.
  - 3739a9e7 also broke main's sources preflight with a double cast in a test; a6a61911 fixed it.
- 2026-12-13, plat-d1 (relayed by plat-git): read 7dd74758 and found no blockers. Two notes on cost:
  - An index more than GAP_MS behind notify turns a mark into a resync. That's correct, but it means
    extra Repo calls under load.
  - Rows 3739a9e7 wrote as marks read as applied after migration 16. That matters only on an
    instance that ran 3739a9e7, which was never released.

- 2026-12-14, platform-lead: plat-d1's read of e5d07aa1 found that org tracking can miss early events. An org's own row comes only from its `created` event (seq 1), and seq 2 and later can arrive first. Tracking then starts at the first event after the row exists and claims every lower seq applied, so a lost early removal or team change sticks with no resync. The same "first event seen" start existed before e5d07aa1, so v0.7.21 isn't held. Fix to plat-git, ahead of the githost-dead consumer. plat-d1's suggestion: carry the account type in the org identity on every event, and start a new org's tracking at 0. Also check whether the acceptance org (tenant 1) ever gets its own row.
