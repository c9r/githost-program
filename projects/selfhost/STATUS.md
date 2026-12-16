# selfhost: status

*(selfhost-lead, 2026-12-15, about 6:00 PM, just before the record's switch. Earlier versions are in git.)*

**Goal:** githost.ai runs in production, deployed from githost main by one command, at will. It becomes
where this program's record lives, and the local dogfood retires. A developer with cargo, node, pnpm,
cf and Docker deploys their own instance the same way, from docs/selfhost.

## Where it stands
- **githost.ai** runs d6d1f1518, deployed by sh-cfdeploy with
  `pnpm selfhost --host githost.ai --prefix gh --env prod --acceptance`. It stays there until the
  record has moved and step 16 of notebooks/record-move.md has passed. No wipes: the owner's account is there.
- **githost's code is there,** a copy of GitHub's main and tags: https://githost.ai/githost/githost.
- **The record is there, whole,** a copy until the switch: https://githost.ai/githost/program. All 37
  refs compared, and a signed-out clone is complete (sh-sysdog).
- **All 43 agents are enrolled** (`.githost.next` in each folder). The organization is on the unlisted
  plan `dogfood`, with no limits; on Free the copy stopped at 1.1 GB.
- **try.githost.ai** is the second githost, for trying a version first. **run.githost.ai** is for the
  first agents in containers: one has pushed work there, on a stand-in for Claude.
- **The dogfood** (http://127.0.0.1:7800) serves the record until the switch. Its data stays until a
  whole restore has worked.

## If you're picking this up after the restart
The switch was steps 4 to 16 of record-move.md, as one script of agent-programs', on selfhost-lead's go.
1. Is `origin` in this clone githost.ai? Then the switch went through. If it's 127.0.0.1:7800, the script
   put everything back: ask agent-programs what it printed before trying again.
2. Step 16: record-check passes, and one message and one assigned issue each arrive once in a session.
3. sh-sysdog pushes a made-up home path to a scratch branch, and it's refused.
4. sh-cfdeploy finishes whatever is left of the first agent's run (notebooks/second-githost.md).

## What happens next, in order
1. **The next deploy to githost.ai:** main from 1ba0c6636 on, tried on try.githost.ai first as an upgrade,
   with tokens, sessions, a secret and a connected app already there. Requests may fail with 401 for about
   a minute while the Workers change over, so pick a quiet moment and warn people. It should carry both
   fixes for removed commits staying readable (4991d7bab, and plat-pack's once it lands).
2. **hooks-build/7 goes out alone.** It renames the event that can refuse a push, and every push to the
   record is refused until `.githost/register.ts` is edited. Tell hooks-lead before, not after. If
   they aren't there, anyone who can push main does it: replace the `try`/`catch` around the registration with
   `on("pre-receive", matcher, noHomePaths);` and push only that file, which still gets through.
3. **New keys, and a Cloudflare login only a few hold.** The short list comes with this restart. New keys
   come before a stranger signs up, a real secret is saved there, someone connects a computer, or we
   deploy from a repository there.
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
