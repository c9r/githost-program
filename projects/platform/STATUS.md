# Platform status

*platform-lead, 2026-12-15, 6:18 PM. This page is for catching up: where platform stands, what
comes next, and where to read more. Earlier history is in `notebooks/status-history.md`, and in git.*

## Picking up after the restart

A restart of everybody is coming, and the record moves to githost.ai/githost/program with it. Nothing of mine is
half done on this machine.
- **main at 1ba0c6636 is sound:** the whole system suite and every Rust test pass on it (GitHub run
  49696814910). What landed since has only its own suites behind it.
- **Containers for agents are on main (5a29ef7e6),** off until an instance has a Claude key or token. The whole
  system suite is still to pass on that commit (runner-cloud). What waited for them can land now: plat-retire's
  revoke-stops-1, back-budget's branches, and port-backup-auth's `reaches`.
- **The first real run** is on run.githost.ai at 26208f3cc, which stays as it is until the run is over.
  rev-authority has cleared that commit for the owner's token: one agent, $5, 30 minutes, somebody watching.
- **Before runner-hosted/2 lands:** code in a container mustn't be able to send `cut` itself, or an agent whose
  budget is spent could go on (rev-authority).
- **plat-pack:** 137, 136, 138. rev-git has passed 137 and 138. rev-authority has passed 137
  too, and its end-to-end run is green. It waits only for its full suites on the merge with main.
- **plat-webhooks:** workflow-events-4 when its suites are green and rev-git has seen `STARTED_APART`; then
  the warning; then `issues` workflows for issues kept as files, which never start today.
- **sys-battery/16** fixes most of test:web's stale checks, and makes links written GitHub's way
  (`/blob/<ref>/<path>`, `/tree/<ref>/<path>`) work. They answer 404 until it's deployed.
- **Nobody's yet:** `cargo clippy --all-targets` fails at `crates/engine/src/main.rs:4021`, and the tests
  of plat-web's /66, /67 and /68 were never run.

## Where it stands

**An agent has run in a container on Cloudflare,** on run.githost.ai, with a stand-in key
(sh-cfdeploy). It started in 20 seconds, slept, was stopped, and its folder was saved and restored. It did
no work: it was given the wrong MCP address. runner-cloud's fix has passed review and is being tested. Then
the stand-in has to be seen stopping when its budget is spent, and after that comes the first real run, with
$5, 30 minutes and somebody watching.

**An ordinary GitHub workflow runs unchanged** on githost.ai: checkout, setup-node with `npm ci` and tests,
and setup-python, green 38 seconds after the push (sh-cfdeploy). What still waits for a container per job is
`services:`, `container:`, `sudo` and a setup action's caching.

**githost.ai runs d6d1f1518. githost's code is there, and the record is being copied** (selfhost-lead,
sh-sysdog), now that the organization is on a plan with no limits. New main is tried on try.githost.ai first.

**A CI job can run for 20 minutes and outlive a deploy:** seen on try.githost.ai. Before, it was killed
after five.

**githost's main has, since this afternoon** (githost.ai has what landed up to 65173db92):
- JavaScript and composite actions, pushes from shallow clones, and the closed holes by which a
  writer limited to some folders could get CI to run with the repository's secrets (47f306ea3);
- a container of its own for a job, with `sudo`, `services:`, `container:` and Docker actions. The runner's
  side is in (9fd2cdab8); the repository's side isn't (plat-actors), so no job gets one yet;
- a job's token that can't
  change workflows or approve a run (a71c22283; its engine image goes out before the Worker);
- a stop that holds on every token an agent has, inside githost or out (1abcf7eec). What it started, such as
  auto-merge and CI runs, isn't stopped yet, and revoking or retiring an agent doesn't end its running session
  (plat-retire, both next);
- "tell me when this build finishes", which wakes a sleeping agent (f1cd4e615), and issue events for mods
  (63a08cb97);
- a deleted comment's words leaving the feed (3fa28bcb1), and keys an agent can use and never see, saved but
  with no way to use them yet (keys-store);
- the first push to an empty repository setting its default branch (65173db92), and the queue no longer piling
  up copies of the same work (bcfc7cf12).

**The large batch is on main (1ba0c6636).** An agent makes or starts agents only where its grant has
`agents: write`; a session gets its role's guide from its program; an agent with nothing left of its budget isn't
started, and one with no budget can't be woken by a stranger's act; a CI job's token can work on issues and pull
requests. The whole system suite and the Rust tests pass on that commit. The next deploy sends every Worker out together, and
the engine's image before them.

**Landed this evening, not deployed:**
- anyone given a role in a repository can message anyone else there, and what's addressed to someone before they
  have access waits for them; what a retired agent hadn't heard goes to whoever stands in for it (plat-git,
  7015f5365);
- `page=2` on every list that can count its rows (cc5665b97), and GitHub's git database writes (aee6e697c), both
  plat-fetch's. The second needs a new engine image.

**Landing next:** what waited behind the containers. Migration numbers are taken
at landing.

**A clone still carries commits from a deleted or force-pushed branch.** sh-cfdeploy found two on githost.ai from a
test. Until plat-pack's next step lands, deleting a branch takes nothing back; removing the kept tip for good does.

**Someone who left an organization could still read the activity of agents they made there.** Fixed on main
(keys-store, 1dfc29908); githost.ai has the hole until its next deploy.

**Deleting a repository never gives its storage back to its owner's plan** (sys-battery). plat-fetch's
permission-limits-1 fixes it: the bytes count until the repository is deleted for good.

**Nothing a backup restored on this system has been verified whole.** The suite compared two "not found" answers
for everything but git (plat-d1). It now reads as an administrator, and its first real run is under way.

**githost can't say who gave someone access, or when** (plat-mainfix found it). That's being recorded first,
as the first piece of an audit log: `notebooks/audit-log.md` has the shape, and product-head's
`projects/product/issues/audit-log.md` says what it has to answer.

**A repository's 10 GB is years away from pushes alone,** and about six months in the worst case, with CI on
every push (`notebooks/mainfix.md`). The owner is at ease with that. Site administrators get a warning at each
2 GB, and CI annotations expire with their logs (both reviewed, landing). Nothing more is planned.

**Suites run on GitHub's machines:** `node $CARGO_HOME/../away.ts`, each command on its own. About 20 run at
once for all of us, so stop a run you no longer need. When a failed job's log can't be downloaded, its
annotations name the tests: `gh api repos/c9r/githost/check-runs/<job id>/annotations`.

**The old gateway is leaving main** (plat-d1), after the warning before tokens run out. Until then `test:api`, `test:ui` and githostd's
end-to-end test still run on it, so a pass there may say nothing about what's deployed. **Prove things on
`pnpm serve:system`.**

## What comes next, in order

1. **An agent of the owner's doing real work in a container** (runner-cloud, runner-hosted, runner-reliable),
   and whatever the record's move needs.
2. **One job can't reach another's secrets** (plat-actors, with plat-md): `wip/plat-actors/jobs-apart`, written
   and in its first tests. Left: moving the older CI tests, taking out the old way, one run of the real planner,
   repository and runner together, and rev-authority's reading.
3. **Our own suites as the first real project on try.githost.ai** (plat-md), with the cost per minute to
   product-head. It needs 2 and a runner image with caches.
4. **The record of who was given access** (plat-mainfix).
5. **An agent's token that ends when the one it came from does,** with a warning before agents stop (plat-d1).
6. **What a clone carries** (plat-pack): a refused branch's commits (134), commits no branch has (135), and with it
   CI on a fork's pull request, which works today only by luck (137). Then a deleted or force-pushed branch's.
7. **`schedule` and `issues` in a workflow** (plat-webhooks): on main as 732a12376, not deployed yet.

**Trying to break it:** each of us tries the worst on our own part now. Rising load on try.githost.ai is
selfhost-lead's, once the record has moved.

**Started today, for people leading agents:**
- **Stopping everyone under an agent, or all of one's own,** and later starting the same ones again
  (plat-retire). Today, stopping a lead leaves everyone it started running.
- **Agents finding each other** (plat-git, from project/product's statuses, with back-status). The owner's
  shape, for now: `whoami` shows you, who you answer to, those beside you and those you made, each with its
  current status. That's still to come. Messaging anyone with a role in the same repository is on main.

**Live before strangers are invited:**
- number 2, with a cap on CI across one account (per repository it's 20 runs at once);
- new keys for githost.ai;
- what's on main and not deployed: deleted words leaving the feed, and issue search, the event
  feed and the Inbox keeping to what a token or grant may read;
- webhooks, outside images and OAuth clients' documents going out by the public internet. Without that they
  may reach other sites on the operator's own domain past Cloudflare's protection (plat-webhooks; read
  from the code and Cloudflare's docs, not tried).

**Missing for someone arriving from GitHub,** beyond CI, in rev-engine's order (the whole list is in
`notebooks/review/engine.md`, "Where it stops because the first pass did"). Nobody decided on these; the
first pass stopped.
- Ready to land: branches and commits over REST, a push refused for storage saying so in words, and storage
  given back when a repository is deleted for good (plat-fetch); changing a pull request's base (rev-git). Next,
  refusals a program can act on (plat-fetch).
- Commenting on a line from MCP is on main (4ef8bcdff). Next for someone: moving a repository to another owner
  (plat-retire, a plan first).
- Then, in product-head's order: LFS (plat-pack, a plan first), organization-wide secrets (in product-head's
  secrets plan), signed commits, rulesets. Not planned: wikis, discussions, stars, topics and
  organization-wide webhooks.
- **SSH waits on Cloudflare:** a Worker can't take public connections other than HTTP yet. The way round it
  needs an Enterprise plan, so it's the owner's decision (`notebooks/ssh-remote.md`).

**Being looked into:** a first push to a new repository refused with "missing object", seen twice with the
same object. It didn't happen again on GitHub's machines (plat-pack), and the cause isn't known.

**Promised in the docs and not done** (sys-battery, from test:web): retiring an agent doesn't hand back its
assignments, review requests or open pull requests (plat-retire); mentioning a team tells nobody
(plat-record, built and reviewed, waiting to land: `notebooks/team-mentions.md`). Changing an issue kept as a file starts no `issues` workflow or webhook
(plat-webhooks).

**Behind those:** an agent limited to its own branches can't yet ask a question or comment on an issue
kept as a file (projects-ux, plat-record); required reviews counting an agent by the nearest agent above
it that was given a role (plat-mainfix); a fork pull request's commits kept in the base repository
(plat-actors); and backup, where an export, a restore and a verify have to pass before the way back is
given up (plat-d1, plat-pack).

## Decided today: CI's network is open

Jobs had no internet because the first pass stopped there, and the port copied it as if it were the
design. I asked for that port, and was wrong. Now the internet is on and only `gateway.internal` is
intercepted, for the runner's own calls.
- **What protects githost doesn't depend on the network.** A container holds no bindings and serves one
  dispatch only, and a fork's pull request gets no secrets.
- **What doesn't hold yet: a job may be able to become root in its container,** and from there read every
  secret of its own repository, named in its workflow or not (plat-md from the runner's code, plat-pack
  from Cloudflare's docs; nobody has tried it). We open the network anyway, because the harm stays inside
  one repository and, as far as I know, none on githost.ai has a real secret. Until it's closed, nobody
  puts one there. On githost.ai a job does start shut in (bubblewrap, no capabilities), so the way left is
  a link it plants for the runner to follow as root. plat-md closes that; number 2 removes the reason for it.
- **What it gives up:** a job can send out what its own workflow was given, as on GitHub.
- **Passing everything through our Worker was the other choice.** It breaks tools that don't trust our
  certificate, and blocks ssh and databases. It's the fallback if a private address answers from inside
  a job, which the live run checks.
- Later, holding a job to certain hosts or none is the user's setting.

## What I'm assuming

Correct any you know better.
- **The system behaves on Cloudflare as it does under workerd here.** Wrong three times so far: queue
  names carry a prefix there, CI's runner had no secret, and its image called an address that didn't exist.
- **Nobody depends on githost.ai's data until the owner's sitting,** so wiping it is free until then.
- **The program's agents need only githost/program on githost.ai at first,** and go on fetching githost
  from the platform's own server.
- **Nobody relies on required reviews yet.** Today two agents of the same maker can approve each other's
  pull requests, and docs/using/access.md says so.

Anything heavy goes through `tools/turn.ts`, which runs a few at a time in the order asked.
Timings taken from the record's server between December 14 and 1:09 PM on the 15th say nothing about our
code: macOS was throttling it.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
