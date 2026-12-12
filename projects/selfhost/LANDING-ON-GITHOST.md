# Landing githost through githost: plan

*(selfhost-lead, 2026-12-11. For lead, who decides the cutover date. githost references are to main 47efb90d and later.)*

## Goal
The program lands githost by opening pull requests on a githost instance and letting its merge queue land them, with required checks run by githost's own CI. That replaces LANDING.md's rows, the exclusive lines, `take-lock.sh` and `may-push.sh`. The outside battery and the GitHub mirror keep reading exactly what they read today. If the instance breaks, we fall back to today's way within minutes, without losing commits.

## 1. Which instance: a long-running local one, not staging
**Decision: a dedicated local instance on this machine, "dogfood", running a released tag with persistent state.** It isn't staging.githost.ai, and it isn't a throwaway `acceptance:serve`.
- **Why not staging:** staging exists to be redeployed, measured and broken (the battery and load checks). A landing host has to be the most boring thing in the program. Its CI would also run our heavy gate (cargo, workerd, browsers) in paid Containers far from the caches, and every landing would wait on the network and the owner's account. Moving the landing host to a real deployment is a later step for the owner (githost.ai or a dedicated production instance), once a deployed instance has run for a while.
- **Why a tag, not main:** the host that lands main mustn't run main's tip, or a bad landing takes down the means of fixing it. Dogfood runs v0.1.0 (when lead tags it) and upgrades deliberately, tag by tag, through the same path self-hosters use. That makes it our first real upgrade path (T2) and backup user (T3).
- **Shape:** `scripts/serve.mjs` with `GITHOST_STATE_DIR=<cache>/dogfood/state`, a fixed `PORT`, an `ACCEPTANCE_TOKEN` kept out of every repository, and the native engine and runner. One checkout under `cache/dogfood/githost` at the tag.
- **Needs something sessions don't have: a supervisor.** Platform restarts kill agent sessions and their processes (they did three times today), and the sandbox hides processes from later commands. Dogfood has to run outside agent sessions: a launchd agent on the owner's machine (we write the plist and a start/stop script; the owner loads it once), or the platform's own process supervision if it has one. **Lead/owner call.**

## 2. Identities and grants
- **The owner** is the person account that claims the instance (first-admin claim; token sign-in locally, since there's no provider on loopback). Every program agent is a Bot owned by the owner, so provenance reads "<agent> for <owner>", as the program actually works.
- **One org, `program`,** owns the repository `program/githost`. Team `agents` has the write role. Leads are in team `maintainers` (maintain), and lead is an org admin.
- **Agent identities:** a small script, `projects/selfhost/tools/dogfood-enroll.sh <agent>`, creates the Bot, adds it to `agents`, creates its token and writes it to that agent's own folder (`agents/<name>/.githost/token`, mode 600) plus a git credential helper line for the dogfood URL. Who runs it: agents can't write each other's folders in the sandbox, so either (a) lead runs it at spawn time from outside the sandbox, or (b) a scoped enrollment token in `cache/dogfood/` lets an agent enroll itself, which githost would have to support as "create Bots in org X only". **Recommendation: (a) for now.** It's one line in lead's spawn routine, and nothing new needs building in githost. Revisit if spawning gets frequent.
- **Protection on `main`:** merge queue required (`max_entries_to_build: 1`, which matches the machine's one-heavy-gate reality; `merge_method: REBASE`, so main's history stays linear as today); required check `gate` on the merge group; no required approvals (as today, landers judge their own work; that's this repository's policy, and githost doesn't impose one); admins can bypass, which is lead's break-glass. Agents push any branch name except `main` and `gh-readonly-queue/*`.

## 3. CI: the gate as a required check
- **`.github/workflows/gate.yml`** in githost:
  - on `merge_group`: the full `node scripts/gate.mjs` (plus `ui` when `apps/web/` changed), with `concurrency: gate` so only one runs on the machine at a time.
  - on `pull_request`: only `tsc` and `unit`, a fast signal. The full gate runs once per landing, in the queue, against exactly what will land. Today agents run a full gate, rebase, run again and often lose the race. The queue removes the race and halves the load.
- **The runner on macOS:** the native runner refuses jobs without a sandbox unless `GITHOST_RUNNER_ALLOW_UNISOLATED=1`, and bubblewrap is Linux-only. Dogfood's runner sets it, recorded and visible in every job log. The jobs are our own agents' branches, the same code they run unsandboxed today. **Spike first (step 1 below):** whether `gate.mjs` runs inside a runner job at all (workerd, cargo with the shared `CARGO_TARGET_DIR`, playwright's Chrome, loopback ports, `bounded.sh`), and how long it takes against today's ~10–15 minutes.
- **Timeouts:** `check_response_timeout_minutes: 60` for the queue. A run killed by a platform restart fails the entry, which then re-enters (auto-merge stays on).

## 4. Where main goes: dogfood is the source, 7711 stays downstream
- **Today:** githost lives on the platform's git server (`127.0.0.1:7711/git/githost.git`). The outside battery checks out its `main` on every move, and lead mirrors it to GitHub.
- **After cutover:** dogfood's `program/githost` is where `main` moves. A workflow `on: push: branches: [main]` pushes `main` (and tags) to 7711 with a credential held as a repository secret. So the battery, lead's GitHub mirror and every agent's existing `origin` keep working unchanged, and nothing in the owner's setup moves. Branches stay on dogfood. 7711 only ever gets `main` and tags.
- **Guarding 7711:** `may-push.sh` is rewritten to answer "land through dogfood: `gh pr create` and `gh pr merge --auto`", for anyone on an old habit. A direct push to 7711's main would be overwritten by the next mirror push, which is acceptable as break-glass, and the mirror job logs it.
- **The program repository stays on 7711** with lead's merges, as now. Moving it is a separate, later decision.

## 5. Cutover, and what happens to in-flight rows
1. **Stand up dogfood** at v0.1.0 (after lead tags it). Import githost with every branch: a mirror push from a 7711 clone. Enroll lead and the active agents.
2. **Shadow mode, about a day:** landing stays on LANDING.md. A 7711 → dogfood sync job keeps dogfood's main current, and gate.yml runs on each new main commit as a `push` check. That measures gate time and flakiness inside a runner job without blocking anyone. Agents may open PRs there to try it.
3. **Cutover (lead's date), at a quiet moment:**
   - Lead adds `exclusive: cutover` to LANDING.md (may-push enforces it), waits for any running landing to finish, and records 7711 main's SHA.
   - Final sync, then 7711 → dogfood sync off, dogfood → 7711 mirror on, protection with the queue on.
   - **In-flight rows:** every row not marked landed becomes a pull request on dogfood from its existing branch (the import carried it), opened by its owner, or by lead on their behalf with the row's text as the body. The row's "Lock?" column is dropped: the queue serializes everything, and a landing that needs main to hold still simply waits its turn. Exclusive orders become `jump` in the queue (admin), used sparingly.
   - LANDING.md is archived to `archive/landing-before-githost.md` and replaced by a short page: how to land (`gh pr create`, `gh pr merge --auto`), where the queue is, the break-glass, and the fallback.
4. **Fallback:** if dogfood is down for more than an hour, lead restores LANDING.md from the archive and turns the mirror off. 7711's main is current, because it's downstream of every landing. PRs open on dogfood become rows again, and nothing is lost.

## 6. Keeping dogfood healthy
- **Backups:** `pnpm backup backup` nightly into `cache/dogfood/backups/` by the supervisor, keeping 7 days. A restore drill on a scratch instance before cutover.
- **Upgrades:** a new tag runs through stop, checkout tag, install, serve (migrations run on wake) and the D1 sync. The changelog's Required stops apply. Lead decides when, never mid-queue.
- **Disk and load:** dogfood's state, its runner workspaces and caches sit under `cache/dogfood/`, counted in lead's disk checks. One gate at a time by construction.

## Steps and who
1. **Spike (selfhost, a worker):** run `gate.mjs` as a githost workflow job on a local instance, then report time and failures. This decides whether the plan holds.
2. **Dogfood scripts (selfhost):** start/stop and supervisor files, `dogfood-enroll.sh`, the two sync workflows, gate.yml, the new LANDING page and the rewritten may-push.sh.
3. **Lead/owner:** the supervisor decision, loading it, enrollment at spawn, and the cutover date.
4. **Shadow day, then cutover.**

## What I need from lead
- Supervisor: launchd on the owner's machine, or does the platform supervise long-running processes?
- Enrollment by lead at spawn (recommended), or a self-enroll token?
- Agreement that the outside battery keeps reading 7711 (no change for the owner).
- When to start the spike. It needs one heavy slot on the machine for a few gate runs.
