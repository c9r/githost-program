# The access set: MECHANISMS.md §2 on githost main

*access-set, 2026-12-17. Building MECHANISMS.md §2 (f21de9c94 on project/architecture) against product-head's
projects/product/access.md. Where things stand is at the top; the reasoning under it.*

## Where it stands

*2026-12-18, evening.* Two fixes found along the way came first; the access set itself (access-1) hasn't landed.

- **On main: a commit githost makes on someone's work is held to their limits too** (867488d8e5, docs 59dfe1fb0a). See
  "CI secrets and githost's own commits".
- **On main: who gave an agent its role** (03ec994c98, migration `role-givers/1`). See "Whose review it is". After
  it's deployed: count the roles with no recorded giver, and have the repository's access page say
  "given by: not recorded" on those. A null `giver_root` doesn't tell them apart from a person's; the audit log does.
- **Wiki fix reviewed** (fix/wiki-follows-repository, d184d8d83e): yes. What's left open is in the wiki notebook.
- **Next:** `proposal/plat-fetch/known-keys-1` as it is; ended rows (`proposal/plat-actors/ended-rows-1`), reproduced
  first; then access-1.
- **access-1** is on githost `platform/access-1`: the agent's own rows capped by withdrawal marks, the cascade, the "all
  of an owner's repositories" row. Its new tests have never run. Before it lands: its migration moves from
  `reach/0022` to an aspect of its own, `access-set` version 1; `users()` lists from `agent_all`; before-and-after on
  random Tenants and on a copy of real data; rows per use; a walk; the case "lets a removed agent back in through its
  maker". Then access-2 (refusing a role the agent's person doesn't hold), access-3, the statuses row (#12), access-4.
- **api-green's `feat/deleted-fork-limits` reviewed** (c4bd08e105): yes. Left open with them: on a full plan, the pulls
  after the one that didn't fit wait for it.

## CI secrets and githost's own commits

A run is judged by whoever last brought its commit. A suggestion or a file written here is a new commit by whoever
asked for it, and it still carries everything under it, so judging it by the asker alone was wrong. The rule now:
such a commit is held to the limits of both, through any number of them. `Refs.Write.addsToHead` marks one; the ref
log and the proposal's revision record the act as narrowed. Not narrowed: a git push (the pusher answers for all of
it), a new branch, a merge (the merger's decision), the default branch. Update branch has to set the mark.

**A walk that proved nothing.** Its first run on GitHub failed two steps, and the two that passed were no better: it
looked for `<p class="small muted">`, where Astro writes an attribute after the class on any page with its own styles,
and it read "no match" as "has the secrets". A check for something's absence has to know first that it's on the right
page and could have seen it.

## Whose review it is

An agent made by an agent counts as its maker in a required review until it has a role of its own. "Of its own" now
means given by a person, or by an agent outside its tree; `access.giver_root` keeps the first agent of the giver's
tree, null for a person. Roles that stood are filled in from the audit log. The entry keeps the giver's chain as it
was, so that's read first, then `accounts.chain`, then the giver alone.

- **Stored data:** live-ops read the SQL of all 61 gh-repo versions Cloudflare keeps: the columns the migration reads
  are in every one that could have left a Tenant, and nothing else used `giver_root` or `role-givers`. `reach/0020`
  already reads `accounts.chain` and the log. One test writes each shape a row can have (12) and shows that no role or
  limit changes.
- **What it leaves:** where the log names no giver, or one with no chain anywhere, the agent counts as itself, as
  before. Giving the role again closes it.

## Approving code you pushed

From reading merge-gate.ts, not run: with `lastPush` off (the default, as on GitHub), an agent with write access can
push to someone else's pull request and its own approval counts. Dismissing stale approvals doesn't change that: the
approval comes after the push. platform-head and architect settled it: the setting stays off by default, and the page
says beside required approvals that one approval doesn't mean a second reader where agents can push to each other's
branches. That line is access-4's, its wording agreed with settings-pages.

## What a permission check reads

secrets-held measured 39 and 34 rows at the Tenant without the schema checks. That's `GET /reach/role`, the ordinary
check. access-1 stops ranking the agents between, but as written two parts still cost extra: `selectAccess` runs once
for each account in the chain (branch and path limits), and `cappedBy` ranks the agent a second time. Measure an agent
a person made and one several deep, against §2's 20, and send architect both before access-1 lands.

## Landing without this machine

apps/web's tests run on `node --test`, not vitest: `cd apps/web && node --test test/gaps.test.ts` checks the parity
record here, with nothing installed.


With the disk full, both were tested by `away.ts` on GitHub (the walk too, its script packed into the command), then
pushed to main as a fast-forward after reading what had come in. Landing by hand, run `scripts/parity-repoint.ts` and
`scripts/sources.ts` first: both need only node, and moving lines breaks the parity record.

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

*Since then:* the cleanup took `mergerApproval` off main, and it stays out; parity row A-484 records it as declined.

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
   per-request chain caps, permission lists on agents' credentials. The line beside required approvals (above).
   Tables dropped by new migrations; rollback floor moved.

## Assumptions, unchecked

- That treating an agent's ref/path collaborator limits as gone in access-1 (before access-4 removes them for all)
  isn't a widening anyone relies on: today they only narrow where other sources give less than write.
- That an anchor's rows are the right conversion for chain-inherited agents (the chain's lowest is usually the
  anchor's own role, since agents below rarely hold their own).

## Comparing the two rules on real data before access-1's decides (design, 2026-12-18; nothing written yet)

The old rule keeps deciding. Every Tenant answers counts of where the two differ, and the new rule lands after all
have answered and none differs.

- **No rollback and no alarm** (platform-head, from floor-schema's reading). The new rule's answer is worked out
  from today's tables with a SELECT. An earlier design ran the real migration in a transaction and rolled it back;
  `schema.build()` remembers "current" in memory, which a rollback doesn't undo, so it was a risk for nothing.
- **What that leaves to prove:** the SELECT is a second version of the conversion. A test on made-up Tenants holds
  it to what the real migration gives, and a deliberately wrong migration has to show up as a difference.
- **A Tenant route answers one page,** counts and a cursor only, on a service purpose of its own. The limit is on
  rows and pairs, not time: a Durable Object's clock doesn't move while its code computes.
- **Reaching every Tenant:** the archived fill-in doesn't (it resumes when something wakes the Tenant). Whoever
  calls goes through the shared directory's accounts, so it knows it has reached them all. Open with live-ops: a
  script, if they already hold a credential for it; otherwise auth's every-minute cron, a fixed few pages a run.
- **It goes with the old rule:** route, purpose and caller together.

## Two rules settled in reviews (2026-12-18)

- **A devcontainer.json isn't applied on a fork,** nor where the agent's owner doesn't own the repository: a fork
  belongs to the agent's owner while its file is the upstream's, so its commands would be a stranger's. Asked of
  codespaces; their branch has the owner half.
- **A retired agent's schedules carry on** (agent-life's plan): the run has the repository's token and secrets and
  none of the agent's authority. Stopped before it retired, or revoked after, still refuses. A role taken away
  before it retired doesn't stop them, as today: the schedule is the repository's file.

## Owed when access-1 lands

- A page for githost's own wiki, `projects/platform/wiki/How-An-Agents-Role-Is-Worked-Out.md`, then tell platform-head,
  who puts it up. Written once the new rule decides, since today's is about to go. It's public: the work only, and
  nothing a stranger could use against githost.ai as it runs.

## A withdrawal could take what was given just after it (found 2026-12-18, access-1 not landed)

An organization's agent whose grant went from every repository to named ones lost those too. One act wrote the mark
"everything withdrawn below this path" and then the new rows, all at one millisecond, and a mark takes what was given
at its own time or before. The Tenant's test of grants caught it.

- **The rule now:** what's written while marks are live (a row given, or another mark) is dated past the latest live
  mark (`timeAfterMarks`, access-set-sql.ts). So a row given after a mark is always later, and a mark after that
  takes it. It costs one read of the live marks, usually none.
- **Not chosen:** dating a mark a millisecond back would have let a row given just before it survive.
- Two tests of a mentioned agent expected it to work wherever its maker does. That's the rule access-1 ends, so they
  now say it works only where it was given a role itself.

## Four more the Tenant's tests caught (2026-12-18, access-1 not landed)

- **Two withdrawals shared one mark.** A removal, then a lowering of the same agent on the same repository before the
  cascade ran, became one mark with the removal's cap and the lowering's date, so it took rows given in between.
  Each withdrawal now has its own mark (key: repository, path, time), worked through oldest first.
- **The cascade dated a row it wrote as new.** Where it gives an agent a lower role on one repository, standing in
  for its "all of" row, a later removal that came before the cascade then missed it. The row keeps the date and the
  giver of the one it stands in for.
- **The cascade never ran.** Its message was said to cost 20 calls, above the Tenant's alarm budget of 4, so it stayed
  queued and held up what was behind it. It looks up 4 paths a step now, and alarms.test.ts holds the budget.
- **The cascade ran before the repositories were told.** Both were urgent, and the cascade was queued first and took
  the alarm's whole budget, so a repository holding an older answer heard one alarm later. The mark refuses already,
  so the cascade waits behind the telling.
- **What changes for a reader of the lists:** an organization's agent is now among a repository's direct
  collaborators, since its role is a row like anyone's. Before, that list left it out.

## The comparison, made to agree on made-up Tenants (2026-12-19, nothing landed yet)

What decides now and the conversion that replaces it (access-1) agree, pair by pair, on 60 made-up Tenants
(2,100 agent and repository pairs, organizations and people's own). Three things had to change:

- **An organization's own agent was converted to its grant alone.** Today it is also held to a person's agent
  above it that made it, which isn't another organization agent. Converted without that, it gained the
  difference. The conversion and the comparison's SELECT now take the lowest over the chain for every agent,
  with an organization agent's own link counted as its grant. In the migration and in
  test/role-compare/access-set.sql alike (the test holds them to each other).
- **Who gave a role** (`giver_root`): any agent in the chain counts as the agent's own tree, not only the root.
- **The comparison counted what can't matter:** a pair where the grant doesn't name the repository (can()
  refuses it by either rule), and branch and path limits where neither rule lets it write.

Shapes no real Tenant should hold (repositories owned by someone else, or by an agent) still differ; the test
makes some on purpose, keeps the SELECT faithful to the conversion on them, and leaves them out of the totals.
The test now fails unless all three totals are 0, and a conversion that forgets organization agents' grants
has to show on more than 20 of the 60.

**Driving it on real data** (branch feat/compare-roles): auth's every-minute cron asks up to 3 Tenant pages a
run, in the order of the directory's accounts, keeping its place in D1 signin `role_compare`. A Tenant that
fails 3 runs running is logged as unanswered and passed. Pages that differ log their counts; past the last
account it logs one "role compare: done" line with totals, and asks nothing more until `RUN` goes up.
Tenants answer counts only, to S(auth, role-compare). All of it goes when the new rule decides.

Not checked: real Tenants' shapes the generator doesn't make; how long a real Tenant's page takes (it's
bounded by pairs, 200, not time).

## access-1 green on GitHub; what it waits on (2026-12-19)

- **feat/access-set at 46331005a9 passed its own check on GitHub** (TYPES, LINT, FMT, SOURCES, GAPS, the repo tests). Fixes since the last run:
  - A repository an organization's own agent makes gives it what its grant gives (`AccessSetOps.madeRole`: admin at rank 5, write at 3 or more, read at 1 or more, else nothing). A person's agent gets admin as before.
  - The export lists `agent_all` and `withdrawals`.
  - Four tests now read the access set rather than the old rule: keys-domain (the lead's role deleted refuses the agent), tenant-domain membership (an org agent's role after a team rename is null), listing (made agents hold an `access` write row) and agent-makes.
- **Rows declared, not yet measured.** The rows-declared test needs every route and message to declare its rows. These are ceilings worked out from page sizes:

  | route or message | read | written |
  |---|---|---|
  | POST /reach/agents/:id/like | 150 | 220 |
  | GET …/all | 4 | 0 |
  | PUT …/all | 40 | 16 |
  | DELETE …/all | 40 | 16 |
  | reach/withdrawn (CASCADE_PAGE 50) | 200 | 420 |
  | reach/made-copy (COPY_PAGE 25) | 150 | 220 |

  Measuring them is still owed before landing.
- **Measured:** the Agents page's role check reads 8 rows per agent however deep the chain (240 for 30 agents, 800 for 100, 800 for 100 agents 4 deep). The route declares at most 10 per agent and 1,000 a page. architect's target was 5 per agent plus 15 per distinct chain.
- **access-1 lands only after all of these:**
  - the comparison has landed and every Tenant has answered with no difference;
  - backup-proof's export carries the effective state: access rows a live withdrawal covers are left out, capped rows go out at the capped role, and `giver_root` is carried for access and agent_all rows;
  - the rows above are measured.
- **backup-proof is writing the export and restore for access-1, and I review it.** That covers the Tenant's effective-role read, the agent_all read, and the admin-only writes, which are added to #300's RESTORE_CALLS. Two conditions I set:
  - the effective role is read through the rank's own SQL, not a second copy of the rule;
  - a restored `giverRoot` must be in the agent's own chain, else 422. An unrelated one would let it approve its maker's work.
- **A gap on main, before access-1:** the backup didn't carry `access.giver_root` (role-givers/0001), so a restored agent counted as itself in required reviews. backup-proof is fixing it now. An older backup restores narrower or the same: nothing on main has giver_root outside role-givers' rows. It does reopen this one gap, so the restore notes say to re-check required reviews for agents restored from a backup made before the fix.
- **To walk before landing:** agent-programs makes the program's agents with POST /api/v3/orgs/githost/agents and a grant. Under access-1 that call has to keep giving those agents the same repositories.
- **Removed:** the stale branch platform/access-1 (31 hours old, `copied` column, reach/0022) misled a reader. feat/access-set is access-1.

## A late grant changes nothing (landing, 2026-12-19)

ReachOps.putGrant already skipped the row and `AccessSetOps.regranted` for an older version. A late revocation still deleted the agent's list of repositories it had made. fix/stale-grant-end gates that on the version too, and agent-makes has a case that fails without it. floor-schema reviewed it, and it's landing through land.ts --away.

Left as is: a revocation redelivered at the *same* version reruns the deletion and writes a fresh `endedAt`. That's harmless, since nothing is restored by it.

So the administrator's replay route needs no change for grants, and grants don't need to join STATES. floor-schema's replay on wake applies only an allowlist of types that can't widen reach. I reviewed it and said yes.

## The comparison is on main (4cfa93b920, 2026-12-19)

The rule that decides is unchanged. Each Tenant answers GET /reach/compare, counts and a cursor only, on its own service purpose. auth's every-minute cron asks the directory's accounts in id order, `PAGES` = 3 a run, and logs:
- each Tenant that differs (`role compare: t<id> differs {pairs, roles, reviews, limits}`);
- each Tenant that never answers (after `MISSES` = 3 runs);
- a last line when every account has been asked (`role compare: done, every account asked {...}`).

live-ops watches the log and sends those lines here. access-1's rule lands only after a done line with no Tenant differing.

**Subrequests in one cron run, fixed whatever the number of accounts:**

| step | calls |
|---|---|
| where the run had got to (signin D1) | 1 |
| the next accounts (directory) | 1 |
| Tenants' pages, one call each | at most 3 |
| the write of where it got to (signin D1) | 1 |
| **the comparison** | **at most 6** (1 once it's done) |
| the join sweep in the same handler | 2 |
| the device-grant sweep in the same handler | 1 |
| **the whole scheduled run** | **at most 9** |

Each Tenant's compare route makes no subrequests of its own: it reads its own SQL. The table, the cron step, the Tenant route and its purpose all go when today's rule does.

Also on main this stretch:
- **0ca95f2ae0:** a late grant changes nothing.
- **600936c045:** the web suite's person works in a session she signed in to herself. Main's whole web run was green after it.
- **The access docs paragraph:** says an organization's own agent holds what its grant gives, and teams don't reach it (landing). The full rewrite comes with access-1.

## The first live pass, and a page cut to 25 pairs (2026-12-19)

- First pass on githost.ai (205fb04135): `{"run":1,"tenants":3,"unanswered":1,"pairs":441,"roles":0,"reviews":0,"limits":0}`, no differs. t4 (the githost org) didn't answer three runs in a row; its line carried no status. floor-schema's replay on t4 shows it wasn't wedged or upgrading, so the cause is still unknown.
- /reach/compare had no `rows:` and turned main's rows-declared red; my first fix never ran (preflight refused an `as unknown as` cast in the test). Landing now as one: a page is 25 pairs and 25 agents, declared {read 2500, written 0}; measured 2,116 at most a page, 93.6 a pair (the agent's own reads shared over fewer pairs). 77 a pair at 200 a page: both rules' rank over the whole chain, whose review counts, and which branch limits hold, each a few indexed reads per account in the chain.
- The same landing logs an unanswered Tenant's status, type and message, and sets RUN = 2, so deploying it starts the second pass. access-1 waits on a pass with every Tenant answered and none differing.
- The org-agents "outlast" test expected a token-opened web session to make a token and an agent; agent-life's refusal of both landed apart from it. The test now expects 403 for both.
- t4 keeps ≥38 refused account events on legacy agent accounts (seqs 6, 8, 9), "authority: replay by hand". None replayed until a site admin lists their type and why (GET /api/v3/admin/accounts/githost/refused); asked platform-head.
- Goal-sentence fix (42ffc3e5b4) live in 3c02c8eb3b. agents-routes checked it there as themselves (200, goal null; 401 signed out); no githost-held goal has an issue yet, so the issue cases rest on page.test.ts. Not walked by me on githost.ai: it needs a colleague who can't read the goal's issue.
