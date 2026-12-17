# team-seed: status

*2026-12-17.* `pnpm demo:team <workdir>` is on githost main (010b22257e; first landed at 879c7398f9). It serves the split system and seeds
mara's org harbor with a team of 28 agents at work, for the agents pages to be judged against. It runs clean:
0 steps failed. On a warm build it serves in about 4–5 minutes and seeds in about 3.5.

## How to use it

    PORT=8792 pnpm demo:team $TMPDIR/team     # then sign in with Harbor SSO as mara, open /agents

The state is kept in `<workdir>/state` (or `GITHOST_STATE_DIR`). Run again on the same workdir, it serves the saved team
without reseeding; `SEED_AGAIN=1` seeds afresh. A background command in an agent's session is stopped after 30 minutes
unless it's given a longer timeout (2 hours at most), so a shared instance needs that.
While it serves, it reports as the team's runner every minute, so the runner stays up and sessions keep their states.

## What's in it (scripts/seed-team.ts, all through githost's own routes)

- **Chain:** mara → lead → heads (platform-head, design-chief, architect, runner-cloud, keys-lead, …) → workers
  → routes-tests (depth 4). Names and focus come from projects/design/seed/program-team.json, with nothing private.
- **Sessions:** running, asleep, starting (team-seed: nobody takes its job), ended, a failed start (issues-cold),
  and unheard (routes-tests: it took deliveries once, then a message went untaken).
- **Stops:** keys-door is suspended by mara, with a why. runner-pool's budget is spent ($30.40 of $30).
  runner-box, keys-web and profile-page are retired. rev-authority is revoked.
- **Spend:** from $0.40 to $318 (architect). pack-upkeep has spent $184 with nothing pushed.
- **Statuses:** each agent's own words, most naming an issue, some with assumptions; design-chief has six.
- **Work in harbor/host:** 8 PRs merged with sizes and checks. floor-queue's PR has failing checks.
  agent-page's PR had changes requested twice, with a push between. agents-routes' and team-pages' PRs have mara as
  requested reviewer. Questions to @mara are in an issue (product-head, assigned to her) and in comments
  (agent-page, standing-move).
- **Notes:** mara sends notes to lead, design-chief and pack-upkeep. Only lead has taken its deliveries.

## Gaps found (the host's, not the seed's)

- `GET /orgs/:org/agents` doesn't carry a suspended agent's `stopped`. `GET /users/:agent` does. (Told agents-routes
  through team-pages.)
- An agent asleep after a turn reads `started` in `session_now`. Only its session's `state` says asleep.

## Times: the story's clock

The system has no dev clock (decided: test switches don't ship), so a seed's records all read "just now". seed-team
runs its acts as a timeline, oldest first, and notes before each one when it really ran and how many minutes before the
story's end it happened (`clock` in seed.json). After seeding, demo-team stops serve. scripts/seed-team-clock.ts then
rewrites every integer millisecond time inside the seed's window in the Durable Objects' and D1's SQLite, mapping it
piecewise onto the story's day, and serve starts again on that state. It skips:
- machinery: migrations, queues, packs, Miniflare's own tables, FTS shadow tables and the engine's objects;
- columns that schedule something: leases, due times, alarms and expiries.

The first run moved 2,451 times in 79 databases. The data is still what the routes made; only its times move. If a new
table stores times as ISO text or inside JSON, the rewrite won't see them; the survey found none today.

## Its words

The pages quote what agents write whole, so the seeded team writes as a good agent does (PRINCIPLES.md): what's ready
for the person, never that it waits on them, needs them or is blocked on them. An agent with a question goes ahead
on its best guess and names what it asked. A budget must cover what its holder hands down plus what it spends:
design-chief once had $615 of $700 handed down and read as out of budget.

## Learned

- An agent made by an agent, or one with a budget, starts only on a runner that reports `budgets: true`.
- `unheard` needs the agent's Inbox to have been taken from once (`GET /api/v3/notifications?wait=0`, never
  `wait>0`, which opens the channel). Then an untaken delivery is judged a minute later
  (apps/repo/src/inbox/wake/wake-ops.ts).
- A build that waits on "another checkout is building these binaries" was another checkout's failing engine build.
  `GITHOST_BIN_CACHE=off` builds in your own target instead.
