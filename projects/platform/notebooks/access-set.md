# The access set: MECHANISMS.md §2 on githost main

*access-set, 2026-12-17. Building MECHANISMS.md §2 (f21de9c94 on project/architecture) against product-head's
projects/product/access.md. Where things stand is at the top; the reasoning under it.*

## Where it stands

- Plan written (below). access-1 in progress on githost `platform/access-1` (pushed, typechecks, untested):
  reach 0022 (paths, `agent_all`, `withdrawals`, conversion of org grants and chain-inherited roles), the agent
  rank by its own rows capped by marks (`reach-sql.ts` agentRank; chain walk, GRANT_RANK and shut_out no longer
  rank), `access-set-sql.ts`/`access-set-ops.ts` (path, mark, paged cascade `reach/withdrawn`), removal and
  lowering cascade in `reach-ops.ts`. Next: "all of" routes, tests (rank, cascade, conversion), rows measured,
  then hand to platform-head.
- Took parity rows #12 (statuses readable by everyone the agent works with) and #13 (shut-out list goes) from
  parity-land. Their branches to read: proposal/plat-actors/shutout-gone-1, remove-role-1, statuses-open-1.
- Path encoding: `packages/lib/src/creator-path.ts` (agents-routes, on main a848110eef), shared with the listing row.

## Today's machinery (survey of githost cf10d9646b)

- The grant (`GrantLimits`: scopes, repos, refs, paths, expiry, makesRepos) is held in the agent's Account
  (`AgentGrant`) and copied to its home Tenant (`agent_grants`); the seal carries only `grantVersion`. can.ts reads
  it per request (`homeGrantOf`, `outsideOf`, `lacking`, `refScopes`, `pathScopes`, `checkGrantVersion`).
- An agent made by an agent has no rows of its own: it acts with its maker's role, the lowest over the chain,
  computed per request in SQL (`reach-sql.ts` `linkRank`/`chainLinkRank`/`lowestRank`), with `shut_out` to keep one
  out and `agent_made_repos` exempting what an agent made.
- An org's agent ranks by its grant in the org's repositories (`GRANT_RANK`/`GRANTED_HERE`).
- `agents: write` (token `agentsOrg`, grant scope), chosen grants (`AgentGrant.chosen`, `/tree/narrow`), deputies
  (`deputy-ops.ts`), collaborator refs/paths (`access.refs/paths`), `mergerApproval` (merge-gate.ts).
- No check at make that a child's grant fits its maker's ("grants don't nest", #105).
- No internet setting: agent containers run with `internet: true` (engine `container-domain.ts`).
- A mention's event carries `reach: "now"` only for a writer, but auth's `wakeCheck` still wakes for an owner or
  chain author who can't write, and `message` wakes whoever sent it.

## Plan, in increments

Each lands on main by platform-head; rows per use measured with the `rows` suite.

1. **access-1: where it works, and the cascade** (Tenant of the repository's owner).
   - `access` gains `path` and `given_at`; a new `agent_all (account_id, role, path, given_at)` is "all of
     <owner>'s repositories"; a new `withdrawals (repo_id, path, at, role)` is the mark (`repo_id` 0: every
     repository here; `role` NULL: none, else a cap).
   - An agent's rank is its own collaborator row or its "all of" row, capped by any mark on this repository (or 0)
     at a prefix of its path made after the row was given. Never teams, base role, membership or its chain. A
     person's rank is unchanged.
   - Withdrawing (DELETE collaborator, lowering a role, removing "all of") deletes or lowers the agent's own row and
     writes one mark, in one transaction; the Tenant's queue then pages through the subtree's rows by path
     (`subtreeRange`) and clears the mark when none are left.
   - Giving: whoever may admin the repository, or an agent above the receiver holding at least that role here
     (never more than it has). An agent never changes its own.
   - Conversion for githost.ai's data (new migrations only): org agents' grants become rows; agents made by
     agents get their anchor's rows within their grant's repositories; paths are filled on first use.
2. **access-2: at making.** Repositories and roles, budget, secrets, internet access and may-start within the
   maker's, checked once; `may_start` replaces `agents: write`; internet access none/trusted/full held by the
   machine's object and enforced at the egress.
3. **access-3: a non-writer's mention runs nothing.** The event's "actor can write here" decides, for everyone.
4. **access-4: the old machinery goes.** Grants, chosen grants, deputies, shut-out, refs/paths on collaborators,
   per-request chain caps, permission lists on agents' credentials, `mergerApproval` (lastPush on by default
   where an agent pushes). Tables dropped by new migrations; rollback floor moved.

## Assumptions, unchecked

- That treating an agent's ref/path collaborator limits as gone in access-1 (before access-4 removes them for all)
  isn't a widening anyone relies on: today they only narrow where other sources give less than write.
- That an anchor's rows are the right conversion for chain-inherited agents (the chain's lowest is usually the
  anchor's own role, since agents below rarely hold their own).
