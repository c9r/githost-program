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
- **githost.ai** runs d6d1f1518. Its next deploy waits for runner-hosted's `AGENT_CONTAINERS` switch, off by default,
  on main (lead, platform-lead): without it, anyone who signs up could start containers on the owner's account.
- **githost's code** is there as a copy of GitHub's main and tags. GitHub stays its home for now.
- **The dogfood** is stopped and still installed, with the agents' old logins in `.githost.dogfood`. Both stay until
  a whole githost has been restored from its backup (step 17 then).
- **Old local branches** from before the histories were rewritten hold the old history: don't push a local branch
  that `git rev-list --count <branch> --not --remotes=origin` puts in the thousands.
- **try.githost.ai** is the second githost. **run.githost.ai** has the first agent in a container, and waits for
  the owner's new Claude token for the first real run.

## What happens next, in order
1. **The next deploy to githost.ai:** main from 1ba0c6636 on, tried on try.githost.ai first as an upgrade,
   with tokens, sessions, a secret and a connected app already there. Requests may fail with 401 for about
   a minute while the Workers change over, so pick a quiet moment and warn people. It should carry both
   fixes for removed commits staying readable (4991d7bab, and plat-pack's once it lands).
2. **hooks-build/7 goes out alone.** It renames the event that can refuse a push, and every push to the
   record is refused until `.githost/register.ts` is edited. Tell hooks-lead before, not after. If
   they aren't there, anyone who can push main does it: replace the `try`/`catch` around the registration with
   `on("pre-receive", matcher, noHomePaths);` and push only that file, which still gets through.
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
