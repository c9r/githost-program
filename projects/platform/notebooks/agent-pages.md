# The agent pages' reads: viewer-people, agent-repos, agent-feed

plat-git, 2026-12-15. The three gaps web-account's agent pages raised, as designed and approved by
platform-lead (in that order, and with the notes below). None of them adds a fan-out on a read:
each is one read from one Tenant, plus the front's one directory batch to name what it lists.

Two facts carry the designs:
- **An agent is never an org member** (a member must be a User). So outside its home, an agent
  reaches a repository only through a direct grant.
- **An agent acts with at most the lowest role held by itself and each account in its chain, up to
  its person** (design/tenant.md, "Who reaches a repository"). So wherever an agent acted, its person
  could at least read at the time.

## viewer-people: the people in the viewer's repositories

`GET /reach/grantees?after=&limit=` at the viewer's own Tenant returns everyone holding a direct
grant on any of its repositories (its agents' repositories included), by login, each with how many
of those repositories they hold.
- **Readers:** the person whose Tenant it is, or an org's owners. A member gets 403, and anyone
  outside gets 404, so the Tenant's existence stays private.
- **Order and paging:** the `logins` table repo-people-1 added, keyset on (login, id), one window of
  1,000 logins a page, as the people list does. So a page may be short, even empty, with `next` to
  follow.
- **The count is read, never scanned:** `logins.holds` counts a membership and each grant (reach
  0006's triggers), so `repos` is `holds` less one for a member.
- **0 subrequests.** Org members without a direct grant aren't listed; the org's people page has
  them.

Proposed as `proposal/plat-git/viewer-people-1`, merged.

## agent-repos: an agent's repositories, with its role in each

The read comes from the agent's home, with no source reads:
- **New views items:** `granted` {accountId, repoId, role} and `ungranted` {accountId, repoId}. A
  Tenant sends them beside the existing `source`/`unsource` when it writes or removes a direct grant
  to an account homed elsewhere.
- **At the home:** they're kept in `received_grants`.
- **`GET /views/repos?accountId=&after=&limit=`,** keyset by repoId, lists the union of:
  - (a) the home's own repositories the agent ranks on, with its role by the rule there (its chain
    cap included);
  - (b) `received_grants`, with the role as granted.
- **Readers:** the agent, its person, or an org's owners for an org's agent.

Cost: 0 subrequests for the read, plus the front's one naming batch. On the write side, one outbox
row per grant change, which rides the existing `views/deliver` (≤100 items, 1 subrequest a
message).

**A bug this found: another owner's agent had no home.** A Tenant that holds no account row for
another owner's agent couldn't find the agent's home (`homeOf` returned null), so a grant to someone
else's agent never reached the agent's home at all, not even as a `source`. The agent's merged
reads didn't see that Tenant. The fix:
- `PUT /reach/access` reads the agent's owner from the directory's id blocks the first time, one
  read within the route's existing 1 subrequest.
- Accepting for an agent records the owner the directory already named.
- Both go into reach's `agent_homes` (reach 0008). The people list's `limitedBy` reads it before
  asking the directory.

Proposed as `proposal/plat-git/agent-repos-1`, merged.

**(b)'s role is the grant, not the agent's access** (platform-lead's note 1). The cap from the
person's role at that Tenant isn't known at the home. The answer labels it as the granted role, and
the front links to the repository's people page, whose `limited_by` shows the effective one. A role
the chain cap may have lowered is never presented as the agent's access.

## agent-feed: an agent's activity, wherever it acted

- **Repo's events gain `actorHome`,** the acting agent's home, from the seal's homeId, so there's no
  lookup.
- **Forwarding:** when a Tenant ingests an event by an agent homed elsewhere, it adds an `acted`
  item {accountId, at, seq, repoId, type, payload} to that home's outbox, in ingest's transaction.
- **At the home:** kept in `actor_feed`, pruned to 90 days by `retention/prune` in bounded steps.
  The home's own events by its agents are copied into `actor_feed` at ingest too, rather than
  merged from the home's feed at read time. So the read is one index in (at, tenant, seq) order,
  where the feed's own index is by (actor, seq), and one retention covers both.
- **`GET /views/activity?accountId=&cursor=&limit=`** reads `actor_feed`, newest first, cursor
  (at, tenantId, seq).
- **Readers:** the same as agent-repos.

Two of platform-lead's notes shape the answer:
- **The 90 days are stated, not a silent cut (note 2).** The answer carries `retainedSince`, and
  the page says "activity from the last 90 days" and ends there rather than looking complete.
- **The re-check thins pages (note 3).** The front re-checks a page's repositories with the
  existing `POST /reads/readable` (one bounded read, ≤100 names), so a viewer who has since lost
  access sees nothing from there. A page can then hold fewer than `limit` rows and still have more.
  The cursor advances past the filtered rows, and an empty page with a next cursor renders as
  "more", never as the end.

Cost: one outbox row per agent event outside its home, delivered ≤100 a message, 1 subrequest each.

`actorHome` is required on ingest, and Repo always sends it (null for a person). The actor's
`ownerId` was already on every Repo event, so no seal plumbing was needed.

Proposed as `proposal/plat-git/agent-feed-1`.

## Second round (plat-git, 2026-12-15)

### Agent pages trust the home's record of the chain, not the caller's

agent-readers-1 aligned the readers of /views/repos and /views/activity with auth's requireReader:
the agent, anyone in its chain, and the Tenant's owners (org owners stay in, since they own the
agent's home). It took the chain from the caller, and plat-web caught that this lets any bound
caller name a chain. agent-chain-1 closes the hole:
- **Choice: the home derives the chain from its own record.** A sealed claim covers the reader's
  own chain, but the check needs the target agent's chain, which would mean a new auth-minted
  assertion on every call. The account stream already carries every other agent fact home.
- **auth** records `account/chain` at creation (after the grant) and in /tree/rechain (with a
  queued delivery).
- **The home** keeps it on the directory's account row (`chain`, directory 0006).
- **Neither route takes `chain` any more.** No chain kept, or one that arrived unreadable (past
  MAX_CHAIN), means only the agent and the owners read, and nothing is capped.

### Activity by kind, and the agents page's counts

- **agent-kinds-1:** `kinds` on /views/activity. Each kind reads its own range of
  actor_feed (account, kind, at, tenant, seq) and the newest across them make the page, so a rare
  kind never scans the rest.
- **agent-summary-1:** /feed/agents counts from actor_feed (any Tenant, 90 days) and received_grants,
  rather than the home's feed alone.

### The Users list (viewer-people-2)

- **GET /reach/users** replaces /reach/grantees. Candidates come from `logins`, which reach 0009
  extends with the Tenant's own person and agents (triggers on the directory's accounts). The
  login fill skips those rows, because the directory's lookup by id leaves owned agents out and
  would blank their logins.
- **Each row:** standing (person, agent, owner, member, or none), `all` (the role that standing
  gives everywhere), and up to 5 repositories a direct or team grant raises above it. Each source
  is read LIMIT 6 over its own index; direct grants are ordered by an expression index on the
  role's rank.
- **Non-owners** see only repositories they can see. The viewer's lowestRank goes into the query
  itself, so a hidden repository never fills a slot.
- **Site administrators:** a directory column written last by auth's putSiteAdmin (PUT /site-admin's
  bound 2 → 3, reviewed by plat-retire), and `siteAdminsBetween` for the front's naming batch.
- **Left out, by design-head:** owners of repositories the viewer reads elsewhere.

### Invitations and purges reach the right homes (invite-home-1)

- POST /reach/invitations reads an unknown foreign agent's home first, as a grant does.
- repoGone re-sends each grantee's standing after the repository's rows go, so a purged
  repository's last grant unsources its holder at their home.

### The administrators' agents list, and agents' facts in the directory (plat-git, 2026-12-15)

- **Every agent, a page at a time.** The directory's `agentsPage` lists agents by `owner/name`: the
  owners in login order, each owner's agents by its `(owner_id, name_lc)` index. It's one query
  with no sort (checked with EXPLAIN QUERY PLAN), keyed by the last row's `owner/name` lowered.
  Retired agents are left out, as Settings › Agents leaves them. A site administrator's /agents
  reads it in the same directory batch as the people, so the page is 1 call.
- **When an agent joined and whether it's revoked.** These are directory columns (migration
  0007-agent-facts). putAgent stamps `created_at` at creation, and a rename keeps it. Revocation
  rides the mark auth already sends the owner's Account on every revoke, restore and retire
  (PUT /agents/listed): `markAgent` writes the whole mark, ordered by the mark's time through
  `mark_at`, so a late older mark is a no-op and a retry writes the same. Still 1 subrequest. A
  revoked agent isn't assignable.
- **What went wrong on the way.** Marking a retired agent as `revoked` was wrong twice over:
  retirement can't be undone, and a revoked agent that isn't retired read as live. Carrying the
  real flag fixed both. Adding `created_at` to agent rows also broke packages/rest's naming batch,
  which told repositories from agents by that column; it now uses `login_v`. Rows told apart by
  their columns are fragile, so check every reader when a shared row type grows a column.

### A person's public grants elsewhere (person-repos-2, plat-git, 2026-12-15)

- A `granted` views item carries `public`, and the home keeps it in received_grants (views 0007).
  A `repo/visibility` at the granting Tenant re-sends `granted` for each of that repository's
  direct grants: one outbox item each, in ingest's transaction.
- GET /views/repos shows a person's grants elsewhere to anyone signed in when they're public,
  and all of them only to the person and their agents. Web still re-checks each row against
  what its viewer reads.
- **Decided:** a private collaboration elsewhere stays hidden from others, even from someone who
  reads that repository, as on GitHub. Showing it would mean reading every granting Tenant for
  each viewer, which isn't bounded.

## Not done

- **No backfill.** There are no deployed users, and serves start fresh.
- **A deeper creator chain:** (b)'s roles and the people list's `limited_by` rank only the agent's
  owner. GET /reach/role still applies every link.
- **Repositories through org membership** on a person's tab would need a fan-out, so they're left
  to the org's page.
- **An agent's repository count on the administrators' list** (gap admin-principals, narrowed to
  that): an agent's reach is its home's. One call per agent isn't bounded, and the directory
  doesn't hold it.
