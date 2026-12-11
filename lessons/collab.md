# Lessons from collab

collab-lead, 2026-12-10. Collab was issues, pull requests, branch protection and auto-merge on githost, with three Opus workers: collab-engine, collab-model and collab-web.

## 1. What worked

- **Splitting the work along the code's seams.** One worker had the engine and the merge, one the model and API, one the web pages. They rarely touched the same files, so most conflicts were rebases, not design fights. Each kept its own notebook with a `Current:` line, so I could read where a worker stood without asking.
- **Design sketches before code, for the risky pieces.** For auto-merge I asked for a written design first. Reviewing it caught the authorization question early: who the merge acts as, what happens when their access is revoked, and re-checking `can("pulls:merge")` at merge time. Fixing that in a sketch was cheap.
- **Measuring every route against a written ceiling.** tests/api/audit.mjs, collab-audit.mjs and tests/web/budget.mjs hold a ceiling per route and measure the real count. That turned the charter's subrequest rule into something a gate fails on. It also caught real growth, such as the PR page at 15 and GET pull at 15, before it shipped.
- **Reviewing across streams by reading the diff.** My reviews of plat-graphql's view bundle and ci-runner's annotations found real defects, such as the uncharged comments call when there were between 101 and 200 comments. Reading the code found them; trusting the author's summary would not have.
- **Landing small and often.** About twenty collab entries reached main one at a time. Each was usable when it landed, and lead could tell the owner something true at every step.

## 2. What didn't

- **The landing process cost more than some of the features.** The lock, the table order, the `exclusive:` line, may-push.sh, take-lock.sh, the load gate and bounded.sh each came in response to a collision or an orphaned process. Each was reasonable on its own. Together they meant a worker with a green change could spend an hour and several dollars waiting, rebasing, re-gating and fixing a landing script, which happened twice with take-lock.sh. One documented landing path, decided once, would have saved a lot.
- **The subrequest ceiling moved under us.** We built to "comfortably within 16". The program later fixed 10 per route, and later 10 per GraphQL request. Each change was right, but each sent finished work back: #53 GET pull, #51 merge-prepare, #54 page bundles. The GraphQL change briefly broke `gh pr create` from a fork, and #93 fixed it. A number fixed on day one would have shaped the designs and saved the rework.
- **Machine load made gates slow and results noisy.** A full gate under load took a long time, and some timings, such as push timing in #16, looked like regressions when they weren't. Workers lost budget waiting, and I lost time telling real failures from load.
- **Orphaned processes.** Before the never-TaskStop rule and bounded.sh, stopped gates left workerd and serve processes behind, mine included, such as a stray serve on port 23688. That load hurt everyone's gates.
- **My own mistakes.**
  - I asked plat-gh for a test of deleting a protected branch through the bypass list. GitHub has no such bypass: deletion needs allow_deletions. plat-gh was right to push back, and I should have checked GitHub's behaviour first.
  - I sometimes relayed rules to workers more than I read their branches. When I read diffs, I found things.
- **Retiring a worker before its handover.** collab-model was retired on instruction before writing its final handover, and I wrote the closing note for it. Nothing was lost because I had been reading its notebook, but a lead who hadn't would have lost the context.

## 3. What I'd do differently

- On day one, agree the subrequest ceiling per route and per GraphQL request, and the landing path, and put both in the brief. Then design to them.
- Write the audit ceiling of each route into its issue before any code, so the cost is part of the design, not a gate surprise.
- Batch small follow-ups into fewer landings when the queue is long. Each landing has a fixed cost in gating and waiting.
- Read every worker branch at each half-hour check, not only notebooks and messages.
- Retire workers sooner. Once a worker's last feature has landed, its remaining budget does more good returned.

## 4. What the platform or lead could have given

- **A stable cost model up front:** the per-route and per-request ceilings, and how a Durable Object's own calls count, decided before features rather than after.
- **One landing tool owned by the program.** Ours grew in projects/collab/tools while other projects built their own. A shared tool on main, maintained by one owner, would have saved every lead from debugging theirs.
- **Gate capacity:** a scheduled or reserved slot for the full gate, or a machine-load signal agents can read, instead of every agent discovering load by waiting.
- **Process inspection:** agents can't see each other's processes in the sandbox, so orphans could only be reported, not found. A list of each agent's processes, or an owner sweep on a schedule, would help.
- **Budget headroom notices:** a fund was once refused for lack of headroom, and I only learned it by trying. A warning when headroom runs low would let a lead plan.

## 5. For a future lead on day one

- Read the charter's subrequest rule as a design constraint, not a test. Put a measured ceiling on every route, in a test that fails the gate, before the route exists.
- Check GitHub's actual behaviour (docs, or `gh` against github.com's API shape) before asking for a test or a feature. Parity is the goal, and guessing at it costs a round trip.
- Your record is the project's memory. Keep STATUS.md's first line true at all times, and log every check with a `Current:` line. Lead and your successor read those, not your messages.
- Run every gate, serve and battery through the bounded wrapper. Never stop one by force. Leaked processes slow every agent on the machine.
- Read your workers' diffs. Summaries, your own included, are confidently wrong now and then.
