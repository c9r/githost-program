# Landing githost through githost: plan

*(selfhost-lead, 2026-12-11. For lead, who decides the cutover date. githost references are to main 47efb90d and later.)*

## Now: dogfood is the owner's live view of this program (selfhost-lead, 2026-12-12)

**Read this first; much below it is superseded.** The owner reframed githost on 2026-12-12: a githost repository is a program's record (status, plans, notebooks, decisions, tools, a branch per project), not a code repository. Their top priority is to see this program live. So:
- **What dogfood hosts:** this program repository, as `githost/program`: org named for the program, **private** (program main holds the owner's private work; setup refuses otherwise). githost's own code stays where it is (7711 now, GitHub later), and so does the acceptance battery. Sections 3–5 below, about landing githost's code through a CI gate and merge queue, are superseded.
- **The mirror:** `dogfood.sh start` runs a mirror pass every minute while it runs. In `MIRROR=in` (now) it copies 7711's program repository into dogfood exactly: new, moved, rewritten and **deleted** branches and tags all follow. It pushes as agent `mirror` (its own token), so no push is mistaken for a person's, and commits keep their authors, the agents who wrote them. The view attributes by commit author.
- **No branch protection** while dogfood mirrors: the copy must be exact. Rules come when agents write here directly, decided then from how they work.
- **Workflow unchanged:** agents keep committing to 7711; lead merges as now. Moving the record's home (the platform's configured origin) is the owner's call, later. Then `MIRROR=out` sends dogfood's record back to 7711, never forced.
- **The owner's command: a terminal program, no launchd** (the owner's choice, 2026-12-12). `tools/dogfood.sh start` serves githost in the foreground with its log in the terminal and runs the mirror every minute. Ctrl-C stops everything and leaves nothing running. There's no nightly backup; `ROOT/tools/dogfood.sh backup` runs one by hand, from another terminal while it runs.
  1. The first time, after reading `projects/selfhost/tools/dogfood.sh`: `sh <lead's checkout>/projects/selfhost/tools/dogfood.sh start $ROOT <TAG> <full SHA> --owner <login>`. It checks out and verifies the release, builds, copies the tools into ROOT, makes the record (private `githost/program`, agent `mirror`, the first import, the owner's token), prints the ready line with the URL, and puts the token on the clipboard.
  2. Every time after: `sh $ROOT/tools/dogfood.sh start` (ROOT's own copy, at the release it has).
  3. A new release: the first line again with the new TAG and SHA.
  Sign in at `http://127.0.0.1:7800/githost/program` with the login and the token.
- **Staffing** (lead minting workers' dogfood tokens) waits until agents write here. The tools are ready and scoped to `githost/program`.

## Goal
The program lands githost by opening pull requests on a githost instance and letting its merge queue land them, with required checks run by githost's own CI. That replaces LANDING.md's rows, the exclusive lines, `take-lock.sh` and `may-push.sh`. The acceptance battery and the GitHub mirror keep reading exactly what they read today. If the instance breaks, we fall back to today's way within minutes, without losing commits.

## 1. Which instance: a long-running local one, not staging
**Decision: a dedicated local instance on this machine, "dogfood", running a released tag with persistent state.** It isn't staging.githost.ai, and it isn't a throwaway `acceptance:serve`.
- **Why not staging:** staging exists to be redeployed, measured and broken (the battery and load checks). A landing host has to be the most boring thing in the program. Its CI would also run our heavy gate (cargo, workerd, browsers) in paid Containers far from the caches, and every landing would wait on the network and the owner's account. Moving the landing host to a real deployment is a later step for the owner (githost.ai or a dedicated production instance), once a deployed instance has run for a while.
- **Why a tag, not main:** the host that lands main mustn't run main's tip, or a bad landing takes down the means of fixing it. Dogfood runs v0.1.0 (when lead tags it) and upgrades deliberately, tag by tag, through the same path self-hosters use. That makes it our first real upgrade path (T2) and backup user (T3).
- **Shape:** `scripts/serve.mjs` with `GITHOST_STATE_DIR=$ROOT/state`, a fixed `PORT`, an `ACCEPTANCE_TOKEN` kept out of every repository and every agent's reach, and the native engine and runner. One checkout under `$ROOT/githost` at the tag, checked by its full SHA (section 7).
- **Needs something sessions don't have: a supervisor.** Platform restarts kill agent sessions and their processes (they did three times today), and the sandbox hides processes from later commands. Dogfood has to run outside agent sessions: a launchd agent on the owner's machine (we write the plist and a start/stop script; the owner loads it once), or the platform's own process supervision if it has one. **Lead/owner call.**

## 2. Identities and grants
- **The owner** is the person account that claims the instance (first-admin claim; token sign-in locally, since there's no provider on loopback). Every program agent is an agent of org `githost`, as the mirror is. Lead makes its workers itself, so their chain runs through lead (notebooks/dogfood.md, 30).
- **One org, `program`,** owns the repository `program/githost`. Team `agents` has the write role. Leads are in team `maintainers` (maintain), and lead is an org admin.
- **Agent identities:** `$ROOT/tools/dogfood-enroll.ts <agent> [--maintainer]` (written; section 7) creates the Bot, adds it to the org and to `agents` (or `maintainers`), creates its token and writes it to that agent's own folder (`agents/<name>/.githost/{token,git-credentials,gitconfig}`, mode 600). The agent then runs `git config --global include.path agents/<name>/.githost/gitconfig` once. Who runs it: agents can't write each other's folders in the sandbox, so either (a) lead runs it at spawn time from outside the sandbox, or (b) a scoped enrollment token in `cache/dogfood/` lets an agent enroll itself, which githost would have to support as "create Bots in org X only". **Recommendation: (a) for now.** It's one line in lead's spawn routine, and nothing new needs building in githost. Revisit if spawning gets frequent.
- **Protection on `main`:** merge queue required (`max_entries_to_build: 1`, which matches the machine's one-heavy-gate reality; `merge_method: REBASE`, so main's history stays linear as today); required check `gate` on the merge group; no required approvals (as today, landers judge their own work; that's this repository's policy, and githost doesn't impose one); admins can bypass, which is lead's break-glass. Agents push any branch name except `main` and `gh-readonly-queue/*`.

## 3. CI: the gate as a required check
*(Revised after the spike, sh-dogfood 2026-12-11; numbers and evidence in "Spike results" below and notebooks/dogfood.md.)*
- **`.github/workflows/gate.yml`** in githost (githost branch `sh-dogfood/gate-ci`): one job, named `gate`, the required check.
  - on `merge_group`: the full `node scripts/gate.mjs` (ui when `apps/web/` or `tests/ui/` changed, decided from `GATE_BASE` = the group's base).
  - on `pull_request`: `--only tsc,unit`, a fast signal. It must carry the same name: the queue admits a pull request only once the rule's required checks pass **at its head**.
  - **Groups are commits of their own** (collab's fix, githost 2987cdf5: REBASE replays with the enqueuer as committer, as GitHub does), so a check at the PR's head never satisfies a group. Checked on the spike: a PR whose head was main's tip got group 09fe91f6 (committer `lander`) and a full merge_group gate. Before the fix, the queue landed such a PR on its quick check alone. gate.yml's interim exception (a full gate on such PRs) is gone in sh-dogfood/land.
  - **No concurrency group for "one at a time".** GitHub's rules cancel a waiting run when a newer one joins its group, which would fail queue entries and other PRs' checks. The runner runs one job at a time instead (`GITHOST_RUNNER_JOBS=1`), and only a PR's own superseded run is cancelled.
  - The runner passes jobs only PATH, USER and LOGNAME, and HOME is the empty job directory, so the toolchains and caches come from **repository variables**: `CARGO_HOME`, `RUSTUP_HOME`, `CARGO_TARGET_DIR` (shared between runs: a warm build takes 36 s instead of a cold 161 s), `PNPM_STORE` and `XDG_CACHE_HOME` (tests/gh's pinned gh). Install sets `GITHOST_SKIP_PREBUILD=1` (2.3 s, against 5 min with the prebuild), and the job sets `GATE_NO_WAIT=1` (the load wait would only burn the job's timeout).
- **Isolation under launchd, recommended: the runner's own allow-lists, not moving the caches.** `GITHOST_RUNNER_ALLOW_READ` (rustup, `~/.cargo/bin`) and `GITHOST_RUNNER_ALLOW_WRITE` (new, in sh-dogfood/land: the cargo home, pnpm store, xdg cache and the jobs' cargo target) keep `sandbox-exec` on. Jobs can write only their own directory and those caches, and can read nothing else under the home folders, including dogfood's state and secrets. Moving the caches to a path the default profile allows (outside the home folders, such as `/opt` or the shared folder) would still deny the writes, since the profile allows writes only in the job's directory. It would also put the program's caches outside the run's folder and lead's disk checks. The allow-lists are explicit, logged in each job's isolation line, and refused where they overlap the runner's data. Unisolated stays a deliberate, visible opt-in (`DOGFOOD_UNISOLATED=1`), never something that happens by accident.
- **The runner on macOS:** inside an agent session, `sandbox-exec` can't nest, so the spike ran jobs unisolated with `GITHOST_RUNNER_ALLOW_UNISOLATED=1`. **Under launchd it works**, and dogfood requires it: `dogfood.sh run` doesn't set that variable, so if the sandbox can't apply, the runner refuses every job and says why in the job's log, rather than running it as the owner with their whole home directory. With the sandbox, writes only in the job's directory, no reads under the home folders. So dogfood gives it `GITHOST_RUNNER_ALLOW_READ` (rustup, `~/.cargo/bin`) and the new `GITHOST_RUNNER_ALLOW_WRITE` (the cargo home, pnpm store, xdg cache and the jobs' cargo target). Jobs stay unable to read dogfood's own state and secrets. That profile couldn't be tried from a sandboxed session: the shadow day is its first test, and if it fights, `DOGFOOD_UNISOLATED=1` in `dogfood.env` serves inside an allow-everything sandbox, so the runner can't apply its own (macOS doesn't nest them). Only on that path does `run` set `GITHOST_RUNNER_ALLOW_UNISOLATED=1`, and the runner then runs jobs unisolated, exactly as in the spike, with a warning in each job's log.
- **A run killed by a restart fails its entry, and auto-merge goes off** (observed on PR #4: the watchdog ended the run 10 minutes after its last report, the entry left with CI_FAILURE, and auto-merge was disabled, as GitHub does). So the old line "re-enters, auto-merge stays on" was wrong: the author, or lead, re-enables auto-merge (`gh pr merge --auto`) and the queue builds a new group. Under launchd, restarts are the owner's machine rebooting, not the platform's, so this is rare. It's one more reason dogfood can't live in a session: during the spike the platform restarted four times in two hours, and a full gate at load 120–150 takes 17–27 minutes.
- **Timeouts:** `check_response_timeout_minutes: 60` for the queue, job `timeout-minutes: 60`. A full gate takes about 15 minutes at load 45, and a job waiting for the slot reports `queued` every 30 s, so a PR's quick check queued behind a merge group's gate isn't ended as silent (the gateway ends runs after 10 minutes without word).
- **Shadow day:** gate.yml has no `push` trigger, so a shadow day that gates each synced main commit adds `push: branches: [main]` for the day, or dispatches by hand. Either way it runs in the same single slot.

## 4. Where main goes: dogfood is the source, 7711 stays downstream
- **Today:** githost lives on the platform's git server (`127.0.0.1:7711/git/githost.git`). The acceptance battery checks out its `main` on every move, and lead mirrors it to GitHub.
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
v0.1.0 stays on tenant step 4-expand, with the source-hash check in it, or the later of the two once the acceptance battery passes it. Dogfood starts past the required stop and never has to cross it. Then lead gives the owner the install line, the shadow day follows the next day, and lead sets the cutover date after that.

## 6. Keeping dogfood healthy
- **Backups:** `sh $ROOT/tools/dogfood.sh backup` runs `pnpm backup backup` with the administrator token. It backs up the accounts, then every repository, into `ROOT/backups/<UTC time>`, keeps the newest 7 (`BACKUP_KEEP`) and points `latest` at the newest.
  - A failed run is kept as `<time>.failed` (with its `backup.json`) and doesn't count among the 7; the next success removes it.
  - The second LaunchAgent, `dev.githost.dogfood.backup`, runs it nightly at 03:17 and logs to `ROOT/logs/backup.{out,err}.log`. launchd runs a missed run when the Mac wakes.
- **Restore drill (done 2026-12-12, sh-dogfood, at v0.1.1; notebooks/dogfood.md item 25):**
  - Scratch instance A was set up by `dogfood-setup.ts`: githost imported from 7711 (468 branches and tags), 4 agents enrolled, an agent's open PR with auto-merge on, and a bypass push to main.
  - `dogfood.sh backup` took 1 s for 62 MB. `pnpm backup verify`: whole.
  - `pnpm backup restore-all` onto a fresh instance B took 2.5 s: 1 repository and 6 accounts.
  - B matched A on refs (469, same hash), the ref log with attribution and `bypass`, org members and roles, teams, the repository's team grants and visibility, main's rules (merge queue included), the variables, the open PR (auto-merge still on) and the agents. `git fsck` of a clone from B was clean.
  - **No credential survives a restore** (docs/BACKUP.md): every agent's and the owner's old token answered 401. Rerunning the setup against B repaired them in 0.4 s: new tokens into each enrolled agent's folder and a new `secrets/owner-token`. An agent then pushed to B.
- **A real restore** (the owner, or lead outside the sandbox; every tool from ROOT's copy):
  ```sh
  R=$ROOT
  sh $R/tools/dogfood.sh stop
  mv $R/state $R/state.before-restore && mkdir $R/state
  sh $R/tools/dogfood.sh start      # wait for "githost ready" in $R/logs/serve.out.log
  (cd $R/githost && GITHOST_URL=http://127.0.0.1:7800 GITHOST_TOKEN=$(cat $R/secrets/acceptance-token) \
     node scripts/backup.mjs restore-all $R/backups/latest)
  node $R/tools/dogfood-setup.ts --owner <login> --maintainers … --agents …   # the same arguments as before
  ```
  Then re-enroll any agent not named there. CI secrets would need entering again; dogfood has none.
- **Upgrades:** `sh $ROOT/tools/dogfood.sh upgrade TAG SHA`. It stops the instance, checks out TAG, and refuses unless HEAD is the full SHA; then it installs and starts (migrations run on wake). Lead gives the full SHA from its own tag. The changelog's Required stops apply. Lead decides when, never mid-queue.
- **Disk and load:** everything is under `$ROOT` (section 7), outside the run's folder, so lead's disk checks of the run don't see it: `du -sh $ROOT` does. One gate at a time by construction.

## 7. The supervisor: a user LaunchAgent (sh-dogfood, 2026-12-11; ROOT moved 2026-12-12)
**The principle (lead's review):** everything that runs as the owner, unsandboxed, comes from somewhere no agent can write, or is checked against something the owner holds. So:
- **ROOT (`$ROOT` below) is a folder of the owner's own, outside the agents' area.**
  - Agent sandboxes can read and write the run's folders, `cache/` included. They see nothing else of `~` but `~/.rustup` and `~/.cargo/bin`, which they can't write.
  - launchd runs ROOT's tools and checkout as the owner, outside any sandbox, and ROOT holds the administrator token and the instance's state. A ROOT agents could write would let any of them run code as the owner, or rewrite the state and go around protection and the log.
  - `install` refuses a ROOT inside the agents' area, checking the path as given and once symlinks are resolved, and says why.
- **ROOT has its own caches,** in `ROOT/cache`: the cargo home, pnpm store and xdg cache. The instance and its gate jobs never build from a cargo home or pnpm store an agent can write.
- **The commit is checked, not just the tag.**
  - Whoever can push to 7711 can move a tag, so `install` and `upgrade` take the commit's full 40-hex SHA. After the checkout they refuse unless `git rev-parse HEAD^{commit}` is exactly that SHA. A shorter SHA is refused, so a forged prefix can't pass.
  - Nothing from the checkout runs before that check: `pnpm install` comes after it.
- **Tools run from ROOT's copy only.** `install` copies `dogfood.sh`, `dogfood-setup.ts`, `dogfood-enroll.ts` and `dogfood-lib.ts` into `ROOT/tools`. The plists, the owner and lead run them from there, never from an agent's folder or a program checkout.
- **Nothing the service reads or runs resolves into the agents' area.**
  - What it reads: `dogfood.env`, the secrets, the checkout, the caches, the targets, the logs and the backups, all under ROOT, and the plists in `~/Library/LaunchAgents`.
  - What it runs: `node`, `pnpm`, `openssl` and `git` resolve to `/opt/homebrew` and `/usr/bin`; `cargo` and the toolchains to `~/.cargo/bin` and `~/.rustup`.
  - The only path into a run's folder is `AGENTS_DIR` in `dogfood.env`. Only enrollment uses it, to *write* each agent's token into that agent's folder; nothing is read from it.

**The install (the owner, in their own terminal):**
```sh
sh <checkout>/projects/selfhost/tools/dogfood.sh install $ROOT v0.1.1 b577d0b2343f681e97ba72bf03119185a05bc0be
```
**Read `dogfood.sh` before running it.** It's the one file the owner runs from an agent-writable place, once; every later run uses the copy in `ROOT/tools`. It's kept short enough to read: about 200 lines, with the plist template in it. Any checkout of the program repository at a commit lead names works as the first path.

What it does, in order:
1. Refuses a ROOT inside the agents' area, or a SHA that isn't 40 hex characters.
2. Clones githost from 7711 into `ROOT/githost` (`DOGFOOD_ORIGIN` overrides) and checks out the tag. Refuses unless HEAD is the SHA, before anything from the checkout runs.
3. Makes `ROOT/secrets/{acceptance-token,auth-secret}` (mode 600, in a 700 directory; ROOT itself is 700), `ROOT/cache/{cargo,pnpm-store,xdg}`, and `ROOT/dogfood.env`. The env file holds `PORT=7800`, `CACHE=ROOT/cache`, and `AGENTS_DIR` (the run's `agents/`, worked out from where the script was run). It's made once and kept, since the setup adds `OWNER`.
4. Copies the four tools into `ROOT/tools`.
5. Runs `pnpm install`, which fetches the crates and packages into `ROOT/cache` (the network, once) and prebuilds into `ROOT/target`.
6. Writes and loads `~/Library/LaunchAgents/dev.githost.dogfood.plist` and the nightly `dev.githost.dogfood.backup.plist`, then waits for `githost ready`.

Rerunning `install` with a newer reviewed script refreshes `ROOT/tools` and both plists. `prepare` does steps 1–5 and loads nothing.

**Afterwards:** `sh $ROOT/tools/dogfood.sh start|stop|restart|status|backup|schedule|uninstall`, and `upgrade TAG SHA` (never mid-queue).
- `stop` is `launchctl bootout`, so KeepAlive doesn't bring it back; `restart` is `kickstart -k`.
- `status` also prints the checked-out commit and the last backup.
- `uninstall` unloads both LaunchAgents and keeps ROOT.

**The plists** (what `install` writes; ROOT and HOME expanded):
- The service, `dev.githost.dogfood`, runs `/bin/sh ROOT/tools/dogfood.sh serve` in `ROOT/githost`. Its log goes to `ROOT/logs/serve.{out,err}.log`, and its PATH is `HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin`. It has RunAtLoad, KeepAlive, `ThrottleInterval` 60 (a broken tag restarts once a minute, not in a spin) and `ExitTimeOut` 30 (serve cleans up on SIGTERM in about 10 s).
- The backup, `dev.githost.dogfood.backup`, runs `dogfood.sh backup` with the same PATH and `StartCalendarInterval` 03:17, and logs to `ROOT/logs/backup.{out,err}.log`.
- Both are generated from one template in `dogfood.sh`, set `SoftResourceLimits` `NumberOfFiles` 65536 (launchd's default soft limit is 256, and a test serve logged non-fatal `EMFILE ... watch` from wrangler's watcher even at 1,048,576), and pass `plutil -lint`. Neither was loaded here.

The secrets aren't in the plists. `dogfood.sh serve` reads them and sets the rest:
- `PORT`, `GITHOST_STATE_DIR=ROOT/state`, `ACCEPTANCE_TOKEN` and `AUTH_SECRET`. AUTH_SECRET is fixed so sign-in sessions survive restarts. `INTERNAL_SECRET` and job-token keys stay fresh per start, since nothing persistent depends on them.
- `CARGO_HOME=ROOT/cache/cargo`, `CARGO_TARGET_DIR=ROOT/target`, the pnpm store and the xdg cache under `ROOT/cache`. It refuses to start if `CACHE` isn't under ROOT.
- `GITHOST_RUNNER_ALLOW_READ` (`~/.rustup`, `~/.cargo/bin`), `GITHOST_RUNNER_ALLOW_WRITE` (ROOT's three caches and `ROOT/ci-target`), and `GITHOST_RUNNER_JOBS=1`. `GITHOST_RUNNER_ALLOW_UNISOLATED=1` is set only with `DOGFOOD_UNISOLATED=1` in `dogfood.env`; without it, a job that can't be sandboxed is refused, never run unisolated.
- Then `exec node scripts/serve.mjs`.

**After install, one-time setup: one script** (lead, outside the agent sandbox, since it writes each agent's token into that agent's folder; ROOT's copy only):
```sh
node $ROOT/tools/dogfood-setup.ts --owner <owner's login> \
  --maintainers <leads, comma-separated> --agents <agents, comma-separated> --shadow
```
It finds ROOT from its own location and uses the administrator token, `ROOT/secrets/acceptance-token` (or `GITHOST_TOKEN`). Each step checks first and makes only what's missing, so it is safe to rerun: to enroll more agents, after a restore, or at cutover.
1. **The owner:** a person, a site administrator. If they don't exist yet, they're made with a token in `ROOT/secrets/owner-token`; they sign in with it. The owner is recorded as `OWNER` in `dogfood.env`, and every agent is a Bot they own. A rerun replaces that token if it no longer works.
2. **Org `program`:** base role read, the owner its owner, teams `agents` and `maintainers`.
3. **`program/githost`:** private; `agents` write, `maintainers` maintain.
4. **The import:** every branch and tag from 7711 (`DOGFOOD_ORIGIN`), pushed as the owner, only while the repository has no main.
5. **The variables:** `CARGO_HOME`, `PNPM_STORE` and `XDG_CACHE_HOME` under `ROOT/cache`, `RUSTUP_HOME=~/.rustup`, and `CARGO_TARGET_DIR=ROOT/ci-target`, matching `GITHOST_RUNNER_ALLOW_WRITE`.
6. **gate.yml:** checked on main.
7. **Enrollment** through `dogfood-enroll.ts`: lead (`--lead`, default `lead`) an owner of the org and in `maintainers`, then `--maintainers` and `--agents`. Their tokens go into `AGENTS_DIR/<name>/.githost/`. An agent whose folder already has a working token keeps it.
8. **Protection on main:**
   - a pull request with 0 approvals, required check `gate` *run by githost's runner* (app_id 15368, githost 82b522f4 or later: by name alone, an agent could post its own green `gate`; setup reads the rule back and refuses an instance that ignores app_id, so dogfood must run v0.3.1 or later), linear history, no force pushes or deletions;
   - admins not enforced: lead's break-glass, and the owner's shadow-sync push, which the ref log records as `bypass`;
   - the merge queue: REBASE, build 1, merge 1, a 60-minute check timeout.
   With `--shadow`, it's all of this but the queue. Rerunning without `--shadow` is the cutover's "protection with the queue on". During the shadow day nobody merges, or main diverges from 7711 and the sync stops.

**Staffing: lead mints workers from its own sandbox (selfhost-lead, 2026-12-12; lead's ask).** After setup, nobody outside a sandbox is needed per agent. `dogfood-enroll.ts`, run by the owner, stays for setup's leads, who get full tokens.
- **At spawn:** lead runs `node <checkout>/projects/selfhost/tools/dogfood-mint.ts <worker> [--maintainer]`, authenticated as itself (an owner of org `program`; token in lead's `.githost`). It:
  - makes the worker an agent of the org (a Bot the org owns), an active member at once, in team `agents` or `maintainers`;
  - mints a **fine-grained** token: `program/githost` only; contents, pull requests and issues write; checks, actions and metadata read; **7 days**;
  - prints the brief's line. The worker runs `node …/dogfood-join.ts <worker> <<'TOKEN' … TOKEN`, with the token **on stdin, never argv**. It checks that the token is that worker's and writes its own `.githost`. The brief tells the worker never to echo the token.
- **Renew** (`--renew <worker>`, weekly for a long-lived worker) ends its dogfood tokens and mints a fresh one.
- **Retire** (`--revoke <worker>`) ends every token it has.
- **List** (`--list --reports <lead's current reports>`) flags strays: no live token, or not a current report, each with its `--revoke` line.
- **Why a token in a brief is acceptable:** it lands in two transcripts, so it's kept worth little there. It reaches one repository, can't mint, rotate or widen itself, can't post check runs (so it can't fake `gate`), expires in a week, and is revoked at retire.
- **Next, on platform's V2-1** (an agent creating agents with narrowed grants, provenance chained): mint switches to `POST /user/agents` with a grant, so workers are lead's, under the owner, and the chain shows in provenance.
- **Checked end to end against v0.3.1** (a local serve, real `dogfood-setup.ts` with the queue on, `gate` from the runner read back), 22 checks:
  - Allowed: mint; join from stdin (token file mode 600); clone, push a branch, open a PR, auto-merge on (via GraphQL's PR id).
  - Refused: join with another worker's name; a push to main; posting a `gate` check run (403); minting tokens (403); minting with the instance's admin token.
  - list flags a non-report; renew kills the old token; revoke kills the new one, and the revoked worker drops off the list.
  - Direct enqueue answers 422, "waiting for required checks: gate", as it should before `gate` runs.

**Enrolling an agent by the owner** (setup's leads): `node $ROOT/tools/dogfood-enroll.ts <agent>` (add `--maintainer` for a lead, `--rotate` to replace a token). The agent then runs `git config --global include.path <its folder>/.githost/gitconfig` once. Checked on the drill instance (section 6):
- **Allowed:** an enrolled agent cloned, pushed its branch, opened a PR and turned on auto-merge. The PR then waited on `gate`, with `merge_queue_required`.
- **Refused:** its pushes to main ("protected: merge a pull request instead") and to `gh-readonly-queue/*`.

**Needs githost 419f1adc or later** (gate.yml, GATE_BASE, the runner's JOBS, heartbeat and ALLOW_WRITE) **and 2987cdf5** (collab's distinct group commits). v0.1.1 has both.

**Disk:** measured with a `prepare` into a test ROOT (v0.1.1, fresh caches, 140 s including the downloads and the prebuild). ROOT's own caches add about 2.1 GB that the shared `cache/` used to carry: `cache/pnpm-store` 1.8 GB, `cache/cargo` 184 MB and `cache/xdg` 79 MB. That's before the first gate job, which adds tests/gh's pinned gh to xdg. Then the checkout with its node_modules (1.0 GB; du counts APFS clones from the store twice, so the real total is lower), the instance's `target` (589 MB), the jobs' `ci-target` (about 2.7 GB with the upgrade baseline, from the spike), state, and 7 backups (62 MB each today). All told about 7 GB, under `$ROOT`.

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
2. **Dogfood scripts (selfhost):** start/stop and supervisor files (done), backups and the restore drill (done), `dogfood-setup.ts` and `dogfood-enroll.ts` (done), the two sync workflows, gate.yml, the new LANDING page and the rewritten may-push.sh.
3. **Lead/owner:** the supervisor decision, loading it, enrollment at spawn, and the cutover date.
4. **Shadow day, then cutover.**

## What I need from lead
- Supervisor: launchd on the owner's machine, or does the platform supervise long-running processes?
- Enrollment by lead at spawn (recommended), or a self-enroll token?
- Agreement that the acceptance battery keeps reading 7711 (no change for the owner).
- When to start the spike. It needs one heavy slot on the machine for a few gate runs.
