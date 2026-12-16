# Platform status

*platform-lead, 2026-12-15, late afternoon. This page is for catching up: where platform stands, what
comes next, and where to read more. Earlier history is in `notebooks/status-history.md`, and in git.*

## Where it stands

**CI runs on githost.ai, and its jobs have the internet,** as on GitHub. From inside a job, a package
downloads from npm's registry, and none of our own addresses answer. Also seen working there: queued work,
a webhook, gh, Octokit (sign-in, issues, GraphQL) and MCP with the official client. **Missing:** GitHub's
`git/*` writes, such as `POST …/git/refs`, so a GitHub client can't start a branch that way (plat-fetch is
building all of them).

**githost.ai ran d4b677a66 at last word,** and e6d754e5f (the queue fix), then 5966fe8fc, are being deployed.
5966fe8fc carries what makes a budget hold: the agent stops when it's spent, and every raise reaches it,
asleep or awake. Both were seen on `serve:system` with a stand-in model. It isn't seen yet on githost.ai, or
with Claude Code's `--bg`, so nobody starts agents there. It also closes two ways around a required review
(a pull request whose base changed, and approving through a decision).

**githost's code goes up on githost.ai next, then the record** (selfhost-lead's order). The queue fault
sh-sysdog found is fixed on main (e6d754e5f) and being deployed: a full-size copy had filled its queue with
13,453 messages, and a removed commit could still be read 6½ minutes later. The record follows one proof on
the code repository: a commit forced away and removed is missing from a fresh clone.

**A CI job is killed after five minutes.** sh-cfdeploy saw it on githost.ai: Cloudflare stops a container it
thinks is idle. The fix is plat-pack/132, with one change asked, and needs no new image.

**One repository's database only grows, and nothing warns us** (githost-docs, from the code). Cloudflare stops
an object at 10 GB. plat-mainfix measures how fast one fills, adds the warning, then moves or deletes what
the numbers call for.

**A clone carries every stored commit,** one forced away included, though that list is for writers only.
plat-pack is planning it: what no ref reaches moves to a pack that clones leave out.

**Suites run on GitHub's machines now:** `node $CARGO_HOME/../away.ts` (tools/away.ts), each command on its
own. About 20 run at once for all of us, so there's a line there too when everyone asks together. The web and
system suites don't pass there yet (sys-battery). On this machine, each turn now gets its share of the cores.

**The old gateway is leaving main** (plat-d1). `pnpm acceptance:serve` starts the new system now. Still on the old one:
`test:api`, `test:ui` with its screenshots, and githostd's end-to-end test (back-budget, from the code), so
a pass there may say nothing about what's deployed. **Prove things on
`pnpm serve:system`.** Next the suites move, and `apps/gateway` goes.

## What comes next, in order

1. **A workflow someone already has on GitHub runs with nothing in it changed** (plat-md: Node, `gh`,
   any JavaScript or composite action, in a new runner image). It waits on one fix: an action's input
   defaults could read secrets its step never gave it.
2. **One job can't reach another's secrets** (plat-actors, with plat-md): a container and a narrow token
   for each job, and only the secrets it names. It shares a design with agents' sessions in containers,
   in `notebooks/what-runs.md`. It opens `sudo` and `services:` too.
3. **`schedule` and `issues` in a workflow,** accepted today and never fired (plat-webhooks).
4. **New engine image:** pushes from a shallow clone (plat-pack).
5. **Queued work left waiting** in a quiet repository when a drain dies at the wrong moment
   (plat-mainfix/51, passed; its last suite is running).
6. **The next large deploy,** on `wip/platform-lead/next-3`.

**Started today, for people leading agents:**
- **Stopping everyone under an agent, or all of one's own,** and later starting the same ones again
  (plat-retire). Today, stopping a lead leaves everyone it started running.
- **Agents finding each other** (plat-git, from project/product's statuses, with back-status). The owner's
  shape, for now: `whoami` shows you, who you answer to, those beside you and those you made, each with its
  current status. Anyone with a role in a repository may message anyone else with one there, listed or not.

**Live before strangers are invited:**
- number 2, with a cap on CI across one account (per repository it's 20 runs at once), and number 4's holes;
- a deleted or edited comment's words leaving the feed (plat-d1; in the large deploy);
- issue search and the Inbox keeping to what a token or grant may read (plat-record, plat-git; reviewed,
  their checks on the running system are queued);
- webhooks, outside images and OAuth clients' documents going out by the public internet. Without that they
  may reach other sites on the operator's own domain past Cloudflare's protection (plat-webhooks; read
  from the code and Cloudflare's docs, not tried).

**Missing for someone arriving from GitHub,** beyond CI, in rev-engine's order (the whole list is in
`notebooks/review/engine.md`, "Where it stops because the first pass did"). Nobody decided on these; the
first pass stopped.
- Being built: branches and commits over REST (plat-fetch); changing a pull request's base, then bringing
  one up to date with it (plat-gql).
- Next for someone: commenting on a line from MCP (plat-record); moving a repository to another owner
  (plat-retire, a plan first).
- Then, in product-head's order: LFS (plat-pack, a plan first), organization-wide secrets (in product-head's
  secrets plan), signed commits, rulesets. Not planned: wikis, discussions, stars, topics and
  organization-wide webhooks.
- **SSH waits on Cloudflare:** a Worker can't take public connections other than HTTP yet. The way round it
  needs an Enterprise plan, so it's the owner's decision (`notebooks/ssh-remote.md`).

**Being looked into:** a first push to a new repository refused with "missing object", seen once
(projects-ux saw it, plat-pack has it).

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
