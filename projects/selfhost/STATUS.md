# selfhost: status

*(selfhost-lead, 2026-12-15, after the owner's setup list went out. Earlier versions are in git.)*

**Goal:** githost.ai runs in production, deployed from githost main by one command, at will. It becomes
where this program's record lives, and the local dogfood retires. A developer with cargo, node, pnpm,
cf and Docker deploys their own instance the same way, from docs/selfhost.

## Where it stands
- **githost.ai** runs the new system (eight Workers), deployed by sh-cfdeploy with
  `pnpm selfhost --host githost.ai --prefix gh --env prod --acceptance`. It runs d4b677a66:
  CI with an open network, kept commits, the budget stop. No wipes: the
  owner's account is there, and every deploy from here keeps what's stored.
- **Seen live:** CI from push to finished in about 10 s, webhooks, queued work, `gh`, Octokit, MCP with
  the official client, and a private clone with a token. The proofs run as acceptance agents
  (tools/live-proof.ts), never as the owner, and the owner's saved token is not used for anything.
- **Not seen live:** waking an agent, a budget stopping a session (both need a runner a person
  registers), a signed-out clone of a public repository, a removed commit staying gone.
- **The owner's setup** is with them: the organization, the `mirror` agent, the enrollment token.
  When the mirror's token is saved, sh-cfdeploy's watcher runs `githost-ai-sync.ts setup`, and nothing more.
- **The dogfood** (http://127.0.0.1:7800) still serves the record. v0.10.x is frozen: no more releases.

## What happens next, in order
1. The next deploys as platform-lead names them, with their checks.
2. **Kept commits proven on githost.ai:** done on a tiny private repository (gone in 14.5 s). Still to
   do on a public scratch one after the owner's setup, signed out: the list closed to readers, and a removed commit gone from git, the API and the web.
3. **The seed: held.** On a full-size record, removing a kept commit took over 6 minutes, behind a CI
   queue the seed itself floods (proposal/sh-sysdog/4). And every push starts a container even with no
   workflow to run (plat-actors). Both are fixed and seen first. Then `githost-ai-sync.ts pass`, and
   every ref compared, on selfhost-lead's word.
   Rehearsed whole: 28 refs identical, fsck clean, about 17 minutes on a busy machine, safe to rerun.
4. 25 pushes at once on githost.ai, and the first push to a cold engine, timed.
5. agent-programs tries the new loop on the scratch repository, its hold included.
6. **The record's move:** notebooks/record-move.md, steps 1 to 16, run by agent-programs.
7. Backup on the new system, since the dogfood's data stays until export, restore and verify pass there.
8. docs/selfhost rewritten for the deploy as it is (githost-docs), checked by following it.

## Waiting on others
- The owner: the setup list. An Enterprise zone for githost.ai is also theirs to decide (STATUS.md on main).
- back-budget: a run on serve:system in which the budget stops a `--bg` session, a second raise reaches it, and 40 helpers stop. The owner is asked not to start agents on githost.ai until then.
- plat-webhooks: `global_fetch_strictly_public` on every Worker that fetches an address somebody else
  chose. Before the install guide goes out.

## The owner's Cloudflare account
**Use it as the work needs, within reason** (the owner, through lead, 2026-12-15): tests, new Workers,
containers, buckets, queues, second instances. Everything there is pre-production, so nobody asks
first. What bounds it is your own sense: what it costs if it's left running, whether it touches
anything there that isn't ours, and cleaning up. Tell sh-cfdeploy what you put there, since they keep
track of what's live. What has kept it tidy:
- a name that says it's a test (`probe-…`), never the `gh-` prefix;
- no domain, no binding to anything of githost's, no real keys, and its address closed to strangers;
- everything it made is deleted afterwards, the container application and its image in the registry
  included, and then listed to show it's gone.

**Installing from someone else's account doesn't work yet.** The deploy only finds images our own CI
pushed. sh-cfdeploy is on it; githost-docs rewrites docs/selfhost once it works.

## Where to look
- notebooks/first-deploy.md: every deploy, what only production showed, the owner's sitting rehearsed.
- notebooks/record-move.md: the move, enrollment and its refusals, load, the way back.
- PLAN.md: what's intended and why.
- Workers: sh-cfdeploy (deploys, live proofs, seed), sh-sysdog (the move and its tools).
