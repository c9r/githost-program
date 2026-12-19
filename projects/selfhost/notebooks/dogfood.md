# selfhost: dogfood spike (sh-dogfood)

Does githost's full gate run as a githost CI job on a local instance's native runner, how long does it take against running it directly, and what fights? Started 2026-12-11 on githost main 29b70a32. Plan: `../LANDING-ON-GITHOST.md`.

## Setup (2026-12-11, 20:20–20:37)
- Instance: a clone of main 29b70a32 at `cache/dogfood-spike/instance`, `scripts/serve.mjs` with `PORT=7790`, `GITHOST_STATE_DIR=cache/dogfood-spike/state`, `CARGO_TARGET_DIR=cache/target-sh-dogfood/instance`, `GITHOST_RUNNER_ALLOW_UNISOLATED=1`, `AUTH_SECRET` fixed, under `bounded.sh 28800`. The runner logged `sandbox: NONE (sandbox-exec: sandbox_apply: Operation not permitted)`, as expected inside an agent session.
- `pnpm install --frozen-lockfile --offline` in a fresh clone: **4 m 56 s at load ~200**, most of it the postinstall prebuild (`build.mjs --prebuild`, a release build of engine, runner, wasm and web). A CI job must set `GITHOST_SKIP_PREBUILD=1`; the gate builds anyway.
- Repository `acceptance/githost` through `/acceptance/repos` (writer `lander`), main pushed (4 s). Repository variables for the toolchains and caches (`CARGO_HOME`, `RUSTUP_HOME`, `CARGO_TARGET_DIR=cache/target-sh-dogfood/ci`, `PNPM_STORE`, `XDG_CACHE_HOME`), since the runner passes only PATH, USER and LOGNAME.
- Protection on main: required check `gate`, 0 approvals, linear history, merge queue (ALLGREEN, build 1, merge 1, REBASE, 60 min timeout).
- PR #1, branch `sh-dogfood/gate-ci` (999b62c9): `.github/workflows/gate.yml`, gate.mjs `GATE_BASE`, images.yml GitHub-only.

## Found so far
1. **The plan's "pull_request runs only tsc and unit" needs the same job name.** The queue admits a PR only once the rule's required checks pass at its head (docs/API.md, Merge queue), so a `gate` check must exist on the PR head. gate.yml has one job, `gate`, which runs `--only tsc,unit` on pull_request and the full gate on merge_group.
2. **gate.mjs's `touches()` diffs `origin/main...HEAD`.** A CI checkout has no `origin/main`, so git fails, `touches` answers "yes", and every job would run ui, the web/signin browser passes and unit's in-browser checks. Fixed: `GATE_BASE` (the merge group's `base_sha`, or the PR's base sha), with `fetch-depth: 0` (githost is 42 MiB, 781 commits).
3. **images.yml would fail on every main push touching crates** on a githost instance (`docker/*` actions are refused). Its job now has `if: github.server_url == 'https://github.com'`.
4. **The gate's load wait** (`tests/load.mjs`, 1-minute load ≤ 30) would spend the job's timeout on a machine at load 60–280. gate.yml sets `GATE_NO_WAIT=1`: the queue serializes gates, which is what the wait approximates.
5. **Under launchd, `sandbox-exec` works**, so the runner would pick it even with `GITHOST_RUNNER_ALLOW_UNISOLATED=1` (that variable only allows running *without* one). Its profile denies writes outside the job directory and reads of home directories, and every cache the gate needs is under the owner's home folder. See "Isolation under launchd" below.
6. **The queue landed PR #1 without the full gate** (run 2 cancelled, main → 999b62c9 at 04:41:26, 0.05 s after enqueue). PR #1's head was already on main's tip, so the REBASE group *was* the head commit (githost fast-forwards a REBASE group onto an unchanged base, by design: tests/api/queue.mjs "REBASE onto an unchanged base fast-forwards: the group is the pull request's own head"). The head's quick `gate` (tsc, unit) already passed at that SHA, so `settleChecks` found the required check met and landed it; the merge_group run was cancelled when the group went. GitHub's rebase-merge always makes new commits, so the common pattern (a quick PR job and a full merge_group job under one check name) is safe there and isn't here. **Workaround in gate.yml (0b7b59c6):** on pull_request, if the head contains the base's tip, run the full gate. **Proper fix, collab's call:** a queue group's required checks count only check runs requested for the group (or the queue always makes a new commit, as GitHub does).
7. **One gate at a time can't be a concurrency group.** GitHub's rules (which githost follows) cancel a waiting run when a newer one joins the group: a waiting merge_group run would be cancelled by the next one (failing that entry), or a PR's check by another PR's. And top-level `group:` can't use `github.run_id` (empty at registration). The right tool is the runner's job slots: `GITHOST_RUNNER_JOBS=1` (new; `--jobs` existed but serve can't pass it).
8. **A job waiting for a runner slot sends nothing**, and the gateway ends a run after 10 minutes without word ("Runner stopped reporting", ci/store.ts watchdog). With one slot, a PR job queued behind a 20-minute merge-group gate would fail. Runner fix: `Slots::take_reporting` reports the job `queued` every heartbeat (30 s) while it waits.
9. **The suites' logs are deleted with the job's directory** (gate.mjs keeps them in `$TMPDIR/githost-gate-*`, and the job's TMPDIR goes when the job ends). A failure would leave only "api/2 FAILED (exit 1)". gate.mjs now folds each failed suite's last 200 lines into the job log under GITHUB_ACTIONS, with an `::error` annotation.
10. **Job #1 (PR #1, tsc+unit, cold build into an empty target): 3 m 35 s** at load 40–140: install 2.3 s (shared pnpm store, prebuild skipped), build 161 s, tsc 2 s, unit 53 s.
11. **Full gate as a job vs. directly (same commit 0b7b59c6, same warm `CARGO_TARGET_DIR`):**

    | | wall | build | cargo | unit | api/1 | api/2 | web | battery | upgrade | mean 1-min load |
    |---|---|---|---|---|---|---|---|---|---|---|
    | job (run 4, att. 1) | 913 s (+4 s checkout, install) | 90 s | 127 s | 121 s | 189 s | 823 s | 190 s | 206 s | 185 s | 45 (max 121) |
    | direct | 880 s | 36 s | 69 s | 110 s | 189 s | 844 s | 187 s | 265 s | 122 s | 49 (max 72) |
    | job (run 4, att. 3) | 1045 s | 90 s | 86 s | 98 s | 156 s | 954 s | 149 s | 186 s | 100 s | 53 |

    The runner costs nothing measurable. api/2 (~14–16 min) is the gate's wall time everywhere, so the rest is noise from load. The job's build was 90 s, against 36 s directly: the job's checkout has fresh mtimes, so build.mjs's web build and cargo's fingerprints for the workspace crates redo some work. That's a fixed cost of about a minute.
12. **Flakes that would fail queue entries:** signin "sign-ups are limited per address" (run 4/1). miniflare's limiter windows are aligned to the wall clock, so 70 attempts straddling a minute never reach 61 in one window. Fixed: 130 attempts (c148d92f). Also api/2 "merge queue: dequeue" (direct run): 404, because the PR landed before the DELETE. Same root cause as item 6 (its head was on main's tip with a passing check, so the group fast-forwarded and landed at once). collab's distinct-group-commit fix removes it. api/2 failed again in run 4/3, and its FAIL line wasn't in the folded 200-line tail (605 lines, summary tables last). gate.mjs now folds the FAIL lines first (fcbc7dde). **In a queue, every flake is a failed landing and a 15-minute re-run:** the gate's flakes matter more than they do today.
13. **Platform restart (21:2x), observed:** serve got SIGTERM and shut down through its handler (`wrangler exited (143)`); state survived (PRs, runs, protection, variables). The in-flight run's job was ended by the gateway's watchdog 10 minutes after its last report ("Runner stopped reporting", failure), and the queued one ended `cancelled`. The new runner removed the stale work directory at start. So a restart costs a re-run, not data. Under launchd it would restart in ~30 s (KeepAlive). The in-session instance stayed down until I restarted it.
14. **A branch older than gate.yml gets no `gate` check at all** (the workflow is read at the head), so it can never enter the queue until rebased. That's moot after cutover, since everything branches from main with gate.yml, but in-flight rows imported at cutover must be rebased first.
15. **Runner's `queued` heartbeat confirmed live:** job 7 waited behind run 4 and posted `/internal/ci/jobs/…/7` every 30 s (the restart cut the test short of the 10-minute mark).
16. **More runs (22:00–23:20, load 75–150, three more platform restarts):**
    - PR #2's full gate on pull_request, run 6: **all green, 1090 s** at mean load 75. It landed by fast-forward through the queue.
    - PR #4 (the runner change, branched before PR #2 landed): quick check 241 s. Then **a real merge group**: a new group commit on `gh-readonly-queue/main/pr-4-…`, with a merge_group full gate.
      - Run 9 was killed by a restart after ~27 min. The watchdog ended it at +10 min ("Runner stopped reporting"), the entry left with CI_FAILURE, and **auto-merge was turned off** (GitHub does the same). Re-enabling it built a fresh group (c629c787).
      - Run 10 completed in **1511 s at mean load 144** and failed on api/2 "merge queue: dequeue". That's 3 of the 5 full gates so far, the same root cause as item 6, and the FAIL-line fold showed it directly in the job log. The entry left with CI_FAILURE and the group ref was deleted, all as documented.
      - Run 11 (group 989b3a96) is going.
17. **Landing:** sh-dogfood/land on githost main 0c61b0a8. It has gate.yml, images.yml, GATE_BASE and fold, the signin fix and the runner change, merged over managed-harden's a5588f2a (job_users / Fallback). Runner tests: 45 green. LANDING row `sh-dogfood/land`.
18. **PR #4 landed end to end through a real merge group** (spike run 11): a group commit of its own, a full merge_group gate **1248 s at mean load 92, all green**, and main fcbc7dde → 989b3a96 attributed to `lander` in the same second.
19. **collab's fix (2987cdf5), re-checked on the spike** (instance at main+fix+sh-dogfood/land, repository `githost2`). The PR #1 scenario: a PR whose head 51dde12d was main's tip. Its quick check (tsc, unit) passed, and enqueuing it built group **09fe91f6**, a distinct commit (author sh-dogfood, committer lander, the enqueuer), which got a full merge_group gate. gate.yml's interim exception is dropped (51dde12d).
20. **"a push without workflow files starts no runner" (api/2 ci)** failed 3 of 3 in my checkouts, including main 2987cdf5 with `--shard ci`, while managed-lead's pass. [1,1,0] is what a pre-harden-8 engine gives. The likely cause is a stale engine in my much-switched shared target (cache/target-sh-dogfood/ci). Rerunning on a fresh target. Agreed with both leads: binaries embed a `src-<hash>` of their inputs (build.rs), and serve refuses a mismatch or "unknown", at start and where it first talks to the runner. sh-dogfood builds it after the spike.
21. **Item 20 was mine:** on a brand-new CARGO_TARGET_DIR the ci test passes (api/1, api/2, tsc, unit and billing green on 419f1adc, 915 s). The old shared target served a pre-harden-8 engine. The source-hash check (agreed with selfhost-lead and managed-lead) makes that a refusal instead of a wrong result. It's next.
22. **Landed:** githost main **419f1adc** (cc37db9c..419f1adc): gate.yml, images.yml GitHub-only, GATE_BASE, failure folds, the signin flake fix, and the runner's JOBS, heartbeat and ALLOW_WRITE. Its full gate ran as a githost merge_group job on the spike: githost2 group 09fe91f6, all green, 1260 s at load 118.
23. **Cleaned up:** the spike's state, instance checkout and targets are deleted (cache/target-sh-dogfood/fresh is kept for the hash work). Logs and load samples stay in cache/dogfood-spike/.

## 24. Source-hash check landed (sh-dogfood, 2026-12-12)

Landed on githost main as 132bf33f (managed-lead reviewed 8784ce06). Why: my stale shared target served an old engine, and the ci test failed for code that wasn't under test (item 22).
- **The binaries:** engine and runner `--source-hash` print `src-<24 hex>`, which `crates/source-hash.rs` computes in each build.rs. The hash covers Cargo.toml, Cargo.lock, .cargo, the crate itself and crates/wire.
- **Serve:** scripts/build.mjs `staleBinary` compares against the checkout. serve refuses a stale or unknown engine and exits; it doesn't start a stale runner. tests/api/ci.mjs fails on a stale runner.
- **Production:** no gateway check, since images are built from the deployed commit.

Measured:
- Node and Rust hashes agree.
- Editing crates/runner flags the runner stale, and a plain cargo build clears it (cargo reruns build.rs on any change in an input directory).
- The cost: editing any file in an input directory, a README included, rebuilds that binary.

Full gate green, 1048 s. v0.1.1 carries the check (selfhost-lead): it landed ahead of 4-contract.

## 25. Backups, the restore drill, and the setup script (sh-dogfood, 2026-12-12)

Built at selfhost-lead's request. Everything ran on two scratch instances at v0.1.1 (b577d0b2), on ports 7890 (A) and 7891 (B), outside launchd; the plan is in LANDING-ON-GITHOST.md sections 6 and 7.
- **The setup, on A:**
  - `dogfood-setup.ts` on an empty instance took 6.3 s: the owner, org, teams and repository; an import from 7711 (468 branches and tags, 5 s); the variables; the gate.yml check; enrolling lead, a maintainer and 2 agents; protection with the queue.
  - A rerun made nothing new, and agents kept their working tokens. `--shadow` dropped only `merge_queue` from main's rules, and a rerun without it brought it back.
- **The agent's view:** with `include.path` of its gitconfig, agent-a cloned and pushed its branch. Its push to main was refused ("protected: merge a pull request instead"), and so was its push to a `gh-readonly-queue/` ref. Its PR with auto-merge showed blockers `required_status_checks` (pending) and `merge_queue`.
- **The owner's push to main (the shadow sync's path)** went through, logged with `reason: bypass`.
- **Backups:**
  - `dogfood.sh backup` took 1 s and 62 MB (accounts.jsonl, 7 accounts, plus program/githost), and `verify` said whole.
  - BACKUP_KEEP=2 over 3 runs kept 2. Names need seconds, since two runs in one minute collided as `%H%M`.
  - With the instance down, the run is kept as `<time>.failed`, the latest stays the last good one, and the exit is non-zero.
- **Restore:**
  - `restore-all` onto a fresh B took 2.5 s: 1 repository, 6 accounts made, 1 already there (the built-in `acceptance` org, presumably).
  - A snapshot of B (refs and their hash, the last 3 log entries with agent and reason, teams, members, team grants, visibility, rules, variables, PR #1, the owner's agents) was identical to A's.
  - Every old token answered 401 (docs/BACKUP.md).
  - The setup rerun on B repaired them in 0.4 s. It now also rotates the owner's token when `secrets/owner-token` exists but is dead, and leaves alone an owner who claimed the instance without the file.
  - Clone and `fsck` of B were clean, and agent-a pushed to B.
- **Gotchas:**
  - `/api/repos/:repo` takes the full name as one encoded segment (`program%2Fgithost`); `/api/v3` takes owner/name.
  - In an agent session, the runner refuses jobs: sandbox-exec can't nest, and ALLOW_UNISOLATED is no longer set.
- **Open, for lead and the owner:**
  - `ROOT/secrets` sits under `cache/`, which every agent sandbox can read, so the administrator token isn't private to lead. My recommendation is to move the secrets out of `cache/` before cutover.

## 26. ROOT out of agents' reach (sh-dogfood, 2026-12-12)

From lead and selfhost-lead's review of 1380590. `cache/` is readable *and writable* from every agent sandbox, and launchd runs ROOT's script and checkout as the owner. With ROOT there, any agent could run code as the owner or rewrite the state. The fix, in dogfood.sh and LANDING-ON-GITHOST.md sections 6 and 7:
- **ROOT moves to `$ROOT`:**
  - `install` refuses a ROOT inside the agents' area, checked as given and once resolved, before creating anything.
  - The caches are ROOT's own (`ROOT/cache`). `serve` refuses a CACHE outside ROOT.
  - The four tools are copied into `ROOT/tools`; the plists and the docs use those copies only. The Node tools find ROOT from their own location.
- **The commit is checked:** `install ROOT TAG SHA` and `upgrade TAG SHA` refuse unless HEAD is exactly the full 40-hex SHA, checked before `pnpm install`.
- **What the service touches:** nothing it reads or execs is in the agents' area. node, pnpm and openssl are under /opt/homebrew, git under /usr/bin, cargo under ~/.cargo/bin. `AGENTS_DIR` is only written to, by enrollment.

Checked from my sandbox, with ROOT under my folder and `DOGFOOD_ALLOW_AGENT_ROOT=1`, the switch that exists for testing only:
- **Refusals:**
  - A ROOT under the agents' area: refused, with the reason, and nothing was created.
  - A short SHA (`b577d0b2`): refused.
  - v0.1.0's full SHA for v0.1.1: refused, naming both commits, with no node_modules made.
- **A real `prepare`:** 140 s with fresh caches from crates.io and npm. Caches: pnpm-store 1.8 GB, cargo 184 MB, xdg 79 MB, about 2.1 GB extra. ROOT came to 3.6 GB before any CI. ROOT and secrets are 700.
- **From ROOT/tools:**
  - `serve` was ready on 7892.
  - `dogfood-setup.ts --shadow` imported 472 refs in 4 s, with variables pointing into ROOT/cache.
  - `backup` took 2 s for 62 MB, and `status` showed v0.1.1 at the full SHA, healthz ok and the last backup.
- **New issue:** the gateway logged `EMFILE: too many open files, watch` three times, which wasn't fatal. launchd's default soft maxfiles is 256, so both plists now set `SoftResourceLimits NumberOfFiles 65536`. Both lint.
- **Open, for the shadow day:**
  - The ui suite launches Chrome from /Applications inside a job's sandbox, and that's untried.
  - The owner's `install` is the real test of everything here.

## 27. Enrollment against planted symlinks (sh-dogfood, 2026-12-12)

From selfhost-lead's review of d5d723a. `enroll` runs as the owner, unsandboxed, in `agents/<name>/.githost`, which the agent controls.
- **(a)** A `token` symlinked to ROOT's admin token was read, passed `/api/me`, was "kept", and was written into the agent's git-credentials.
- **(b)** Writes followed planted links.

Fixed in dogfood-lib.ts:
- The name must be a plain login.
- `lstat` the agent's folder and `.githost`, refusing a symlink or a non-directory, and require `realpath(.githost)` to be exactly `realpath(AGENTS_DIR)/<name>/.githost`. Checked again just before writing.
- The token is read with `O_NOFOLLOW`, and kept only if `/api/me` says `login` is the agent and `kind` is agent.
- Each file is written to a fresh random name with flag `wx`, then renamed over the target. The rename replaces a link; it never follows one.
- **What remains:** a race between check and write by an agent swapping its folder, since enrollment and the agent share a uid. That's a window now, not a plant.

Tested with a stand-in for githost's API, planting each case in a test agents dir: 16/16 passed.
- The agent's own working token is kept.
- A token symlinked to the admin token is replaced by the agent's own; the admin token appears nowhere, and its file is untouched.
- Another agent's working token, as a plain file, isn't kept.
- gitconfig and git-credentials symlinked to an owner's file: the file is untouched and the link replaced.
- `.githost` as a symlink, as a plain file, or the agent folder as a symlink: refused.
- `../x`, `a/b`, `..`, `-x`, `x-` and 40 characters: refused.
- No temp files are left.

## 28. Dogfood becomes the owner's live view of this program (selfhost-lead, 2026-12-12)
The owner's reframe: a githost repository is a program's record, not code. dogfood now hosts this program repository, `githost/program`, private, mirrored from 7711 every minute. It's in LANDING-ON-GITHOST.md, "Now".
- **Mirror:** `dogfood.sh mirror` with `MIRROR=in` copies exactly (`--force --prune`), so rewritten and deleted branches follow. It pushes as agent `mirror`, and so does setup's first import. An earlier cut imported as the owner, so every branch said "pushed by you"; a browser check caught it. The token goes to git through `GIT_CONFIG_*` env, never argv. `out` never forces or deletes.
- **No branch protection** while mirroring: an exact copy needs force pushes and deletions. An earlier cut protected main and project/*, and the mirror's rewrite and deletion were refused.
- **Install:** `install … --owner LOGIN` runs setup and puts the sign-in token on the clipboard. The sign-in form takes the login *and* the token.
- **Setup** retries a connection that fails outright: after a 173 s first import, the next API call once hit an instance still busy.
- **Tested** against a fresh local serve at v0.3.1 (tools/dogfood-mint.test.sh): 25/25. That covers setup, private, signed-out refusal, mirror in (new, rewritten and deleted branches, authors kept), staffing (mint, join, clone, commit to a project branch and main, PR, no token minting, can't make the record public, list, renew, revoke, admin token refused) and mirror out. Then headless Chrome signed in as the owner with login + token and landed on githost/program's file view, with no branch attributed to the owner.
- **Not tested here:** launchd itself (the plist passes `plutil -lint`; the owner's install is its first real run) and the 7711 → dogfood mirror against live 7711 with agents pushing.
- **First import of this program repository:** 173 s, 19 branches and tags. A mirror pass with changes: about 1 s.

## 29. A terminal program, not launchd (selfhost-lead, 2026-12-12; the owner's choice)
`dogfood.sh start ROOT TAG SHA --owner LOGIN` the first time; `ROOT/tools/dogfood.sh start` after. It's one foreground process:
- serve runs as a background child, with setup on every start (idempotent);
- the ready line gives the URL and where the token is;
- a mirror pass runs every minute;
- traps on INT, TERM, HUP and EXIT stop serve (TERM, 30 s, then KILL) and wait.

The LaunchAgents, `install`, `upgrade`, `schedule` and `uninstall` are gone; `backup` stays, by hand.

**Tested (tools/dogfood-start.test.sh, v0.3.1, ROOT under $TMPDIR with DOGFOOD_ALLOW_AGENT_ROOT=1):**
- Refused: a ROOT in the agents' area, a short SHA, and a checkout moved off the release.
- First start ready in 288 s with the build kept, mostly the first import of this program repository (131 s); a later start in 94 s with no rebuild.
- The repo is private and the mirror ran.
- Ctrl-C, both times: "stopped" within 3–4 s, no process left in the process group (`kill -0 -PGID`), and every port it opened is closed.

**Fixed along the way:**
- Setup imported githost's code: `DOGFOOD_ORIGIN` meant two things. The record's source is now `DOGFOOD_RECORD_ORIGIN`.
- Setup enrolled lead into lead's folder; it now only does so with `--enroll`.
- `pbcopy` failing under `set -e` ended the start; the clipboard is now best-effort.
- The loop stops if serve dies on its own.

**A harness lesson:** a script started with `&` from another script inherits SIGINT ignored, and a shell can't trap a signal ignored on entry. So the test restores SIGINT to default (perl) before exec, as a terminal has it.

## 30. TypeScript, and staffing on v0.4.0 (selfhost-lead, 2026-12-12)

The owner asked for no JavaScript anywhere. The dogfood tools are now plain `.ts`, which Node 26 runs as they are. They pass `tsc` with strict settings and `noUncheckedIndexedAccess`; `tools/tsconfig.json` documents how to run it. The tests' inline `node -e` became `tools/json-field.ts`. dogfood.sh runs the release's `scripts/serve` and `scripts/backup` as `.ts` or as `.mjs`, whichever the pinned release has, so it works across githost's own conversion.

Tested end to end against v0.4.0: the start test 22/22 and the mint test 24/24. What the mint test found:

- **Agents make agents differently in v0.4.0.** Lead makes a worker through `POST /api/v3/user/agents` with a grant: `githost/program` only, with contents, pull requests and issues write and metadata read. The worker's creator is lead, so it can never do more than lead can, and the grant holds even if a team gives it more. The org's own agents path refuses an agent ("agents make agents through POST /api/v3/user/agents").
- **The workers' owner decides whether they join the org at once.** An agent's agents share its owner. Only agents the org or the inviter owns join without an invitation (`inviteMemberOrAdd`). Lead had been enrolled as the owner's agent, so its workers were invitations in the owner's inbox. Enrollment now makes lead, and anyone enrolled, an agent of org `githost`, as `mirror` already was. Workers join at once, and lead revokes them as an org owner. Enrollment refuses an existing agent that belongs to someone else, and says why.
- **`dogfood.sh mirror`** (a single pass) is back. The test needed it, and the owner can use it to refresh without waiting the minute.

## 31. Upgrading dogfood (selfhost-lead, 2026-12-12)

`tools/dogfood-upgrade.test.sh FROM_TAG FROM_SHA TO_TAG TO_SHA` tests the owner's upgrade: `dogfood.sh start ROOT TO_TAG TO_SHA` run on an existing ROOT. Before the upgrade the test makes real use: the owner, lead enrolled, a worker lead made, its pushed branch and its open pull request. Afterwards it checks that all of it survived and still works: tokens, the private record, main, the branch and pull request, a push after the upgrade, making and revoking a worker, the mirror. Then a plain start runs the new release without a rebuild. From v0.4.0 to v0.5.0: 28/28. The rebuild took about a minute with the target kept, and the state was 1.2 GB.

Two changes to dogfood.sh came with it:

- **It refuses to move the release while something answers on its port.** Before, it would have checked out the new tag under the running instance.
- **It keeps the state as it was:** `ROOT/state.before-upgrade` (an APFS clone, so instant), with `.release` beside it naming the release it came from. githost's migrations go forward only, so that release with this copy is the only way back.

The tests now share one build target and cache (`DOGFOOD_CARGO_TARGET_DIR`, `DOGFOOD_CACHE`; 2.6 GB). Each test deletes its instance when it exits, unless `KEEP=1`. The platform had removed 16 GB of test instances when the disk ran low. The owner's ROOT keeps its own build, as before. The v0.5.0 fresh start passes 22/22.

The upgrade from v0.5.0 to v0.5.1 passes 28/28. v0.5.1 is the first release whose githost scripts are TypeScript (`scripts/serve.ts`), and dogfood picks them up. It also brings a Repo migration (the record summary). The state was 1.3 GB.

## 2026-12-12 (sh-standards): the tools read as githost's coding standards

dogfood-lib, -setup, -enroll, -mint, -join: no implicit boolean conversions (`=== undefined`, `!== ""`, `> 0`, `=== true`); `undefined` instead of `null` for scalars (`readPlain`, `kept`, `mirrorToken`, empty API bodies; calls with no body pass `undefined`), `null` only in the wire types (`Token`, `Agent`, `Account.owner`). `||` defaults that meant "unset or empty" are now `nonEmpty(...) ??` (new in dogfood-lib, with `errorMessage` replacing the `(e as Error)` casts). Each API answer is typed once, at the one parse; join reads `/api/me` as `unknown`. The symlink guards (agentDir, readPlain, writeSecret) are untouched, as are messages, flags and behavior. `exactOptionalPropertyTypes` was tried and left off (fetch's `body: undefined`).

Against v0.5.3: `tsc -p projects/selfhost/tools` clean; dogfood-mint.test.sh 0 failures; dogfood-start.test.sh 0 failures on the final run. One earlier start-test run failed "import with credential" (a push to the just-recreated repo answered "stale info (fetch first)" on a few refs); the same code passed on the next run, as did the original code, so it looks like a race with the instance's own mirror pass, not this change. Worth a look on its own.

## 2026-12-13 (selfhost-lead): an upgrade fetches its own crates

The owner's upgrade from v0.7.14 to v0.7.16 failed in serve's `cargo build --release --locked --offline`, which couldn't find `math-core` (new in v0.7.16 with the MathML work). The cause: pnpm found its lockfile unchanged, skipped the root postinstall, and so skipped its `cargo fetch --locked`. dogfood.sh now runs `cargo fetch --locked` itself after `pnpm install`, with ROOT's CARGO_HOME, so an upgrade that adds a crate gets it whatever pnpm decides. Tested with dogfood-upgrade.test.sh from v0.7.14 to v0.7.16 (math-core absent, then present) on a cold shared cache: 0 failures, the state 1.8 GB before the upgrade. The test instance and the shared build were deleted afterward.

## 2026-12-13 (selfhost-lead): how a tools fix reaches ROOT

Lead pointed out that the crate-fetch fix never reached the owner. They run ROOT/tools/dogfood.sh, and `start ROOT TAG SHA` from there copies the script onto itself. The question was how a fix to the tools reaches someone who only ever runs ROOT's copy.

ROOT/tools runs as the owner, unsandboxed, and it sits outside the agents' area for exactly that reason. The program repository is agent-writable. So ROOT doesn't update itself from it. A tools fix reaches ROOT the way a release does: by the owner's choice of an exact commit.
- `sh ROOT/tools/dogfood.sh tools SHA` takes the tools from the program repository at that full 40-hex commit. It fetches from the record's source into ROOT/mirror.git and falls back to what the mirror has. It refuses a short SHA, a commit it can't find, a commit missing any tool, or a dogfood.sh that doesn't parse (`sh -n`), and changes nothing when it refuses. It moves the files into place with mv, so a running dogfood keeps the file it opened and takes the new ones at its next start. It records the commit in ROOT/tools.sha and names the tools commits since the last one.
- Each start compares ROOT's tools with program main's, through the mirror, which has them already. When they differ, it prints the commit's subject and the exact `tools <sha>` line. Taking it stays the owner's choice.

Tested by dogfood-tools.test.sh, which needs no githost build: 0 failures.

The first time is a bootstrap, since the owner's current dogfood.sh has no `tools` command. While dogfood runs, its mirror holds every branch of the program repository, so two lines from ROOT do it, with nothing from an agent's checkout:
`git -C ROOT/mirror.git show SHA:projects/selfhost/tools/dogfood.sh > ROOT/tools/dogfood.sh && sh ROOT/tools/dogfood.sh tools SHA`.

## 2026-12-14 (selfhost-lead): moving the record's master

The program's record moves from 7711 (agent-programs' daemon) to a githost as master: step 1 of "This program runs on githost" (issues/program-record-on-githost.md). dogfood now does the githost side.

**The procedure.**
1. **Run the master as a service**, so it doesn't stop when a terminal closes. `sh ROOT/tools/dogfood.sh service install`, then `service start`. It runs ROOT's `dogfood.sh start` as a macOS LaunchAgent with KeepAlive, starts at login, and logs to ROOT/logs/dogfood.log. To upgrade: `service stop`, then `dogfood.sh start ROOT TAG SHA --install-only` from the new tools, then `service start`.
2. **The owner's side stops writes to 7711.** Agents stop pushing there; the daemon can hold them.
3. **`sh ROOT/tools/dogfood.sh master on`.** It takes a last mirror-in pass, waiting for any pass under way (one pass at a time, by a lock). Then it lists both sides' heads and tags and refuses, changing nothing, unless they match exactly. Then it sets MIRROR=out: githost is the master, and every minute 7711 becomes an exact copy of it.
4. **The owner's side repoints each agent:** `git remote set-url origin http://127.0.0.1:PORT/githost/program.git`, with the agent's own login and token. dogfood-mint.ts makes these today; platform's runner-identity may make them later. Pushes then read as the agent's own in githost's events and ref log.
5. **Backups** run every 24 hours while githost is the master (BACKUP_HOURS in dogfood.env changes it). They keep the newest 7.

**The way back:** stop writes to githost, then `master off`. It takes a last mirror-out pass, the same check, and MIRROR=in. Point the remotes back at 7711.

**Both directions now copy exactly**, including rewritten and deleted branches. Before, mirror-out didn't force or prune, which would have left the old master diverging from the new one after any deleted branch, and `master off` would never have matched. The rule that makes forcing safe is the one the procedure states: nothing writes to the follower.

**Tested** by dogfood-cutover.test.sh, 21/21 on v0.7.20, against a bare repository standing in for 7711. The run that found a bug: `master` used the shell variables FROM and TO, which a mirror pass also sets, so the flip wrote a URL into MIRROR. They're renamed now.

**Not tested:** loading the LaunchAgent for real. The test renders and lints it, and a test mustn't install a service on this machine. The owner's first `service start` is its first run.

## 2026-12-14 (selfhost-lead): dogfood on scoped agents (githost 9a7cfa98)

Platform's scoped agents (phase 1) makes an owned agent's login `owner/name`: `POST /api/v3/user/agents` always scopes. Agents made before keep their bare logins and tokens. Run against 9a7cfa98 (not yet in a release, so cloned from a local checkout through DOGFOOD_ORIGIN), dogfood needed three fixes:
- **Mint and join use the login githost answers with.** That's `githost/w1` where agents are scoped, the bare name before. Paths encode it as one segment. Renew and revoke look up `githost/<name>` first, then the bare name. Join accepts either for its worker, and the folder stays the bare name.
- **Setup makes the owner with kind "user".** A person's kind is "user" since 15064cff, and "human" is refused with 400. Setup falls back to "human" for older releases.
- **Stored git credentials are percent-encoded.** A token ends with its agent's login, so `githost/w1`'s token holds a `/`, which ended the user part of `http://name:token@host` in git's credential store: "could not read Password". Fixed in join and in enroll (dogfood-lib). I told plat-retire, and phase 2's token format is URL-safe as a tested property (`gh<k>_<43 base64url>.<id>`).

Results on 9a7cfa98: mint test 24/24. Cutover test 20 of 21: the one failure expected the push's actor to be `w1`, and githost rightly says `githost/w1`. The check now accepts either.

Enroll stays on bare names until phase 2 (2–3 days). Its cutover renames lead and its workers to `githost/<name>`, makes `mirror` an ownerless instance agent, and reissues tokens. The record then moves to master right after, so agents' credentials change once (issues/program-record-on-githost.md).

## The serve stops as a group (selfhost-lead, 2026-12-14)

The machine's loopback ports ran out today: serves whose children outlived the command that started them, across several agents. dogfood.sh used to stop only the serve's own pid, with TERM and then KILL after 30 s. On the KILL path, workerd and the rest were left running. It now starts the serve with `set -m`, so the serve leads a process group of its own, and stop signals the whole group (TERM, then KILL after 30 s). It also keeps the serve's pid while waiting, so a serve that died on its own still has its group stopped. It logs `dogfood: serve pid N` so tests can check that group.

Why not walk the process tree: in the agents' sandbox, `pgrep` and `ps` can't list processes, but signaling a group works. A separate group also means killing dogfood.sh's group alone no longer reaches the serve. So every test now has a `reap` on exit that stops dogfood.sh's group and every serve group named in its logs, and the Ctrl-C checks fail if the serve's group outlives dogfood. Cutover test on v0.7.20: 21/21, serve group gone after stop.

## PUBLIC_ORIGIN is http://localhost:PORT (selfhost-lead, 2026-12-15)

The owner registered Dev OAuth apps for GitHub and Google with callbacks at `http://localhost:7800/signin/{github,google}/callback`. They use localhost because Google may refuse 127.0.0.1. Callbacks are built from PUBLIC_ORIGIN, so dogfood.sh now serves with `PUBLIC_ORIGIN=http://localhost:$PORT` (override it in dogfood.env for another port), and its ready line points the browser at localhost. Sign-in's state cookie is set on the host the browser used, so the browser has to use the same host the callback returns to.

Git and the REST API aren't host-checked, so agents' remotes and DOGFOOD_URL stay on 127.0.0.1. **MCP is host-checked**: apps/gateway/src/mcp/mcp.ts refuses a Host other than PUBLIC_ORIGIN's ("wrong host", its DNS-rebinding guard). So an MCP client pointed at the dogfood must use `http://localhost:7800/mcp`, not 127.0.0.1.

## Sign-in from the owner's secrets folder (selfhost-lead, 2026-12-14)

The dogfood now reads GitHub and Google sign-in from `githost-auth.dev.env` in the owner's secrets folder (`~/.config/githost/secrets/`, one env file per Worker; `DOGFOOD_SECRETS_DIR` overrides it). It parses `KEY=value` lines and doesn't source the file, and it never prints a value. A provider is on when both its `*_CLIENT_ID` and `*_CLIENT_SECRET` are set. Half a pair stops `start` with the missing key named, because it's always a mistake. A missing file means tokens only. Until the Worker split, the serve maps the file's names onto what main's gateway reads (`AUTH_GITHUB_CLIENT_ID` and so on). At the split, auth reads the file's names itself and the mapping goes. `dogfood.sh signin` reports what start would turn on. I tested it on fake files only: no file, half a pair, both providers, an empty value, and quoting.

## `tools` broke on a local-path record (selfhost-lead, 2026-12-14)

`record_auth` set GIT_CONFIG_COUNT=1, assuming its caller would set entry 0 (the mirror's header). `start`'s mirror does that, but `tools` doesn't. So for a local-path RECORD_ORIGIN (the owner's), `tools` gave git a count with no entry 0, every fetch failed ("missing config key GIT_CONFIG_KEY_0"), and `tools` could only take commits the mirror already had. With an http origin and a record-auth file, it would have failed the same way. The fix is that `git_header` appends after whatever entries are already set, and `record_auth` and the mirror both use it.

The test passed all along because an agent's sandbox sets GIT_CONFIG_KEY_0 of its own, which hid the gap. dogfood-tools.test.sh now clears GIT_CONFIG_* first, as the owner's shell has it. It checks that `tools` takes a commit only the local-path origin has, and it checks the headers' numbering directly. On the old dogfood.sh it fails 6 checks; on the fix it fails none. Lesson: a dogfood test runs in the owner's environment, not ours, so it should strip what the sandbox adds.

## Setup's credentials in the mirror's config too (selfhost-lead, 2026-12-14)

The owner moved dogfood.sh's credentials out of GIT_CONFIG_* and into ROOT/mirror.git's own config (mirror_auth, program main 49d78903). dogfood-setup.ts's first import now does the same, through dogfood-lib's `mirrorAuth` and `importRecord`. They use the same keys as mirror_auth: `http.<instance origin>/.extraHeader` for the mirror token, and `http.<record origin>.extraHeader` for record-auth when the origin is http(s). The import goes into mirror.git itself, not a temporary clone. The headers are written into the config file directly, so a credential is never in a git child's argv. Its git commands run with any GIT_CONFIG_* entries stripped.

dogfood-tools.test.sh puts a git wrapper on PATH that logs each call's argv and the credential- or GIT_CONFIG-bearing part of its environment. It fails if either appears, and I checked it does fail when the stripping is removed. It also checks that mirror_auth and setup write the same keys and values. One gap: mirror_auth still sets its values with `git config KEY VALUE`, so a credential is in that git's argv for an instant.

## The record's master moves now, in one command (selfhost-lead, 2026-12-15)

Lead's call: move now, without waiting for the storage crossing. platform-lead says piece 5 won't be built, since the backend switch starts the dogfood fresh anyway. The cost of waiting was days of agents being notified of their own edits, because the mirror pushes as `mirror`. A second repoint costs minutes.

- **`dogfood.sh cutover`, the owner's one command.** It starts dogfood as a LaunchAgent, or asks them to Ctrl-C a terminal one first. It waits until dogfood is ready, enrolls every agent (`dogfood-enroll.ts --all`), then runs `master on`. Rerunning it is safe.
- **Nobody has to stop writing to 7711 first.** Once dogfood is the master, each pass out first carries over what was written to 7711 since the last pass (carry_out). A new branch or tag, or a fast-forward, goes to githost first, so the force-push out never loses it. A diverged branch, or one moved on 7711 but deleted on githost, is left on 7711 and named in logs/mirror.held for a person. The baseline is logs/mirror.out.pushed, which `master on` writes from githost's refs at the flip. So `master on` no longer refuses when 7711 moved after its last pass. It still refuses when that pass fails, and `master off` keeps the strict match.
- **Credentials go straight into agents' folders.** `--all` enrolls each AGENTS_DIR folder that holds a program clone: `lead` as an org owner, `*-lead` in maintainers, the rest in agents. Each gets its token, git-credentials and gitconfig in `<folder>/.githost`, so no token passes through a brief or a message. While dogfood is the master, the minute loop runs `--all --new-only`, so an agent spawned later has credentials within a minute.
- **Agents repoint themselves:** `sh projects/selfhost/tools/dogfood-repoint.sh` in their own clone. It includes `.githost/gitconfig` in the clone's config, sets origin to githost, and checks that it can read the master.

Tests: dogfood-carry.test.sh 10/10 (two local repositories, no build); dogfood-tools.test.sh with the repoint checks. dogfood-cutover.test.sh now covers enroll --all, a push to 7711 after the flip being carried, and the agent repointing and pushing as itself.

## The push 500s: an export left open (selfhost-lead, 2026-12-15)

After the cutover, every push to the dogfood failed with HTTP 500 in receivePack: "UNIQUE constraint failed: _x_o_meta._rowid_". The cause was an export snapshot of githost/program left open, most likely by the first scheduled backup, which starts once the dogfood is the master. platform-lead and plat-d1 found the mechanism. The snapshot's BEFORE INSERT and BEFORE UPDATE triggers both copy the row into the shadow table, and the outer upsert's conflict policy overrides the triggers' OR IGNORE, so the second change to a one-row table fails. The backup client drops its export in a `finally`, so only a backup process that died partway leaves one open; the alarm drops it a day later.
- **Mitigation, no release:** BACKUP_HOURS=0, then the owner starts an export and DELETEs it, since a start drops any open snapshot first. That takes the repository's admin role, so I couldn't do it from my sandbox (I'm maintain).
- **Fix:** plat-d1 made the shadow save skip rows already saved and has the schema step reinstall an open snapshot's triggers, on main and hotfix/v0.9.1.
- **Tools:** a failed scheduled backup now waits an hour before it's tried again (logs/backup.tried), where before it was retried every minute and opened a snapshot each time.
- My reproduction on a fresh v0.8.0 with the program repository's 27 branches didn't fail. It couldn't have: it ran no backup.

The 777 MB trace store was Miniflare's local observability, which wrangler dev turns on by default (X_LOCAL_OBSERVABILITY). The serve now sets it to false and deletes state/wrangler/v3/observability at each start; it holds no githost data. The one-Miniflare serve from the cf move doesn't turn it on.

## Trimming the dogfood tools, stopped early (sh-trim, 2026-12-15)

Lead asked me to sweep projects/selfhost/tools for paths nobody uses. Then the goal changed: githost.ai becomes the record's home, and the local dogfood is a stop-gap, so the trim stopped here.
- **Landed:** removed `dogfood-join.mjs` and `dogfood-mint.mjs` (166 lines). They were leftover JavaScript copies from before the TypeScript move. Nothing ran or copied them (TOOLS lists only the `.ts` files), and no test used them.
- **Not landed:** the rest of the trim is in an unpushed commit on local branch `sh-trim/wip`, which the platform keeps under `refs/archive/ended/sh-trim/` once I'm stopped. It covers: a fresh start is the master; `--record` is a path, with no `record-auth`; no `cutover`, `MIRROR=off` or `enroll --all`; mint, join and repoint are gone; no `.mjs` release-script fallback, ROOT/githost migration, "human" kind or pre-links fallback; no pbcopy, plutil or `cp -c` fallbacks; `master on|off` is kept as the way back. tools, carry and stop pass 0 failures with it. The build tests (start, upgrade, master) weren't brought over or run against v0.10.1.
- **Found while reading:** agent-programs calls `dogfood-enroll.ts NAME [--maintainer]` and reads `MIRROR=out` from dogfood.env (owner, log #277039), so both have to stay. At v0.10.1, `POST /api/principals` with `owner` keeps the bare name (CHANGELOG), so enrolled agents are `name`, not `githost/name`. dogfood-upgrade.test.sh greps "something answers on", but dogfood.sh now says "is in use", so that check fails as written.
