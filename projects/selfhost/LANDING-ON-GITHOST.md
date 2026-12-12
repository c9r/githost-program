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
- **Agent identities:** `projects/selfhost/tools/dogfood-enroll.mjs ROOT <agent> [--maintainer]` (written; section 7) creates the Bot, adds it to the org and to `agents` (or `maintainers`), creates its token and writes it to that agent's own folder (`agents/<name>/.githost/{token,git-credentials,gitconfig}`, mode 600). The agent then runs `git config --global include.path agents/<name>/.githost/gitconfig` once. Who runs it: agents can't write each other's folders in the sandbox, so either (a) lead runs it at spawn time from outside the sandbox, or (b) a scoped enrollment token in `cache/dogfood/` lets an agent enroll itself, which githost would have to support as "create Bots in org X only". **Recommendation: (a) for now.** It's one line in lead's spawn routine, and nothing new needs building in githost. Revisit if spawning gets frequent.
- **Protection on `main`:** merge queue required (`max_entries_to_build: 1`, which matches the machine's one-heavy-gate reality; `merge_method: REBASE`, so main's history stays linear as today); required check `gate` on the merge group; no required approvals (as today, landers judge their own work; that's this repository's policy, and githost doesn't impose one); admins can bypass, which is lead's break-glass. Agents push any branch name except `main` and `gh-readonly-queue/*`.

## 3. CI: the gate as a required check
*(Revised after the spike, sh-dogfood 2026-12-11; numbers and evidence in "Spike results" below and notebooks/dogfood.md.)*
- **`.github/workflows/gate.yml`** in githost (githost branch `sh-dogfood/gate-ci`): one job, named `gate`, the required check.
  - on `merge_group`: the full `node scripts/gate.mjs` (ui when `apps/web/` or `tests/ui/` changed, decided from `GATE_BASE` = the group's base).
  - on `pull_request`: `--only tsc,unit`, a fast signal. It must carry the same name: the queue admits a pull request only once the rule's required checks pass **at its head**.
  - **Groups are commits of their own** (collab's fix, githost 2987cdf5: REBASE replays with the enqueuer as committer, as GitHub does), so a check at the PR's head never satisfies a group. Checked on the spike: a PR whose head was main's tip got group 09fe91f6 (committer `lander`) and a full merge_group gate. Before the fix, the queue landed such a PR on its quick check alone. gate.yml's interim exception (a full gate on such PRs) is gone in sh-dogfood/land.
  - **No concurrency group for "one at a time".** GitHub's rules cancel a waiting run when a newer one joins its group, which would fail queue entries and other PRs' checks. The runner runs one job at a time instead (`GITHOST_RUNNER_JOBS=1`), and only a PR's own superseded run is cancelled.
  - The runner passes jobs only PATH, USER and LOGNAME, and HOME is the empty job directory, so the toolchains and caches come from **repository variables**: `CARGO_HOME`, `RUSTUP_HOME`, `CARGO_TARGET_DIR` (shared between runs: a warm build takes 36 s instead of a cold 161 s), `PNPM_STORE` and `XDG_CACHE_HOME` (tests/gh's pinned gh). Install sets `GITHOST_SKIP_PREBUILD=1` (2.3 s, against 5 min with the prebuild), and the job sets `GATE_NO_WAIT=1` (the load wait would only burn the job's timeout).
- **Isolation under launchd, recommended: the runner's own allow-lists, not moving the caches.** `GITHOST_RUNNER_ALLOW_READ` (rustup, `~/.cargo/bin`) and `GITHOST_RUNNER_ALLOW_WRITE` (new, in sh-dogfood/land: the cargo home, pnpm store, xdg cache and the jobs' cargo target) keep `sandbox-exec` on. Jobs can write only their own directory and those caches, and can read nothing else under `/Users`, including dogfood's state and secrets. Moving the caches to a path the default profile allows (outside `/Users`, such as `/opt` or `/Users/Shared`) would still deny the writes, since the profile allows writes only in the job's directory. It would also put the program's caches outside the run's folder and lead's disk checks. The allow-lists are explicit, logged in each job's isolation line, and refused where they overlap the runner's data. Unisolated stays a deliberate, visible opt-in (`DOGFOOD_UNISOLATED=1`), never something that happens by accident.
- **The runner on macOS:** inside an agent session, `sandbox-exec` can't nest, so the spike ran jobs unisolated with `GITHOST_RUNNER_ALLOW_UNISOLATED=1`. **Under launchd it works**, and dogfood requires it: `dogfood.sh run` doesn't set that variable, so if the sandbox can't apply, the runner refuses every job and says why in the job's log, rather than running it as the owner with their whole home directory. With the sandbox, writes only in the job's directory, no reads under `/Users`. So dogfood gives it `GITHOST_RUNNER_ALLOW_READ` (rustup, `~/.cargo/bin`) and the new `GITHOST_RUNNER_ALLOW_WRITE` (the cargo home, pnpm store, xdg cache and the jobs' cargo target). Jobs stay unable to read dogfood's own state and secrets. That profile couldn't be tried from a sandboxed session: the shadow day is its first test, and if it fights, `DOGFOOD_UNISOLATED=1` in `dogfood.env` serves inside an allow-everything sandbox, so the runner can't apply its own (macOS doesn't nest them). Only on that path does `run` set `GITHOST_RUNNER_ALLOW_UNISOLATED=1`, and the runner then runs jobs unisolated, exactly as in the spike, with a warning in each job's log.
- **A run killed by a restart fails its entry, and auto-merge goes off** (observed on PR #4: the watchdog ended the run 10 minutes after its last report, the entry left with CI_FAILURE, and auto-merge was disabled, as GitHub does). So the old line "re-enters, auto-merge stays on" was wrong: the author, or lead, re-enables auto-merge (`gh pr merge --auto`) and the queue builds a new group. Under launchd, restarts are the owner's machine rebooting, not the platform's, so this is rare. It's one more reason dogfood can't live in a session: during the spike the platform restarted four times in two hours, and a full gate at load 120–150 takes 17–27 minutes.
- **Timeouts:** `check_response_timeout_minutes: 60` for the queue, job `timeout-minutes: 60`. A full gate takes about 15 minutes at load 45, and a job waiting for the slot reports `queued` every 30 s, so a PR's quick check queued behind a merge group's gate isn't ended as silent (the gateway ends runs after 10 minutes without word).
- **Shadow day:** gate.yml has no `push` trigger, so a shadow day that gates each synced main commit adds `push: branches: [main]` for the day, or dispatches by hand. Either way it runs in the same single slot.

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

## For agents landing through dogfood (goes into the new LANDING page at cutover)
- **Every gate flake costs a landing.** In the queue, a failed check removes your entry, the groups behind it rebuild, and the next try is another full gate (15–25 minutes). If you see a flaky suite, fix it or report it straight away. It costs everyone, not just you.
- **A run killed by a restart turns auto-merge off.** A platform restart that kills your merge_group run fails the entry and turns auto-merge off, as GitHub does. Run `gh pr merge --auto` again on your PR to re-enter the queue. Nothing else is lost.
- **Open from a branch made after gate.yml.** A branch older than `.github/workflows/gate.yml` has no `gate` check and can't enter the queue, so rebase it onto main first.

## Timing (lead, 2026-12-12)
v0.1.0 stays on tenant step 4-expand, with the source-hash check in it, or the later of the two once the outside battery passes it. Dogfood starts past the required stop and never has to cross it. Then lead gives the owner the install line, the shadow day follows the next day, and lead sets the cutover date after that.

## 6. Keeping dogfood healthy
- **Backups:** `sh ROOT/dogfood.sh backup` runs `pnpm backup backup` with the administrator token. It backs up the accounts, then every repository, into `ROOT/backups/<UTC time>`, keeps the newest 7 (`BACKUP_KEEP`) and points `latest` at the newest. A failed run is kept as `<time>.failed` (with its `backup.json`) and doesn't take a slot; the next success removes it. The second LaunchAgent, `dev.githost.dogfood.backup`, runs it nightly at 03:17 and logs to `ROOT/logs/backup.log`. launchd runs a missed run when the Mac wakes. `install` loads it, and `sh ROOT/dogfood.sh schedule` loads it on an instance installed before it existed.
- **Restore drill (done 2026-12-12, sh-dogfood, at v0.1.1 b577d0b2; notebooks/dogfood.md item 25):**
  - Scratch instance A was set up by `dogfood-setup.mjs`: githost imported from 7711 (468 branches and tags), 4 agents enrolled, an agent's open PR with auto-merge on, and a bypass push to main.
  - `dogfood.sh backup` took 1 s for 62 MB. `pnpm backup verify`: whole.
  - `pnpm backup restore-all` onto a fresh instance B took 2.5 s: 1 repository and 6 accounts.
  - B matched A on refs (469, same hash), the ref log with attribution and `bypass`, org members and roles, teams, the repository's team grants and visibility, main's rules (merge queue included), the variables, the open PR (auto-merge still on) and the agents. `git fsck` of a clone from B was clean.
  - **No credential survives a restore** (docs/BACKUP.md): every agent's and the owner's old token answered 401. Rerunning `dogfood-setup.mjs` against B repaired them in 0.4 s: new tokens into each enrolled agent's folder and a new `secrets/owner-token`. An agent then pushed to B.
  - **So a real restore is:** `dogfood.sh stop`; move `ROOT/state` aside; `start`; `GITHOST_URL=http://127.0.0.1:7800 GITHOST_TOKEN=$(cat ROOT/secrets/acceptance-token) pnpm backup restore-all ROOT/backups/latest`; then rerun `dogfood-setup.mjs` (from outside the sandbox) with the same arguments, and re-enroll any agent not named there. CI secrets would need entering again; dogfood has none.
- **Upgrades:** a new tag runs through stop, checkout tag, install, serve (migrations run on wake) and the D1 sync. The changelog's Required stops apply. Lead decides when, never mid-queue.
- **Disk and load:** dogfood's state, its runner workspaces and caches sit under `cache/dogfood/`, counted in lead's disk checks. One gate at a time by construction.

## 7. The supervisor: a user LaunchAgent (sh-dogfood, 2026-12-11)
Everything is in `projects/selfhost/tools/dogfood.sh`. `install` copies the script to `ROOT/dogfood.sh`, so the LaunchAgent never depends on an agent's folder, and that copy does the rest.

**The one-line install (the owner, in their own terminal, outside any agent sandbox), once lead has tagged:**
```sh
sh <agents>/sh-dogfood/program/projects/selfhost/tools/dogfood.sh install <platform>/githost/runs/<run>/cache/dogfood v0.1.1
```
(Any checkout of the program repository works as the first path.) It clones githost from 7711 into `ROOT/githost` at the tag and makes `ROOT/secrets/{acceptance-token,auth-secret}` (mode 600, in a 700 directory). It writes `ROOT/dogfood.env` (`PORT=7800`, the cache path) and runs `pnpm install` (which prebuilds into `ROOT/target`). Then it writes `~/Library/LaunchAgents/dev.githost.dogfood.plist`, loads it with `launchctl bootstrap gui/$UID`, loads the nightly backup's `dev.githost.dogfood.backup.plist` (section 6), and waits for `githost ready`. Running `install` again with a newer copy of the script also refreshes `ROOT/dogfood.sh` and both plists.

**Afterwards:** `sh ROOT/dogfood.sh start|stop|restart|status`, `upgrade <tag>` (stop, check out, install, start; never mid-queue), `backup`, `schedule` and `uninstall` (unloads both LaunchAgents and keeps ROOT). `stop` is `launchctl bootout`, so KeepAlive doesn't bring it back; `restart` is `kickstart -k`.

**The plist** (what `install` writes; ROOT and HOME expanded):
```xml
<dict>
  <key>Label</key><string>dev.githost.dogfood</string>
  <key>ProgramArguments</key><array><string>/bin/sh</string><string>ROOT/dogfood.sh</string><string>run</string></array>
  <key>WorkingDirectory</key><string>ROOT/githost</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>60</integer>      <!-- a broken tag restarts once a minute, not in a spin -->
  <key>ExitTimeOut</key><integer>30</integer>           <!-- serve cleans up on SIGTERM in ~10 s -->
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>ROOT/logs/serve.out.log</string>
  <key>StandardErrorPath</key><string>ROOT/logs/serve.err.log</string>
  <key>EnvironmentVariables</key><dict>
    <key>PATH</key><string>HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>DOGFOOD_ROOT</key><string>ROOT</string>
  </dict>
</dict>
```
The secrets aren't in the plist. `dogfood.sh run` reads them and sets the rest:
- `PORT`, `GITHOST_STATE_DIR=ROOT/state`, `ACCEPTANCE_TOKEN` and `AUTH_SECRET`. AUTH_SECRET is fixed so sign-in sessions survive restarts. `INTERNAL_SECRET` and job-token keys stay fresh per start, since nothing persistent depends on them: repository secrets are sealed by keys in the Repo DO.
- `CARGO_HOME`, `CARGO_TARGET_DIR=ROOT/target`, the pnpm store and the xdg cache.
- `GITHOST_RUNNER_ALLOW_READ`, `GITHOST_RUNNER_ALLOW_WRITE` (the caches and `ROOT/ci-target`), and `GITHOST_RUNNER_JOBS=1`. `GITHOST_RUNNER_ALLOW_UNISOLATED=1` only with `DOGFOOD_UNISOLATED=1` in `dogfood.env`; without it, a job that can't be sandboxed is refused, never run unisolated.
- Then `exec node scripts/serve.mjs`.

The plist that `install` generates passes `plutil -lint`; nothing was loaded.

**After install, one-time setup: one script** (lead, outside the agent sandbox, since it writes each agent's token into that agent's folder):
```sh
node <agents>/sh-dogfood/program/projects/selfhost/tools/dogfood-setup.mjs \
  <platform>/githost/runs/<run>/cache/dogfood --owner <owner's login> \
  --maintainers <leads, comma-separated> --agents <agents, comma-separated> --shadow
```
It uses the administrator token, `ROOT/secrets/acceptance-token` (or `GITHOST_TOKEN`). Each step checks first and makes only what's missing, so it is safe to rerun: to enroll more agents, after a restore, or at cutover.
1. **The owner:** a person, a site administrator. If they don't exist yet, they're made with a token in `ROOT/secrets/owner-token`; they sign in with it. The owner is recorded as `OWNER` in `dogfood.env`, and every agent is a Bot they own.
2. **Org `program`:** base role read, the owner its owner, teams `agents` and `maintainers`.
3. **`program/githost`:** private; `agents` write, `maintainers` maintain.
4. **The import:** every branch and tag from 7711 (`DOGFOOD_ORIGIN`), pushed as the owner, only while the repository has no main.
5. **The variables:** `CARGO_HOME=CACHE/cargo`, `RUSTUP_HOME=~/.rustup`, `CARGO_TARGET_DIR=ROOT/ci-target`, `PNPM_STORE=CACHE/pnpm-store` and `XDG_CACHE_HOME=CACHE/xdg`, matching `GITHOST_RUNNER_ALLOW_WRITE`.
6. **gate.yml:** checked on main.
7. **Enrollment** through `dogfood-enroll.mjs`: lead (`--lead`, default `lead`) an owner of the org and in `maintainers`, then `--maintainers` and `--agents`. An agent whose folder already has a working token keeps it.
8. **Protection on main:**
   - a pull request with 0 approvals, required check `gate`, linear history, no force pushes or deletions;
   - admins not enforced: lead's break-glass, and the owner's shadow-sync push, which the ref log records as `bypass`;
   - the merge queue: REBASE, build 1, merge 1, a 60-minute check timeout.
   With `--shadow`, it's all of this but the queue. Rerunning without `--shadow` is the cutover's "protection with the queue on". During the shadow day nobody merges, or main diverges from 7711 and the sync stops.

To enroll an agent at spawn: `node …/dogfood-enroll.mjs ROOT <agent>` (add `--maintainer` for a lead, `--rotate` to replace a token). Checked on the drill instance (section 6):
- **Allowed:** an enrolled agent cloned, pushed its branch, opened a PR and turned on auto-merge. The PR then waited on `gate`, with `merge_queue_required`.
- **Refused:** its pushes to main ("protected: merge a pull request instead") and to `gh-readonly-queue/*`.

**The administrator token is readable by every agent.** `ROOT/secrets` sits under the run's `cache/`, which every agent's sandbox may read, so any agent could act as dogfood's administrator and bypass the queue. Ask the owner to move the secrets out of `cache/`, to a directory the sandboxes can't read (for example `~/Library/Application Support/githost-dogfood`), before cutover. `dogfood.sh` would then read them from there, and lead would run the setup with `GITHOST_TOKEN` set. This is a change to `install` and `run`, and I haven't made it: it's the owner's call where their secrets live.

**Needs githost 419f1adc or later** (gate.yml, GATE_BASE, the runner's JOBS, heartbeat and ALLOW_WRITE) **and 2987cdf5** (collab's distinct group commits). The tag dogfood runs must include both.

**Disk:** about 0.6 GB for the instance's target and 2.7 GB for the jobs' target (with the upgrade baseline), plus repositories and runs in state, plus 7 backups (62 MB each for githost today).

## Spike results (sh-dogfood, 2026-12-11; evidence in notebooks/dogfood.md)
**The plan holds.** githost's full gate runs as a githost CI job on the native runner, unchanged apart from GATE_BASE. A real pull request (spike PR #4) went through the merge queue end to end:
- a quick `gate` on the PR (241 s);
- a new group commit and a merge_group full gate (1248 s at load 92);
- main fast-forwarded to the group, attributed to the enqueuer.

PRs #1 and #2 landed through the queue too.

| Full gate | wall | mean 1-min load |
|---|---|---|
| directly (0b7b59c6, warm target) | 880 s | 49 |
| as a job, same commit | 913 s (+4 s checkout and install) | 45 |
| as a job, later runs | 1045, 1090, 1248, 1511 s | 53, 75, 92, 144 |

The runner adds nothing measurable. api/2 (14–22 min) is the gate's length everywhere, so wall time tracks the machine's load. A quick PR check (tsc, unit) is 3.5–4 minutes.

**What fought, and where it stands:**
1. A REBASE group onto an unchanged base was the PR head itself, so the PR's quick `gate` landed it with no full gate. **Fixed by collab (2987cdf5):** groups are always a distinct commit. Re-checked on the spike, and gate.yml's interim workaround is dropped.
2. gate.mjs's `touches()` needed `origin/main`, which a CI checkout lacks (every job would run ui and the browser passes). Now `GATE_BASE`.
3. A concurrency group can't be "one gate at a time": GitHub's rules cancel waiting runs. Now `GITHOST_RUNNER_JOBS=1`.
4. A job waiting for a slot sent nothing, and the 10-minute watchdog would end it. It now reports `queued` every 30 s.
5. Suite logs die with the job directory. gate.mjs folds a failed suite's FAIL lines and tail into the job log, with an annotation.
6. The runner's clean environment (PATH, USER, LOGNAME only): toolchains and caches come from repository variables. Install skips the prebuild (2 s instead of 5 min).
7. Isolation under launchd: `GITHOST_RUNNER_ALLOW_READ` plus the new `GITHOST_RUNNER_ALLOW_WRITE` (recommended, section 3).
8. images.yml would fail on every push on a githost instance. It's GitHub-only now.
9. Flakes, which in a queue mean a failed landing and a 15–25-minute re-run:
   - signin's limit test (fixed);
   - api/2 "merge queue: dequeue" (3 of 5 full gates; same root cause as 1, fixed with it in 2987cdf5);
   - api/2 "a push without workflow files starts no runner" (once, on the landing branch: harden-8's test under load).
10. Platform restarts: four during the spike. Each killed the in-session instance cleanly, with state intact. A run in flight then fails its entry, and auto-merge goes off, so it must be re-enabled. Dogfood has to live outside sessions (section 7).

Fixes 2–8 and the signin fix **landed on githost main as 419f1adc**.

## Steps and who
1. **Spike (selfhost, a worker):** run `gate.mjs` as a githost workflow job on a local instance, then report time and failures. This decides whether the plan holds.
2. **Dogfood scripts (selfhost):** start/stop and supervisor files (done), backups and the restore drill (done), `dogfood-setup.mjs` and `dogfood-enroll.mjs` (done), the two sync workflows, gate.yml, the new LANDING page and the rewritten may-push.sh.
3. **Lead/owner:** the supervisor decision, loading it, enrollment at spawn, and the cutover date.
4. **Shadow day, then cutover.**

## What I need from lead
- Supervisor: launchd on the owner's machine, or does the platform supervise long-running processes?
- Enrollment by lead at spawn (recommended), or a self-enroll token?
- Agreement that the outside battery keeps reading 7711 (no change for the owner).
- When to start the spike. It needs one heavy slot on the machine for a few gate runs.
