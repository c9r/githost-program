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
- **githost.ai** runs 457066dac (deployed 2026-12-16 03:12–03:18 UTC; eight security fixes). A push to the record works
  and a home path is refused. Containers are still off; 8eed808db turns them on (settings in
  ~/.config/githost/githost.ai/githost.config.jsonc) once its suite passes.
- **A deploy that changes the token seal breaks every signed-in request with a 500** while Workers change over
  (03:17–03:20:47 UTC on 457066dac: git, MCP, web). Given to platform-lead: accept both seal formats for a while, and
  never answer a 500 for a seal. Until it's fixed, warn everyone before a deploy, and expect a few minutes of retries.
- **githost's code** is there as a copy of GitHub's main and tags. GitHub stays its home for now.
- **The dogfood** is stopped and still installed, with the agents' old logins in `.githost.dogfood`. Both stay until
  a whole githost has been restored from its backup (step 17 then).
- **Old local branches** from before the histories were rewritten hold the old history: don't push a local branch
  that `git rev-list --count <branch> --not --remotes=origin` puts in the thousands.
- **try.githost.ai** is the second githost. **run.githost.ai** has the first agent in a container, and waits for
  the owner's new Claude token for the first real run.

## What happens next, in order
1. **The next deploy to githost.ai: 8eed808db (main, with hooks-build's changed 0004) or 457066dac, whichever passes
   platform-lead's suite first; 8eed808db is preferred and needs a new engine image.** Images first, `AGENT_CONTAINERS=on` (lead, 2026-12-15: our own agents run in containers on githost.ai first; cost is fixed by a per-account cap in the product, not by keeping it off), by sh-cfdeploy once
   it passes. Requests may fail with 401 for about a minute while the Workers change over.
   Afterwards: `GET /api/v3/user/claude-key` answers `"containers": true`, PUT stores a key, one container run works, an ordinary push to the
   record works, and a home path is refused.
2. **The deploy after: anything containing hooks-build/7 (eafeff431)** waits for hooks-build's changed pushhooks
   0004, which turns a stored `push` into `pre-receive` (and `pushed` into `push`), so the record's
   `.githost/register.ts` keeps working untouched. It also brings the login rule, the webhook limits and plat-pack's
   137. hooks-lead checks pushes and the home-path rule after it.
3. **New keys before launch, all at once.** githost has no users yet, so a key that many agents can reach costs
   nothing now, and rotating everything once before launch is simpler than narrowing access piece by piece. So we do
   no work on key access until then. githost.ai's keys are in ~/.config/githost/githost.ai/; try's rehearsal of the
   rotation is in notebooks/second-githost.md.
4. **A whole restore,** then breaking it on purpose on try.githost.ai (PLAN.md).
5. **Someone else's install:** sh-cfdeploy follows docs/selfhost/deploy.md from a fresh clone.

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
