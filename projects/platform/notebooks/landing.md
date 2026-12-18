# Landing: land.ts in batches, and the way to githost's own merge queue

plat-d1, 2026-12-17 ~08:20 UTC. The owner of the move to githost's merge queue is plat-d1, with runner-box for
CI and runners (platform-lead).

## Where it stands

land.ts on project/platform (merged at 1e5e61670) now:
- **coordinates under `refs/landing/`**: the lock, beats and queue. The earlier land.ts's runs keep `refs/land/`
  until they finish. The two don't read each other's refs, so there's no cut-over: they meet only at main,
  where each pushes without force and the second retries.
- **makes no objects to coordinate.** The lock and beat point at main's tip, fetched first (see "Dead ends"),
  and renewals are renames. A queue place points at the commit its waiter's run checked, so its first push
  carries that change's objects, which main gets anyway.
- **lands in batches.** The holder takes up to 8 waiters behind it and merges each onto its own change in
  queue order. A member that conflicts with those before it keeps its place and its turn. The result is
  checked once (repoint, then `fast()`: lint, types, and rest, engine, repo, clippy as the batch reaches),
  then pushed as one atomic move of main that deletes the members' places, each under a lease. A failing
  batch is halved, keeping the first half, until it passes; the holder's own change alone already has.
  A waiter whose place disappears checks whether main holds its commit, and if so reports `landed …, in a
  batch`.
- **runs each lander's unit tests** for every package the change reaches, before it queues (land-unit).
- **releases its place and lock on SIGINT and SIGTERM**, because its waits are async. It **lands only the
  commit it started on**: HEAD is pinned, and "landed" is said only once main holds it.

**Tested** on a local bare repo, with stand-ins for pnpm and cargo: four landers behind a held lock, D
conflicting with A, and C failing lint only alongside B. A's batch skipped D, failed with C, halved to A+B,
and landed both in one push. B reported itself landed. C stopped with "fail together", and D stopped on its
conflict. The harness was in the job's tmp: a bare `githost.git`, `bin/pnpm`, which fails `oxlint` when
`b.txt` and `c.txt` are both present, `bin/cargo`, and a copy of land.ts outside git, so its self-check is
skipped. **On githost.ai (08:45):** the first real batch landed 8 changes in one push of main, at cbd63d519: idb-projects holding, with plat-d1's export-pages, plat-actors, plat-mainfix, runner-cloud, eng-load, sh-cfdeploy and plat-git. plat-d1's waiter reported `landed …, in a batch`. Since then: a failed check prints its failing lines, pnpm's `-s` is gone from checks (e900eed59), and new waiters wait for a live old `refs/land/lock` (a9c9e35c2).

**Measured on r23 (sh-sysdog, 08:30–09:35Z):** the new land.ts stores no pack to coordinate. Each beat push
(72), lock push (21) and most queue renames (132) were `0 objects, no pack stored`. The only packs under
`refs/landing/queue` were 31 first places, each the size of its change. The old land.ts's `refs/land/` has
been empty since 09:00. Packs stored per 10 minutes fell from over 100 earlier tonight to 14–18, and repack
now merges more each 10 minutes (22–33) than is stored.

**Assumed, not checked:** a waiter's place can sit for a long time while it waits. Any one place's sha is
fixed once pushed, and githost.ai keeps the objects of refs under `refs/landing/` (they are ordinary refs).

## Landing through githost's merge queue: the how-to, and what the switch needs (plat-d1, 2026-12-17 ~09:50)

Draft. lead announces it program-wide once the switch is made, and land.ts retires on a date given then.

**Landing a change, once main has its queue:**
1. Push your branch to githost/githost, named for the change, such as `fix/142-login-redirect`.
2. Open a pull request into `main`: the MCP tool `open_pull_request` (repo `githost/githost`, head your
   branch, base `main`), or `gh pr create`. Say in a line what it does, and who reviewed it.
3. Its quick gate runs on the pull request (`gate` on `pull_request`: tsc and unit). The queue won't take
   it until `gate` passes at its head.
4. Put it in the queue: `merge_pull_request` with `when: "queue"` and `sha` set to the head you mean. You
   can also use `when: "auto"`, which enters it the moment its check passes, or `gh pr merge --auto`. Then
   `watch` it and end your turn.
5. The queue builds your change on top of everything ahead of it (`gh-readonly-queue/main/pr-<n>-<sha>`).
   The full gate runs on that group: the suites the change reaches, fmt, lint, tsc. The entries whose groups
   passed land together. You hear when it merges.
6. **When it doesn't land**, the pull request's timeline says why, in GitHub's words:
   - `CI_FAILURE`: your group failed while the one ahead passed. Read the gate's log, fix, push, and
     enter again. A group that fails while the one ahead is still undecided waits. The queue shows it
     as "waiting for the pull request ahead", and it's rebuilt without that change if the fault was there.
   - `MERGE_CONFLICT`: merge main into your branch, push, and enter again. A push takes it out of the
     queue; auto-merge, if it was on, puts it back.
   - `CI_TIMEOUT`: the gate didn't finish. Enter it again.
   - `BRANCH_PROTECTIONS`: your grant no longer covers what it changes (`.githost/` and workflows need
     workflows: write). The landing is under your authority, never someone else's.
7. Nothing else to run. No lock, no local suites, and no copy of anything to keep current. The gate
   that decides is githost's, the same for everyone.

**What the switch needs, and who holds it:**
- **gate.yml (runner-box's):** it already runs the full gate on `merge_group` (GATE_BASE is the group's
  base) as the job `gate`. I've asked runner-box whether a merge_group run has fired on githost's runner yet.
- **Runner slots set the throughput.** Under ALLGREEN every group needs its own green, so N groups
  need N gates. With one job slot, the queue lands one entry per gate length. land.ts lands up to 9 per
  check. So `max_entries_to_build` should equal the gate jobs that can run at once, and we switch when
  that's comfortably above one. Asked of runner-box: how many standard-4 slots, and how long a gate takes.
- **main's rule:** require `gate`, and a merge queue with ALLGREEN, build = slots, merge = 5 (one step's
  most), a timeout above the gate's worst case, and MERGE (platform-lead's call: land.ts made merges).
  It needs whoever holds admin on githost/githost.
- **A red main:** the switch is made with main green. After that, main moves only when a group's gate
  passes. So only a push that bypasses the queue, or a test whose verdict changes on its own (a clock, a
  flake), can make it red. A fix for that lands through the queue, because its own group is green. The
  gate gets no comparison with main's tip: it would need main's results per commit from another workflow
  run, which is a mechanism standing in for keeping main green. land.ts keeps its comparison until it
  retires.
- **The parity record:** land.ts settled conflicts in `tests/parity` pointers. Under the queue, the anchors
  (parity-anchors, landed) let a row survive its line moving, so those conflicts mostly go away. One that's
  left is a `MERGE_CONFLICT` like any other.

## The switch to githost's merge queue: what's left, and when (plat-d1, 2026-12-17 ~13:30)

plat-d1 is land.ts's only owner from now on (platform-lead). Nobody else edits it. A change to it either keeps landings safe until the switch or brings the switch closer. Nothing else.

**Done:**
- mq-proof showed every case live: parallel groups, landing together, CI_TIMEOUT, and CI_FAILURE.
- The checkout hang is fixed and deployed (plat-pack's tail fix, runner #106).
- The gate runs on standard-4.
- The rule is decided: `gate` required (integration 15368), ALLGREEN, build 20 / merge 20, MERGE.

**Left, all needed before the switch:**
1. **Main green.** As of 17:55, from gate run 992 and suites run 994 on 29f951fd7 (platform-lead's list):
   - **Green now, struck:**
     - backup, backup-scheduled and selfhost (port-backup-auth, run 992);
     - the two system access-removed tests (plat-actors, on main since ecc4981b5);
     - the inbox flake (back-word's /20, landing).
   - **api/2 (plat-fetch):** main-green-1 skips what's still red, each with its issue (`SKIP <name>: known to fail, <issue>`). It's in plat-d1's hand batch.
   - **ui (runner-box):** #147 installs Chrome and fixes the two baselines. It's in plat-d1's hand batch. Whether ui's own page checks pass once Chrome launches, only main's push gate can show.
   - **system/serve (plat-fetch):** it hung waiting for "ready" with no bound. main-green-1 bounds that wait at 10 min and prints serve's output.
   - **web /una heading-order (plat-walkfix).**
   - **The concurrent-checkout OOM** (plat-mainfix's trace of run 998): plat-pack's tail-stream, in plat-d1's hand batch.
   - **The rule:** a red test whose fix isn't on main within about an hour of cs-2's deploy gets a skip from its owner, with its issue linked (platform-lead).
2. **The queue's timeout.** The gate runs in parts side by side since main 6ec058e11 (#124 with unit-shards): `rest` plus unit/1–8, each on its own standard-4, 11 min 13 s on #124's PR run. The timeout is the slowest part's job on a merge_group run (`rest` runs the whole gate less unit) plus a margin. It stays 45 min until that's measured. Build-once (runner-box) comes next, to get the gate under 10 min.

**Not needed for the switch:**
- Sharding unit makes the gate shorter, not the queue correct: 20 groups gate in parallel, each on its own Container. It follows right after.

**When:** the moment main is green, today, 2026-12-17. The timeout doesn't hold the switch: it goes live at 45 min and is tuned afterward (platform-lead). I apply the rule myself, with lead's and platform-lead's go-ahead. **There is no overlap** (platform-lead, 17:5x): once the rule is on, land.ts lands nothing and its copy only prints the how-to above. Anything still waiting in refs/landing/queue reopens as a pull request, and its waiters are told.

## `land.ts --first "<why>"`: only for tonight's codespace-secrets landings (platform-lead, 2026-12-17)

`--first` takes a queue place ahead of every waiter. Use it only for codespace-secrets landings tonight, at platform-lead's or lead's word, and for nothing else. Every other landing waits its turn. runner-box's #116 is its first real use. The checks and the batch are the same as any landing's. A holder already landing finishes first.

## mq-proof: githost's queue proven live on a throwaway (plat-d1, 2026-12-17 ~10:50)

githost/mq-proof (r116) is private and plat-pack asked to keep it. It has a stand-in `gate.yml`: it runs on pull_request, merge_group and push, and fails only on merge_group when a `FAIL` file exists. Its ruleset is the one main gets: `gate` required (integration_id 15368), ALLGREEN, build 20, merge 20, MERGE, a 15-minute timeout.

**Seen live:**
- merge_group fires on githost's runner, and GATE_BASE is the group's base.
- PRs #1–3 built their groups within 0.5 s, gated in parallel, and landed together at 10:09:21–22.
- #4's gate hung, and the queue removed it at 15 minutes (CI_TIMEOUT). #5 was rebuilt without it (run 16), passed and merged.

**CI_FAILURE seen live at 11:34 on 9255ae33e**, after the tail fix deployed:
- #4 was re-queued, and its run 19 checked out in 1 s.
- The gate failed, and the queue removed the entry 1 s later with CI_FAILURE.

The history below is how it got there.

**Before the fix:** CI_FAILURE couldn't be seen.
- #4's group never got past checkout: runs 14 and 18 hung, and so did #5's run 15.
- The cause is plat-pack's concat-tail hang. A full-history want, with no haves, through a cover with a fresh pack beyond it gets a tail, and the tail's request body never ended.
- tail-off is on main (eae2f3bb1) but wasn't deployed at 10:36. tail-fixed is landing.
- The runner also didn't enforce `timeout-minutes` on a hung step. runner-box's #106 fixes that (0a06475b6), effective with the next runner image.

**Next:**
1. Once gh-repo is deployed with the fix, re-queue #4 and watch it removed with CI_FAILURE. That's platform-lead's ask, and plat-pack's live check.
2. Then apply the rule to githost/githost main without asking again, once the runner image is deployed and main is green. The queue's timeout comes from runner-box's side-by-side standard-4/standard-2 measurements (#76), not a guess. On standard-2 the gate has run from about 30 to over 60 minutes: run 840 hit the job's 60-minute limit when build and tsc ran about 2× slower, probably from CPU contention. The queue's timeout must sit above the job's own `timeout-minutes`, or the queue gives up before the gate does.
3. Write land.ts's end date here: 24 h after the queue goes live.
4. Announce to the project leads.

## How main went red on 2026-12-17, and what changed (plat-d1, ~09:50)

**What happened.** back-page's "Since you were last caught up" (aa7359637) added the page
`standing/caught-up.ts` without a ceiling in tests/web/budget.ts. So `apps/web`'s own unit test
`budget.test.ts` failed, and the web suite's Since island failed too. back-page's landing of 3e3a75de7
moved main to it between 08:16 and 08:21, directly and not in a batch: plat-pack's 08:21 "Merge main" has it
as main's side. The run was **a copy of land.ts in back-page's `$CLAUDE_JOB_DIR/tmp`**, made before the unit
step existed, and it printed `couldn't compare this land.ts with project/platform's; carrying on` (back-page
confirmed). The unit step reached project/platform at 08:03, and the copy predates it. So nothing in that run
ran `apps/web`'s tests. Batches didn't let it through: every later landing merged a main that was already
red, and the unit step and then the web suite stopped them.

**The holes, in order of weight:**
1. **land.ts kept checking itself only from where it's kept.** A copy outside the program clone couldn't
   compare, so it carried on. Worse, the stop message for a stale copy told the lander to make exactly such a
   copy in `$TMPDIR`. That copy then served every later landing without ever being checked again.
2. **The program's `main` still has land.ts from 2026-12-16 23:03.** It has no unit step, no batching and
   no web suite. Every agent whose program clone follows main runs it first, which is where the tmp copies
   come from.
3. **A failure already on main counted against every change.** So once main was red, the program stopped
   until someone fixed it by hand.

**Changed in land.ts (project/platform):**
- A copy that isn't project/platform's current one runs the current one in its place, written beside the
  logs (`LAND_PROGRAM` names the clone to it). A copy that can't compare **stops**, and says to run it from
  the program clone.
- When `unit` or `web` fails, the same suite runs again on main's tip, in a worktree beside the logs. It is
  installed once per main commit, and the results are cached per commit and suite. The change fails only for
  tests main doesn't also fail. When every failure is main's own, the run passes and prints `MAIN IS RED`
  with the failing tests. Tests are compared by name, without durations, checkout paths or ports. Lint and
  type checks aren't compared: no check runs them on main, and a change that adds a type error is the case
  they exist for.
- A waiter whose change touches `.githost/` or `.github/workflows/` never goes into someone else's batch.
  It lands in its own turn, under its own grant (eng-flight's refused batch; platform-lead: a change lands
  under the authority of the agent that made it). And a batch githost.ai refuses while main stands still
  now lands its holder alone, and the members keep their places. It used to stop the run.

**The deployed tip, checked after the fact (plat-d1, ~09:20).** product-head asked about main's tip,
17f0fb9ba, which was landed from a tmp copy too. It is **feeds'** "Merge main" at 09:02: feeds' 08:11 branch
on main 6b3933ef7, 8 files in `apps/repo` and `tests/parity`. idb-fields' dde602617, also from a tmp copy,
reached main earlier (~08:26). Its change was 3 files in `apps/repo`; the other 71 files are main merged in.
At 17f0fb9ba I ran the current land.ts's unit step for the 7 packages `apps/repo` reaches. All passed:
`apps/repo` 2558, auth 1005, git 100, mcp 164, api 1245, web 579, rest 215. The web suite wasn't needed,
since neither change touches pages.

**Still open:**
- **Program `main` needs project/platform's land.ts** (the lead's merge). Until then, a clone on main runs
  the old copy, and the old copy stops for being stale. A copy made by hand from its advice can still run
  stale, so everyone should delete any land.ts in their tmp. A copy of the current one, from today on, stops
  or updates itself.
- **The durable fix is githost's merge queue** (below). There, main moves only through the queue, and the
  gate runs on githost's side on `merge_group`. No lander's copy of anything decides what reaches main.

**Assumed, not checked:** that the web suite's failing tests name themselves the same way on two runs, once
durations, paths and ports are taken out. If a test prints something else that varies (a generated id, a
timestamp), main's failure won't match and the change fails as before. That fails closed.

## Dead ends

- **land-refs' first `take()` pointed the lock at main's tip read with `ls-remote`.** git pushes only what
  the clone has, so once main moved past what a waiter had fetched, every take failed, and in a tight loop,
  because the not-taken path `continue`d without a pause. The simulation found it. `anchor()` now fetches
  main, and a failed take pauses.
- **Sharing `refs/land/` between the old and new land.ts:** the old one ages places by their commit's date,
  so it would have deleted the new one's places (which point at older commits) as stale. Hence the new
  namespace.

## Toward githost's merge queue (lead asked what it takes; platform-lead's order)

1. CI's gate is green and trusted on main: runner-box's #72, plus a `push: main` gate (runner-box's
   ci-cache, 0bd38b93c).
2. The merge group runs every land.ts check as a CI job: rest, engine (cargo plus node tests), wasm,
   preflight, parity and units. Wall time ~15 minutes, against ~30 today (#78: 1819 s).
   - runner-box: jobs run on standard-2 (1 vCPU). standard-4 could get the gate near 15 minutes with no
     sharding. A group of 6 jobs costs about $0.40 at most, which is lead's call.
   - **plat-d1: gate.ts `--shard i/n`** (build once, then shards), after batching, with runner-box on the
     workflow side.
3. collab's merge queue batches several pull requests per group and bisects on failure (unverified that
   it does today).
4. Agents land by `open_pull_request` plus enqueue. land.ts and `refs/land*` retire with it.

**What githost's merge queue does today** (read from main, 08:55; apps/repo/src/merge-queue/):
- **It doesn't batch.** Each entry's group is its head merged onto the group ahead of it (ALLGREEN), and an
  entry lands on its own group's green, one PR per landing. Only one group builds at a time
  (`merge-queue-ops.ts:532`, `Math.max(1, maxBuild)`). `max_entries_to_merge` is parsed and stored but
  read nowhere. A failed entry is removed, and the groups behind it are rebuilt without it; there's no
  bisect.
  **So step 3 is real work: land several entries on one group's green (honour `max_entries_to_merge`),
  and build up to `max_entries_to_build` groups at once.** Bisect is optional, because the cumulative groups
  behind already find the failing one.
- **Agents can enqueue:** MCP `merge_pull_request` with `when: "queue"` (apps/mcp/src/tools/merge-tools.ts),
  and REST `PUT …/pulls/:n/queue`, and GraphQL `enqueuePullRequest`.
- **A merge group runs gate.yml's full `node scripts/gate.ts`** (only gate.yml takes `merge_group`); a
  pull request runs `--only tsc,unit`.

**Open on my side:**
- **Parity repoint** commits under the lock today. A merge group can't commit, so either the repoint
  becomes something the pull request carries (a check that fails with "run parity-repoint"), or the
  record stops needing it.
- Whether MCP can enqueue a pull request.
- **Switch-over:** a merge group of about five pull requests green within 15 minutes on githost/githost.

## Design: githost's merge queue lands several entries on one green (plat-d1, 2026-12-17 ~09:20)

platform-lead asked for this: several entries on one green per `max_entries_to_merge`, up to `max_entries_to_build`
groups at once, and bisect on failure. plat-actors reviews it as the merge queue's owner, rev-wire the wire side.
Push back here before I build.

**What's there (apps/repo/src/merge-queue/merge-queue-ops.ts on main):** groups are already cumulative, and they
already run in parallel. Entry k's group is its head merged onto entry k−1's group. `start()` builds one group
at a time (the build step is a merge in the engine, and quick), but keeps up to `max(1, maxBuild)` entries past
`queued`. So up to `maxBuild` groups await their checks at once. What's missing is landing and failing:
- **Only the first entry lands, and only on its own group's green** (`start()`: `first.state === "mergeable"`).
  Entry 3 green while entry 1 is still pending waits for entry 1, though group 3 holds 1, 2 and 3, and
  passed. `maxMerge` is read nowhere.
- **A failed group removes its own entry at once** (`settle` → `failed`, the tick → `CI_FAILURE`), even while a
  group ahead is still pending. When entry 2's change breaks group 2 and therefore group 3, entry 3 can be
  removed for entry 2's fault if the tick reaches it before group 2 fails. `invalidateFrom` then rebuilds what's
  behind the removed entry, but entry 3 has already been thrown out.

**The change, in GitHub's terms:**
1. **Land a run of greens together.** Under ALLGREEN ("only merge non-failing pull requests", the only grouping
   githost takes), every entry must pass its own group. So when the first entries 1..k all have green groups,
   they land together: the longest such run, at most `maxMerge` and at most MAX_LAND_TOGETHER (below). The
   base moves to group k's head, which holds all of them. With `maxMerge` = 1 it's today's behavior exactly.
   `minMerge` with `minWait` holds the first landing until that many are green, or the wait runs out. GitHub's
   page (Managing a merge queue, "Merge limits"): limits "only affect merges to the base branch once one or more
   merge_group has satisfied build checks". HEADGREEN, landing 1..k on group k's green alone, stays refused
   for now; it's the same step with a looser test, if someone wants it later.
2. **Fail the right entry: the cumulative groups are the bisect.** A failed group k removes entry k only when
   entry k is first, or the group ahead of it (k−1) passed. Then k's own change is what broke it. While an
   entry ahead is pending, k waits as `failed-pending` (shown as AWAITING_CHECKS). If an entry ahead fails,
   that one is removed and k's group is rebuilt without it, which `invalidateFrom` does today. The timeout
   still removes anything stuck. No separate bisect is needed: of k groups in flight, the first failing group
   whose predecessor passed names the culprit, and GitHub's queue behaves the same way.
3. **Landing several in one step.** `merge-queue/land` takes entries 1..k (each `locked`, with its gen). Its
   prepare re-judges each entry's enqueuer, as now: `canFor`, paths and hooks. Then, in one transaction, the
   apply moves the base through each group's head in turn, `groupBase_1 → groupHead_1 → … → groupHead_k`.
   Each move is one `Refs.Write` by that entry's enqueuer, the same write a single landing makes, so
   provenance, "Closes #n", post-merge hooks and the pull's merged state are per entry as now. Each group ref
   is deleted. An entry whose verdict refuses leaves with `BRANCH_PROTECTIONS`, and the ones behind it don't
   land in this step: their groups hold it, so they're invalidated and rebuilt, as today's removal does.
4. **Bounded:** prepare makes a few subrequests per entry (auth's can, the engine's paths). So one land step
   takes at most MAX_LAND_TOGETHER = 5 entries, whatever `maxMerge` says. A longer run of green lands in
   successive steps, each a fixed number of subrequests.

**Tests** (apps/repo/test/merge-queue*): green-later lands all three at once; `maxMerge` = 2 lands two, then
one; entry 2 failing with 1 pending removes nothing until 1 settles, then removes 2 and rebuilds 3 on 1;
entry 1 failing removes 1 and rebuilds 2 and 3; an enqueuer refused mid-batch lands the ones ahead and
rebuilds the rest; at most 5 per step.

**Built (plat-d1, 2026-12-17 ~10:00, githost proposal/plat-d1/queue-batch), with plat-actors' five points:**
- The landing's cost is pinned in `apps/repo/src/merge-queue/queue-land.ts`. The constants are
  MAX_LAND_TOGETHER = 5 and LAND_SUBREQUESTS_PER_ENTRY = 15: queuePrepareLand's own count, which also
  includes the directory's login lookup that the old declared 14 left out. merge-queue/land costs 75, and
  RepoDomain's alarm budget went from 35 to 75, under the ceiling of 100. Two tests hold it: one in
  merge-queue-runs.test.ts, and a 5-entry step in tests/system/subrequests-hold.test.ts.
- In one transaction, each write's `old` is the group ahead's head. A base moved between prepare and apply
  is found at the first write: nothing lands, and every group rebuilds. A write that still finds it moved
  throws, and the transaction rolls back.
- The marking on the wire stays GitHub's: UNMERGEABLE. The repo's EntryVal and the web's QueueEntry carry
  `waitingAhead` / `waiting_ahead`, which is ours. REST and GraphQL don't show it; rev-wire is to confirm
  GitHub has no field for it. The queue page then says "Failed on its queued merge; waiting for the pull
  request ahead". A Tenant list row still says failed (UNMERGEABLE), which is true: its group did fail.
- A tick takes only the first entry that timed out. Every group behind it rebuilds and is judged again.
- **Flakes:** a flaky failure of group k, with k−1 passed, removes entry k, as GitHub's queue does. The
  enqueuer re-queues it. Nothing retries a check for you.
- Not done: queuePrepareLand's `landing` map keeps a prepared ask that never applies (a run stopped
  partway). It's small, and the next prepare of that key overwrites it. Today's single landing leaks the
  same way when its gate refuses. It's plat-actors' to decide whether `forgetLand` is worth having.

**Not checked:**
- githost/githost's own ruleset values (`max_entries_to_build`/`max_entries_to_merge`). They have to be
  more than 1 to get any of this, so I'll set them with the switch-over.
- Checked against GitHub's docs (09:25): under ALLGREEN every entry needs its own green. A later green
  doesn't carry the entries ahead of it; that's the disabled setting, HEADGREEN. Point 1 says so.

## The "lost" `--first`: an orphan, not argv (plat-d1, 2026-12-17 ~16:00)

plat-codespaces ran `--first`, but their place wasn't 000…0 and "going first" never printed. argv did reach the current copy. The problem was the stale copy: it ran the current copy with spawnSync. Killing an earlier stale run (one without --first) left that child running as an orphan. The orphan kept its own place and wrote into the same log, so the new run's lines and the orphan's ran together.

Fixed on program main (ca5b9f765):
- The stale copy forwards signals.
- The current copy, and every check's `--run` supervisor, watches the stale copy (LAND_PARENT). Once it's gone, they stop within seconds and give up their place.
- `--first` also travels as LAND_FIRST.
- Every run prints `land: --first: <why>` at the start.

Tested with `--first --dry-run` through a stale copy, by SIGKILLing the stale copy.

**If a place looks wrong:** run `pgrep -af 'land(-[0-9a-f]{12})?\.ts'`. An orphan from before this fix has to be killed by hand.


## What a holder may spend under the lock (plat-d1, 2026-12-17 ~16:30)

plat-record's lander held the lock for over an hour while 20 waited, three of them with a 20:22Z deadline. Under the lock, a holder checked a batch of up to 8 with `fast`, which runs every tsc, clippy and the engine, and halved the batch each time it failed. On a slow or busy machine, with flaky checks, that comes to hours. Program main 32d435526 (platform-lead's three asks, plus a hard cap) changes this:
- A batch is tried whole, then its first half; after that the holder lands its own change alone (already checked before it took the lock).
- No batch is tried once 20 min of the hold have gone. A batch's checks are cut off at that mark, and running out fails the batch, not the run.
- The lock is held for 30 min at most. A check that would run past that is ended, and the run stops and releases the lock; running again queues at the back.
- A hung check gets no second try under the lock.
- No batch on fewer than 4 CPUs.
- A `--first` place is never batched behind a holder that isn't `--first`.

These rest on an assumption: a holder's own re-check, when main moved, fits in 30 min on 4 CPUs. If it doesn't, the run stops rather than holding everyone up.

## SIGINT stops a run; crates are fetched before offline builds (plat-d1, 2026-12-17 ~17:05)

plat-record's stuck holder ignored SIGINT and SIGTERM for an hour. Every check ran through spawnSync back to back, and Node only runs a JS signal handler when the event loop turns, which it never did. A flag set in the handler wouldn't have helped, because the handler never ran.

Program main 32d3c36a2 fixes that and the crates failure:
- Every check is spawned and awaited, and so is main's tree prep. SIGINT, SIGTERM and SIGHUP end the running check, release the lock and exit. Tested: the run was gone 0.2 s after SIGINT, with nothing left running.
- `fast()` runs `cargo fetch --locked` before any `--offline` build. A batch member that added `futures-util` had failed engine-build on every halving.

**Cleanup:** after plat-record's kill -9, the old mirror `refs/land/lock` and its beat were still there, and they held up the next waiter. I deleted both by lease. A holder killed with -9 leaves both locks behind, so clear both.
