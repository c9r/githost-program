# Org views: pull what membership reaches, push only direct grants

plat-git, 2026-12-14. A design for platform-lead's review, before building. It answers the cap plat-pack judged in `issues/scale-caps.md` ("Hot keys judged") and architect found independently (`projects/architecture/JUDGMENT.md` on project/architecture, item 1 and "The owner's reference systems"). Facts about today's code are from githost main at 1dc5b3ef, read with file:line (kept in plat-git's transcript); `T:` is `apps/gateway/src/tenant.ts`.

## What binds today

A tenant (a person's or an org's) feeds every reader whose home is another tenant. `check` (T:792-863) gives each such (repository, login) a `readers` row, and every person's home is their own tenant, so every org member is one. Then:

- **Rows:** `readers` is members × repositories. At each home, `views`, `view_repos` and copies of every feed and review row of every repository the member reads.
- **Writes per event:** `fan` (T:769) writes one outbox row per distinct reading home, then delivery deletes it and the home inserts its copy, and the copy is pruned later: about 4 rows written per member per event, plus one `receive` call per home. The outbox drains 8 homes per alarm run.
- **Rechecks:** a base-role change queues a `repo` job per repository, each over all members: repositories × members `check`s (T:2651-2668, T:1182-1217). A team grant rechecks every member on that repository.

For an org of 1,000 members and 500 repositories with one event a second, at today's Durable Object prices ($1.00 per million rows written past 50 million a month, $0.15 per million requests):

| | Today (push to members) | Pulled |
|---|---|---|
| Rows written per event | ~4,000 (outbox in and out, the home's copy, its pruning) | ~2 (the feed row, its pruning) |
| Rows written per month | ~10.4 billion: **~$10,000** | ~5 million: within the included 50 million |
| `receive` calls per month | up to 2.6 billion: ~$390 | 0 for members |
| `readers` rows | 500,000 | 0 for members |
| Feed copies held (90 days) | ~7.8 billion rows across homes, ~1.5 TB: ~$300 a month | one copy, in the org |

That's one modest org. The cost and the alarm's 8 homes a run both grow as members × events. It binds at hundreds of members.

## The shape

**What membership reaches is read from the org's tenant at read time. Only direct grants are pushed.**

1. **Pushed: direct grants to non-members.** `check` keeps a `readers` row only when the login reads the repository, its home is another tenant, and it is **not a member of this tenant's org**: an outside collaborator, a person's collaborator on a personal repository, a site admin's reach into a personal tenant. These rows are bounded by grants actually made, and today's outbox → `receive` path serves them unchanged.
2. **Pulled: everything membership reaches.** For an org member, the org's tenant answers their reads directly, ranking each row for that login with the tenant's rule (RANK_SQL today: owner, base role, team grants, direct `access`, site admins). A member's direct grants are ranked there too, so a member never needs a pushed row.
3. **A home knows which tenants it reads.** It keeps a `sources(tenant, sig)` table, which is small: the orgs the person belongs to. The org sends a `source` or `unsource` item to the member's home, through the same outbox, when membership, team membership or base role changes. That is bounded by membership changes, never by events. `sig` is the member's role signature (below).

Since team members are always org members, team grants, team membership and base-role changes then need **no recheck and no fan-out at all**. They change only the rule's inputs in the org's tenant, which reads see at once. A membership change moves one login between pulled and pushed. Leaving an org with direct grants makes the person an outside collaborator, as on GitHub, so their pushed rows appear then.

## Reads, bounded

Four read paths compose views today: `repoPage`, `reviewPage`, `events` (with the `wait=` long-poll), and `searchRepos` (T:1589, T:1730, T:1808, T:1913). Each becomes the home's answer merged with at most **B source tenants**, in the Worker:

- The home answers its own and pushed rows, plus `sources`. That's one call, as today.
- Each source gets a `pull(kind, login, cursor, limit)` RPC that ranks the page for that login. The Worker merges the pages: by `(at, tenant, seq)` for events, `updated_at` for reviews, and name for repositories.
- **The cursor is compound:** one position per source, opaque to the client. Today's numeric `/api/events` cursor gets 410 once, which clients already handle: it's the answer for a cursor outside the window (T:1813-1823).
- **B = 4, and every source is read in a sub-invocation, never by the request itself.** The request (the root) reads the home and calls one `sources` sub-invocation over a service binding. That child reads ≤4 sources itself, or, for a person in more orgs, hands ≤4 groups to children of its own.
- **So the merge is a tree from its first level, never a wider fan.** Each invocation has its own budget and merges what it reads. A person in up to 4 orgs costs one child, up to 16 two levels, up to 64 three. Every invocation's count stays fixed, and only the depth grows, as log₄ of memberships.
- **A source scans a bounded number of rows per page** (2,000): a member who sees few of an org's repositories gets a short page and a cursor, never a scan that grows with the org.

## One rule for who reads (architect's point, and a fix in itself)

Read-time ranking makes the tenant's rule decide confidentiality. Today the rule exists three times, with no shared code:
- RANK_SQL (T:304-312);
- `people()` and `roles()` in TypeScript (T:2381-2589);
- `can()` in auth/can.ts, over `Repo.access` and the owner's cached `ownerView`.

They already differ:
- `roles()` filters deleted teams (`teams.deleted = 0`); RANK_SQL doesn't, and agrees only because deleting a team also marks its members not present (`setTeam`). That holds, but a rule that is right by a side effect elsewhere is the kind of agreement read-time filtering can't rest on.
- Site admins are admin everywhere in `can()`, but RANK_SQL sees them only in the acceptance tenant.
- RANK_SQL has no public term. `visible()` and `readersOf` each add one their own way.

The fix:
- **One rule definition:** a table of terms (direct access, owner, bot owner, org base role, team grant × membership, site admin, public), each with its role. RANK_SQL is generated from it, and `roles()` and `can()`'s inherited role evaluate the same table.
- **A cross-test:** randomized tenants (members, teams, grants, deletions, visibility), asserting that the generated SQL's read rank equals `can()`'s read decision for every (repository, login).
- A fourth difference, found while building piece 1: RANK_SQL's team term didn't require org membership, where `can()` reaches teams only through one. It agreed because leaving the org also marks the person out of every team (`setMember`). The term now requires the membership itself.
- The three differences above are fixed by construction. I found none that leaks today: each path compensates in its own place. That is what makes them fragile.

## Read relief, from the start (architect, from VizMode's PublicDomain)

Pulling moves every member's reads to one object, the org's tenant. A Durable Object takes about 1,000 requests a second before it queues and then fails ("overloaded"). The long-poll alone would exceed that: 10,000 open dashboards probing 3 times per 25 s is about 1,200 calls a second. Two caches, both derived, so neither is a migration:

- **Heads.** Each tenant's feed head (`seq`, `at`) goes in the Worker's Cache API for 2 s, keyed by tenant. A probe reads the cached head, and calls the tenant only when the head moved past the cursor. A cache miss refreshes it with one call, so per org that's at most one call per data center every 2 s. For 10,000 dashboards spread over 30 data centers, that's ≤15 calls a second, not 1,200.
- **Pages by role signature.** Most members see exactly the same rows. `sig` is a hash of what the rule reads for that login in that tenant: base role, the sorted team set, owner or admin, and "has direct grants". The home holds it (in `sources`), so the Worker knows it without asking the org.
  - A first page is cached at (tenant, sig, kind, head) for 30 s. Members who share a signature then share one call per data center per head move.
  - A member with direct grants on that org's repositories gets a signature that never caches, and calls the tenant.

**Skip the child when it isn't needed (architect).**
- A person with no org sources, the most common reader, costs the root only: lookup + home = 2.
- With one source, the root reads it itself. The first read is at most 5 (lookup, home, head or page cache, at most 1 call, at most 1 signature write). Each later probe is at most 3 (home, head cache, at most 1 call), so at most 11 with 3 probes.
- The `sources` child serves two or more sources.

**Invocations, which are billed too:** a long-poll is 1 invocation with no org source or one. With 2–4 sources it's 4 (the root and a child per probe). With 5–16 it's 1 + 3 × (1 + up to 4 grandchildren) = up to 16. Most readers are in the first two cases.

**The signature cache must never serve more than the org would (architect's point; confidentiality).** A cached page is served without the org ranking that login, so a stale signature would mean stale access. Four rules close it:
- **Pages are cached only under the signature the org computed.** A miss asks the org, whose `pull` ranks the login live and returns the page with the login's actual `(sig, epoch)`. The child caches the page under that signature, never under the one the home sent. No page is ever filed under a signature that wasn't computed for it.
- **An epoch makes every older signature miss.** The org keeps an `epoch`, bumped by every change to a rule input: a team grant, a base role, team membership, org membership, visibility, a direct grant. It travels in the head-cache entry. A home holds `(sig, epoch)`, and a hit needs the home's epoch to equal the head's. After any change, every member's first read misses and is ranked live. The root then writes the returned `(sig, epoch)` to the home: one call, on that request only. No fan-out: members pay one miss each, only when they next read.
- **Removals reach the person's home in the request.** Removal from the org or from a team, and a member's role lowered, clear that person's `sources` row (`sig` set to none) synchronously, as `hideRemoved` does today: 2 subrequests on those admin routes. Their next read can't hit at all, even within the head entry's 2 s TTL.
- **What remains is in-flight reads.** That's 2 s at most, and only for changes that aren't person-specific, which affect everyone alike (a team's grant on a repository withdrawn). A read in flight during any change has always seen the state before it.

Piece 5 tests it:
- Remove a member from a team that grants a private repository, then read their feed, repository list and review list at once: the repository is gone from all three.
- Promote one member while another member holds the same old signature: the second member's next page doesn't show the first member's new reach.

**The page cache's 30 s is not staleness.** A head move or an epoch bump changes the key, so a stale entry is never served. 30 s is only how long an unused entry lives. Shortening it buys nothing, and lengthening it costs only memory.

**Cache calls count as subrequests** (Workers limits: the Cache API "shares the same quota as subrequests"), so the bounds count them. Revised (2026-12-14) to fit comfortably under the 16 production enforces; the first draft's long-poll was 19, or 28 with 3 probes:
- **A page read:** the root makes 1 tenant lookup + 1 home + 1 `sources` child (+ 1 to write a refreshed signature to the home, after a miss) = **≤4**. The child makes, per source, 1 cache read + at most 1 call: **≤8**. A child that splits instead makes 4 calls.
- **The long-poll:** today's 3 probes per wait (now, then every 8 s), each reading the home and one `sources` child. The root makes 4 for the first read + 2 for each later probe = **8**. (architect proposed starting from heads, at 15 in the root. With sources in a child, the root stays at 8.) Each `sources` probe child makes 4 head-cache reads + at most 4 calls when a head moved: **≤8**. Both are well under 12, at any number of orgs, and no freshness is given up.

## Not in this redesign: Repo-to-Tenant delivery (architect's item 4)

When it's built: key the tenant's apply progress and gap check (`repos.applied_seq`, `seq_early`) by (rid, stream), with stream defaulting to 0. plat-pack's busy-repository split (`notebooks/busy-repo-writes.md`) gives a split repository's conversation and CI shards streams of their own, with the Repo DO as stream 0.

Item 4 is worth doing, but separately and after:
- It changes how events reach the org's tenant (ingest order and gap repair). This redesign changes who reads them (members' homes stop copying).
- Together they'd double what can go wrong in one landing, and neither needs the other.
- Pulling does raise item 4's stakes: members now see exactly what the org's tenant holds, so its gap repair matters more than when each home had its own copy. I'd take item 4 next, on the event path's own branch.

## Rollout

Only derived rows change, so nothing migrates. The org's tenant:
- queues a `source` item to each member's home (members count, once, paged like today's `login` jobs);
- deletes its members' `readers` rows with local SQL and no outbox.

On `source(T)`, the home deletes its pushed views and copies from T in pages. Until then, a member sees both, deduplicated by (tenant, repository). Before the opening there are few real orgs, so the cost is small.

plat-actors' resync fix (`issues/do-tenant-resync-restart.md`) still matters: direct grants keep the pushed path and its resync. I've asked plat-actors to land it first, and to tell me before changing how members get `readers` rows, since that part goes away.

## What it costs to build

Estimated in agent-days, from what similar pieces of the tenant subsystem took; dollars at about $50 per focused agent-day.

| Piece | What | Days | $ |
|---|---|---|---|
| 1. One rule | the term table; RANK_SQL generated; `roles()` and `can()` on it; the randomized cross-test; the three differences made one (read by plat-d1) | 1.5 | 75 |
| 2. Push only direct grants | `check` and jobs without members; `source`/`unsource`/`sig` to homes; rechecks for teams and base role removed; rollout cleanup | 1 | 50 |
| 3. Pull reads | `pull` for repositories, reviews, events, search; the Worker's merge and compound cursors; the tree past B; docs/api and the cursor change | 2 | 100 |
| 4. Relief | head cache for probes; page cache by signature; the `sources` child on every path | 1 | 50 |
| 5. Proof | an org of 1,000 members × 200 repositories (member rows ~0, writes per event O(1)); a person in 6 orgs (the tree); the long-poll and page subrequest counts held to their bounds; ARCHITECTURE.md arithmetic | 1 | 50 |
| | | **6.5** | **~325** |

It's an estimate, ±50%. Pieces 1 and 2 land and are useful alone: piece 1 makes the rule that confidentiality will rest on one rule, and piece 2 removes the members × repositories rows as soon as piece 3's reads exist. So the order is 1, then 3, then 2 (so members never lose a view), then 4 and 5.

## Decided (platform-lead, 2026-12-14)

- B = 4. The long-poll must sit comfortably under 16 (≤12): revised above to ≤8 at the root and ≤8 per child.
- The signature cache can't widen anyone's access: rules and tests above (architect's point 2, platform-lead's priority).
- The page cache's 30 s is stated as an idle lifetime, not staleness (architect's point 3).
- The 410 on old numeric `/api/events` cursors is fine (githost's own API); the CHANGELOG says so.
- Piece 1 first, on its own. architect sees the revised bounds before building.

## Piece 1 (one rule): where it stands (plat-git, 2026-12-14)

Built and checked on githost branch `proposal/plat-git/one-rule`: `auth/reach.ts` holds the rule as one table of facts, each fact paired with its SQL term. `can()` and Tenant's rank both come from it, and `test/reach.test.ts` cross-checks them on 400 random tenants. tsc and lint pass, and 45 of the 46 unit files that touch access pass.

The one failure is a timing bound. `principals-scale` "a member's page…" took 2310 ms, then 2667 ms worst, against a bound of 2000 ms on a loaded machine. Measuring main's sources the same way was cut off when the machine ran out of loopback ports. The rule's team term adds two key lookups per matching grant: `t.deleted = 0` through `teams.tid`, and a live membership through `org_members.login`. Both are primary keys. The writers already keep `team_members.present` consistent (setTeam and setMember), so the two checks guard against rows lingering, not against a leak. If main measures clearly faster, the cheaper equal rule keeps the lookups out of the per-row path, and the random worlds are generated with the writers' invariant. To do before landing: time branch against main on the same machine, then run the gate.

## The carrier (platform-lead's decision, carrier.md), as it applies here (plat-git, 2026-12-14)

The new calls are routes on the Tenant with a typed client, not RPC methods: the source's `pull`, the `sources` child, and the long-poll probe. Each read carries the reader's claims credential, and the source Tenant ranks the page for the principal the claims name. It no longer trusts a login passed as an argument, which suits a pull model: the org Tenant decides from claims it verified itself, with no subrequest. Piece 1 adds no method, only the rule. The existing Tenant reads these pieces touch move to routes as they're reworked. Bounds are unchanged: one route call is one subrequest, as one RPC call was.
