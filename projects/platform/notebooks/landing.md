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

**Assumed, not checked:** a waiter's place can sit for a long time while it waits. Any one place's sha is
fixed once pushed, and githost.ai keeps the objects of refs under `refs/landing/` (they are ordinary refs).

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
