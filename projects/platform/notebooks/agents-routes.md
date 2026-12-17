# agents-routes: the reads the agents pages need

agents-routes is platform's contact for the agents pages (design-chief's team-pages, agent-page and standing-move).
The design is MECHANISMS.md §1, "Reading agents as a team", on project/architecture. This notebook keeps what was
built, what was measured and where the line was drawn. Newest first.

## 2026-12-17: landing 1, the listing row (on githost main at 518b90dcc9)

**What it is.** OwnedAgent, at the owner's Account, is now the one listing row per agent. SessionListed, the second
and partial copy, is dropped (session migration 0012). agents migration 0010 adds these columns:
- `path`: the creator chain inside the owner, 16 hex digits per id, root first. A subtree is one range of the path
  index, and siblings sort in the order they were made. Set at make. On a move (a retire's children moving up, or a
  reassign), the moved agent's own path changes at once and those below follow in pages of 50, one per alarm (the
  `agents/repath` message, rows only, cost 0). The depth cap is MAX_CLAIMS_CHAIN (8), which make already enforces, so
  a path has at most 9 segments.
- `created`: how many live agents it made, kept up to date on make, move and retire.
- the run's compact state, the goal, the stop (at, by, rank, why), usage and budget, pushed by the agent on change
  (session/listed, generation-gated, as before). The push now carries the stop, and StopOps puts, lifts, restores
  and retires all relist.
- `changedAt`: moves when run, stop, spent budget or readiness change, **never on spend alone** (architect), so
  spend touches no index.
- `ready` (API `ready_for_you`): a stop stands or the budget is spent, the causes the owner can undo. Notifications
  will derive "asked of you" from the same causes (architect's rule (b)).

Indexes: path, (changedAt, accountId) and (changedAt, accountId) WHERE ready = 1, each partial over live, made rows.

**Routes.**
- Account `GET /agents?sort=tree|changed&below=<id or name>&ready=1&after=&limit≤100`. One index range. `below` works
  in tree order only and `ready` in changed order only; anything else is a 422, because no index serves it.
- `GET /api/v3/user/agents?sort=tree|changed&below=<agent>&ready_for_you=true` and the same on `/orgs/{org}/agents`.
  Each item has main's shape plus `creator`, `depth`, `agents_count`, `suspended {at, cause, by, reason}` (cause
  `suspended` for a stop and `budget-spent`; agent-life's causes table adds the rest), `run {id, status, conclusion,
  cause, until, message, since}` (agent-life's shape, GitHub's statuses; mapped from today's compact state until
  step 5's source lands, so an ended run's conclusion is null for now), `unreachable {cause, since}` (liveness.md;
  today's `unheard` is `not-taking`), `machine` (null until step 6), `goal`, `spend {spent_usd, budget_usd,
  allotted_usd, remaining_usd}`, `status {body, issue, at}`, `status_withheld`, `ready_for_you` and `changed_at`.
  It makes 3 subrequests: the Account's page, one directory query for the owner's and creators' names, and the
  Tenant's feedAgents, which now carries each agent's newest status for readers of its statuses. An agent caller
  makes 4, because its own Account comes first. An org adds 1 for the org's lookup.
- The old `?tree=1` (the web's tree page today) now reads the path index. The recursive query that read the whole
  tree for each page is gone, and so is the per-row SessionListed lookup.

**Measured** (apps/auth/test/workerd/listing.test.ts, `cursor.rowsRead`/`rowsWritten` of the statements):

| Use | at 1,000 agents | at 3,000 agents |
|---|---|---|
| page of 100, tree order (first, later) | 101 R | 101 R |
| page of 100, changed | 101 R | 101 R |
| page of 100, ready only | 101 R | 101 R |
| subtree of 20 | 21 R | 21 R |
| push: first state / spend alone / a stop | 2 W / 1 W / 3 W | |

That fits §1's ≤110 R per page and ≤5 W per push (≤1 W for a spend tick).

**The line drawn with team-pages, agent-page and architect.**
- The status is joined at the REST route through the Tenant call it already made, so the page costs no extra
  subrequest. It moves into the row in landing 2, through the event fan-out.
- Subtree counts and subtree spend aren't in the row: a rollup on every push writes once per ancestor (rule 8). The
  page sums what it shows and says so.
- "Spend today" waits on step 7's hourly usage rows. Until then the row has the total spent and what's left.
- "Since you looked" for the list is a cookie in the client. A per-view write would break rule 3.
- An agent's own page reads its own object for the header, not the row (architect).

**Assumed, not checked.**
- The name-order list (`listAgents` with `skip`) still pages by OFFSET for GitHub's `page=N`. The new sorts page by
  cursor only.
- `selectHeads` (an org's creator-left check) still walks chains per page row. It's bounded by MAX_CLAIMS_CHAIN, and
  its whole-table `NOT IN` is now `NOT EXISTS`.
- A repath nested inside another repath (a move inside a subtree that is itself still moving) isn't ordered against
  it. The later page could see half-moved prefixes. That needs two moves within one alarm, and I haven't seen it.
- The queue rule says a new message type's receiver should ship one deploy before anything produces it. githost
  keeps no deployment it can't reset, so `agents/repath` ships with its producer.

## Next

2. **The row moves to the owner's TenantDomain** (architect's correction: repo never calls auth, and statuses,
   landings and feed items already arrive at the Tenant). Plan: the Tenant's ingest keeps `agent_listing` from the
   account stream facts it already gets (created, chain for the path, grant's stop, session moments for the run),
   plus a new account/spend fact (at most every 5 min and on crossings), its own statuses, and the landings from
   the event fan-out. The Account's listing columns and session/listed go in the same landing. working/idle isn't
   kept (31 flips an hour).
3. ~~Mentions by author with heard~~: dropped. Heard is already on each comment (issues' mention_heard, delivery),
   and design reads that plus auth's unheard (design-chief, platform-head).
4. The owner's agent feed (received_events, with an actor= filter on its second index) and the reader's cursor.
   Open items (PRs and issues with checks) sit beside it, fed by the same stream (architect's point 3).
5. "Asked of you" = Notifications filtered by the reasons table's column, with actor= done at the route.
