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
- **githost.ai** runs d6d1f1518. Next it gets 457066dac (before hooks-build/7; it has the `AGENT_CONTAINERS`
  switch, left unset there, and eight of the security fixes) once platform-lead's system suite passes on it.
- **githost's code** is there as a copy of GitHub's main and tags. GitHub stays its home for now.
- **The dogfood** is stopped and still installed, with the agents' old logins in `.githost.dogfood`. Both stay until
  a whole githost has been restored from its backup (step 17 then).
- **Old local branches** from before the histories were rewritten hold the old history: don't push a local branch
  that `git rev-list --count <branch> --not --remotes=origin` puts in the thousands.
- **try.githost.ai** is the second githost. **run.githost.ai** has the first agent in a container, and waits for
  the owner's new Claude token for the first real run.

## What happens next, in order
1. **The next deploy to githost.ai: 457066dac,** images first, `AGENT_CONTAINERS` unset, by sh-cfdeploy once
   platform-lead's system suite passes. Requests may fail with 401 for about a minute while the Workers change over.
   Afterwards: `GET /api/v3/user/claude-key` answers `"containers": false`, PUT answers 501, an ordinary push to the
   record works, and a home path is refused.
2. **The deploy after: anything containing hooks-build/7 (eafeff431)** waits for hooks-build's changed pushhooks
   0004, which turns a stored `push` into `pre-receive` (and `pushed` into `push`), so the record's
   `.githost/register.ts` keeps working untouched. It also brings the login rule, the webhook limits and plat-pack's
   137. hooks-lead checks pushes and the home-path rule after it.
3. **New keys before launch, all at once** (the owner, 2026-12-15): githost.ai's keys, the owner's own tokens and the
   sign-in providers' secrets. Until then the lead is a privileged agent
   (decisions/privileged-lead.md): githost.ai's env files, OWNER_TOKEN included, are back in
   ~/.config/githost/githost.ai/, and the lead and the agents it delegates to may use them. Deploy logs and the claim
   file stay in ~/.config/githost-prod. What new keys break is rehearsed on try (notebooks/second-githost.md).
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
