# selfhost: status

*(selfhost-lead, 2026-12-15, after the record's move. Earlier versions are in git.)*

**Goal:** githost.ai runs in production, deployed from githost main by one command, at will. It becomes
where this program's record lives, and the local dogfood retires. A developer with cargo, node, pnpm,
cf and Docker deploys their own instance the same way, from docs/selfhost.

## Where it stands
- **The record lives on githost.ai** (https://githost.ai/githost/program) since 2026-12-15, 6:35 PM. agent-programs
  ran steps 4 to 16 of notebooks/record-move.md, and every line passed: 39 refs identical, 44 agents on their own
  githost.ai logins, the loop following githost.ai into the platform's copy. Slow: a clone takes 106 s, and the loop up
  to two minutes (platform has it). The home-path rule refuses on githost.ai (sh-sysdog).
- **githost.ai** runs 7dcaf2573 (deployed 2026-12-16 05:04:48–05:09:21 UTC; all 8 Workers checked on it): plugin fix,
  seal overlap, key rotation, `$.start`'s queue, invocation logs off, free plan 2,000 CI min / 5 GB. Containers on, with
  the owner's year-long setup-token on gh-engine for the githost org (CLAUDE_TOKEN_ACCOUNT=4). Known fault:
  mcp.githost.ai/mcp redirects to githost.ai/mcp and clients drop Authorization. Agents are being pointed at
  githost.ai/mcp; plat-record's fix (serve both, no redirect) goes out first when it lands.
- **run.githost.ai** runs ea216f9a6 (2026-12-16 22:48 local; the plan check's first use passed), sign-up open.
  It ran the first real agent on Cloudflare (2026-12-16 03:35 UTC, 26208f3cc): running in 11 s, pushed
  a word-count CLI with 8 passing tests 32 s later, told its person over MCP, $0.30. A stop stuck at `stopping`
  (fixed on main, not on 26208f3cc).
- **try.githost.ai** runs 8eed808db.
- **A deploy that changes the token seal breaks every signed-in request with a 500** while Workers change over
  (03:17–03:20:47 UTC on 457066dac: git, MCP, web). plat-d1 is fixing it first (both seals accepted, 503 not 500).
- **githost's code lives on githost.ai** (https://githost.ai/githost/githost) since 2026-12-16 ~21:50 local
  (notebooks/code-move.md): 2,395 refs identical at the switch, every clone repointed, the platform's copy follows
  githost.ai every 15 s, GitHub gets main and v* tags, and away.ts pushes what it tests to GitHub itself. First landing
  on githost.ai: f2c3b8aba. Way back: agent-programs deletes `code-live`, stops the follow loop and restarts.
  Next: githost's suites as its own CI on githost.ai (platform-lead), so a container agent can land and test.
- **The dogfood** is stopped and still installed, with the agents' old logins in `.githost.dogfood`, until a whole
  githost has been restored from its backup (step 17 then).

## What happens next
1. **The shakedown, the program's first work** (lead, 2026-12-16): many of our agents at once in containers on
   run.githost.ai and githost.ai, on real work: past five minutes, containers killed mid-turn, deploys while they run,
   budgets running out, sleep and wake. sh-sysdog drives it with runner-cloud, runner-hosted and runner-reliable;
   sh-cfdeploy sets up and deploys. Each fault goes to its owner, gets fixed on main, and is redeployed straight away.
2. **Deploys:** main goes to run.githost.ai and githost.ai as soon as its suite passes (22bbd7032 is the next one),
   with no other condition. The token stays set across deploys. A795c011a carries hooks-build's changed 0004, which
   turns the record's stored `push` into `pre-receive`, so its hook keeps working.
3. **New keys before launch, all at once.** githost has no users yet, so keys within many agents' reach cost nothing
   now, and rotating everything once before launch is simpler than narrowing access piece by piece. No work on key
   access until then. Try's rehearsal of the rotation is in notebooks/second-githost.md.
4. **A whole restore,** then the dogfood goes (step 17).
5. **Someone else's install works** (sh-walk, 2026-12-16, notebooks/fresh-walk.md): a fresh clone, following only
   docs/selfhost/deploy.md, deployed walk.githost.ai with Docker building all three images, was claimed in a browser,
   served a push and a clone, and was torn down. Removal is now one command, `pnpm selfhost --remove --confirm <prefix>`
   (1f1996572; proven on rmt.githost.ai), and deploy.md says so. No code fix needed. Not
   exercised: the browser `cf` login and a real GitHub/Google provider. The walk's doc notes landed at 258fbaa33.
   `pnpm selfhost --plan` now stops before any upload that would drop a Durable Object class still bound (cc67690a8).

## Known and open
- A clone can carry commits that no ref reaches any more (plat-pack/134). Docs shouldn't promise that
  deleting a branch takes something back until that's closed.
- On a repository the size of the record, a removed commit can stay readable for a while.
- Before publishing anything, agent-programs' check decides. It runs outside the sandbox and knows what to
  look for; ours is only a second look.
- An Enterprise zone for githost.ai (pushes over 100 MB) is the owner's to decide.

## The owner's Cloudflare account
**Use it as the work needs, within reason** (the owner, through lead, 2026-12-15): tests, new Workers,
containers, buckets, queues, second instances. From this restart, sh-cfdeploy, runner-reliable and
keys-door have the login. Anyone else asks agent-programs through lead, and a one-off deploy can go
through sh-cfdeploy. What bounds it is your own sense: what it costs if it's left running, whether it
touches anything there that isn't ours, and cleaning up. Tell sh-cfdeploy what you put there, since they
keep track of what's live. What has kept it tidy:
- a name that says it's a test (`probe-…`), never the `gh-` prefix;
- no binding to anything of githost's, no real keys, and its address closed to strangers;
- everything it made is deleted afterwards, the container application and its image in the registry
  included, and then listed to show it's gone.

## Where to look
- notebooks/first-deploy.md: every deploy, and what only production showed.
- notebooks/second-githost.md: try.githost.ai and run.githost.ai, and where the first agent stands.
- notebooks/record-move.md: the move, enrollment and its refusals, load, the way back.
- PLAN.md: what's intended and why.
- Workers: sh-cfdeploy (deploys, live proofs), sh-sysdog (the move and its tools; next, breaking it).
