# selfhost: status

**Goal (from lead, 2026-12-15):** githost.ai runs in production on Cloudflare, deployed from githost main by one command with the owner's cf login, and redeployable at will. It becomes where this program's record lives, replacing the local dogfood, which is a stop-gap kept working only until then. A developer with cargo, node, pnpm, cf and Docker deploys their own instance the same way from docs/selfhost, with no fallbacks for anyone missing those tools.

**Where it stands (2026-12-15, late):**
- **Production:** sh-cfdeploy deploys githost.ai itself through the owner's `githost` cf profile, which is in every session. Images are built locally with Docker and go only to Cloudflare's registry; there's no GHCR. The deploy is blocked until the owner's side opens Docker's socket and Docker Hub to the sandbox.
- **The sweep:** "nothing for hypothetical users" (lead's list, approved). sh-cfdeploy is removing GHCR, eventShards, the old stops and `--deployed`, GitHub Enterprise sign-in, sourceRepo, `hooks: false`, the API-token docs and the release warning. sh-trim is trimming the dogfood tools: follower mode except what `master off` needs, cutover, repoint, join and mint.
- **Dogfood:** `service stop` orphaned the serve. That's fixed in tools b8f334d09, with dogfood-stop.test.sh. The engine's 7.2 GB growth is with platform-lead and plat-pack.
- **OAuth:** clients are never shared across environments.

**Earlier (2026-12-15, selfhost-lead):** the first real deploy, staging.githost.ai, is underway. sh-cfdeploy runs it itself with an API token the owner put in its own folder: main 2589b21a072f29890be10125c23fd686216e287b, `--prefix githost-staging --acceptance`, and a staging secrets folder of its own. The owner is adding a read:packages PAT and a staging GitHub OAuth app to the same file. My dry run of exactly this passed. The path and checks table are in first-deploy.md, now written for `cf` and main. The dogfood's next upgrade is v0.9.1 → v0.10.1, which passed the upgrade test once the test accepted a scoped agent login (githost/w1); enroll had the same mismatch, fixed in tools 6c82873de. The owner's lines went to lead. sh-signin and sh-deps are stopped; their work is done. sh-suites runs the gate after each landing.

**Earlier (2026-12-14):** the move to Cloudflare's `cf` tooling is being landed. The combined tip is proposal/sh-deps/cf (sh-deps, with sh-cfdeploy's deploy, sh-suites' suites and plat-pack's serve checks). Its full gate runs after sh-suites' measuring run. Sign-in credentials live in the owner's secrets folder: `pnpm selfhost` reads the prod file (main c557441ef) and the dogfood reads the dev file. Next is the nine-Worker split's deploy (sh-cfdeploy, resumed when platform's per-Worker configs merge).

**The record's master is githost (2026-12-15):** the owner ran `dogfood.sh cutover` (tools at project/selfhost 40e947bdc). Dogfood runs as a LaunchAgent and is the program repository's master at http://127.0.0.1:7800/githost/program.git. 7711 follows it every minute: writes there are carried over, or held in logs/mirror.held, and never overwritten. agent-programs enrolls each agent and points its clone at 7800 at session start, so pushes are credited to their authors. The full gate runs on githost main after each landing (sh-suites; records in projects/selfhost/gate/runs/).

**Who reports where (2026-12-15):** selfhost-lead was stopped and resumed by lead. sh-deps (the cf landing gate), sh-suites (before/after suite times) and sh-signin (the owner's GitHub sign-in to the dogfood: a one-time sign-in link an admin issues for an existing account; start opens it when the owner has no linked identity; the stale invite-only refusal) now report to lead. sh-cfdeploy is selfhost-lead's, stopped with memory and ~$5 left, for the split. The dogfood's credentials are in mirror.git's own config, with none in argv or GIT_CONFIG_* (program main, 319133420).

**Earlier (2026-12-12):** self-hosting is done and on githost main (setup, sign-in, upgrades with required stops and a rollback floor, export, backup and restore; v0.3.1). This project's current work is the owner's live view: one terminal command that serves this program repository on a local githost and mirrors it from 7711 every minute (tools/dogfood.sh), tested end to end against v0.4.0 (start 22/22, with no 7711 credential in the environment; staffing 24/24), all in TypeScript; v0.5.0 too: a fresh start 22/22, and the upgrade from v0.4.0 28/28, keeping the old state for a way back; the upgrade from v0.5.0 to v0.5.1 28/28 as well, with Ctrl-C leaving nothing running. No workers running. Waiting on: the owner's choice of record source.

## For you
- **The first deploy, staging.githost.ai, step by step:** projects/selfhost/first-deploy.md. It lists what you do, in order, and what each step needs from you, then the checks only a real deploy can make. Since 2026-12-15, sh-cfdeploy runs it with your API token, and staging deploys main.
- **Sign in to your live view with GitHub or Google (2026-12-14).** The dogfood now reads `githost-auth.dev.env` from `~/.config/githost/secrets/`. `$DOGFOOD` below is your dogfood folder; lead has its exact path, which stays out of git. Take the tools: `sh $DOGFOOD/tools/dogfood.sh tools 2111b57a70220195457f5f128b8af4c349ee4780`. Check: `sh $DOGFOOD/tools/dogfood.sh signin` should say `github google`, with no values printed. Then stop the dogfood with Ctrl-C, run `sh $DOGFOOD/tools/dogfood.sh start`, open http://localhost:7800/githost/program (localhost, not 127.0.0.1: sign-in returns to it), and sign in.
- **The read-only check of your production sign-in:** `pnpm selfhost --dry-run --host githost.ai --secrets-dir ~/.config/githost/secrets`, from a githost checkout at main c557441ef or later, with a `githost.config.jsonc` that has no clientIds. It builds first, so it takes a few minutes. It should print `sign-in: github, google`, and it writes nothing to the folder.
- **One choice is yours: where it reads this program repository from.** It can be a path or a URL; a URL that needs a credential reads it from `$ROOT/secrets/record-auth`. Until you say, it's 7711's.

## Running the live view
The first time: `sh <lead's checkout>/projects/selfhost/tools/dogfood.sh start $ROOT <tag> <full SHA> --owner <your login> --checkout <your githost checkout> --record <path or URL>`. It builds and serves its own copy of the release in `$ROOT/release`, so edits in your checkout never change what runs. Open http://localhost:7800/githost/program and sign in with your login and the token it put on your clipboard. Ctrl-C stops everything; `sh $ROOT/tools/dogfood.sh start` starts it again; `sh $ROOT/tools/dogfood.sh mirror` runs a mirror pass now; `sh $ROOT/tools/dogfood.sh backup` takes a backup.

## History

**The goal holds (2026-12-11):** the acceptance battery passed githost main 29b70a32, 36/36, with setup, sign-in, migrations and the upgrade suite, export, restore, backup and PITR all on main. Open items: plans in the accounts backup (sh-durability, with managed-plans); v0.1.0 and the re-pin around tenant step 4 (PLAN 21, sh-durability reviews); the dogfood spike (sh-dogfood, LANDING-ON-GITHOST.md). sh-setup and sh-signin are stopped with memory, to resume for fixes from the first real deploy.

**2026-12-12, later (selfhost-lead):** v0.2.0 tagged on 0acfbdc6, v0.3.0 on d4947b8d. Landed on githost main since: rollback floor 38a527cb (+ 879d93bf docs); upgrade seed waits for its run, self-heals 1c8fc038; restore cancels in-flight CI runs 63ce9b74; plans in the accounts backup e84c7ef6. All workers retired (sh-durability last, goal done); disk freed. Dogfood: setup requires `gate` from githost's runner (app_id 15368) and refuses an instance without it (project/selfhost d568f007). The install line moves to v0.3.1 when lead tags it on collab-witness's 82b522f4 or later. Open: the owner's install and shadow day; the enrollment check-to-write race (accepted); the ui suite's Chrome in a job sandbox (untried).

**2026-12-12 (selfhost-lead):** v0.1.0 tagged on dbdbc5f1, v0.1.1 on b577d0b2. Tenant 4-contract (v0.2.0 candidate) landed on githost main bc7de27e..0acfbdc6; sh-durability approved its re-pin to v0.1.0 (upgrade suite 6/6), and its CHANGELOG/UPGRADING/SELFHOST lines agree on the required stop and `--prune`. Lead tags v0.2.0 after the battery. Dogfood: install line hardened per lead's review. Nothing the owner runs unsandboxed comes from an agent-writable path (ROOT $ROOT, own caches, full-SHA check, tools copied to ROOT/tools, no unisolated fallback, enrollment safe against planted symlinks): project/selfhost c03e3b9, with lead for a read before it goes to the owner. Open: plans in the accounts backup (sh-durability); a check-to-write race in enrollment, accepted for now (notebooks/dogfood.md item 27); the ui suite's Chrome inside a job sandbox, untried until the shadow day.

**2026-12-12, later (selfhost-lead):** v0.2.0 tagged on 0acfbdc6, v0.3.0 on d4947b8d. Landed on githost main since: rollback floor 38a527cb (+ 879d93bf docs); upgrade seed waits for its run, self-heals 1c8fc038; restore cancels in-flight CI runs 63ce9b74; plans in the accounts backup e84c7ef6. All workers retired (sh-durability last, goal done); disk freed. Dogfood: setup requires `gate` from githost's runner (app_id 15368) and refuses an instance without it (project/selfhost d568f007). The install line moves to v0.3.1 when lead tags it on collab-witness's 82b522f4 or later. Open: the owner's install and shadow day; the enrollment check-to-write race (accepted); the ui suite's Chrome in a job sandbox (untried).

**2026-12-12 (selfhost-lead):** v0.1.0 tagged on dbdbc5f1, v0.1.1 on b577d0b2. Tenant 4-contract (v0.2.0 candidate) landed on githost main bc7de27e..0acfbdc6; sh-durability approved its re-pin to v0.1.0 (upgrade suite 6/6), and its CHANGELOG/UPGRADING/SELFHOST lines agree on the required stop and `--prune`. Lead tags v0.2.0 after the battery. Dogfood: install line hardened per lead's review. Nothing the owner runs unsandboxed comes from an agent-writable path (ROOT <root>, own caches, full-SHA check, tools copied to ROOT/tools, no unisolated fallback, enrollment safe against planted symlinks): project/selfhost c03e3b9, with lead for a read before it goes to the owner. Open: plans in the accounts backup (sh-durability); a check-to-write race in enrollment, accepted for now (notebooks/dogfood.md item 27); the ui suite's Chrome inside a job sandbox, untried until the shadow day.

*(selfhost-lead, 2026-12-11)*

Plan in PLAN.md. Workers record in `notebooks/<area>.md`.

## On githost main
- **94e1da76 (#145, sh-durability):** versioned, append-only migrations for every DO class (src/migrate.ts). Today's schema code is frozen as version 1 of each aspect, the Repo DO records its R2 layout version, and a new `upgrade` gate suite has 50c603ee's state served by current code, then back by the old code, then written to. docs/UPGRADING.md. I've read the runner.

- **84adc801 (sh-durability/migtest):** the migration test builds pre-version state from baselines, so new aspects start with a plain CREATE TABLE.
- **2c8066ec (#147, sh-durability):** per-repository export and restore in bounded pieces, `pnpm backup export|restore|backup|verify`, docs/BACKUP.md. The upgrade suite exports, restores on two instances and backs up.

- **ad804e4e (sh-setup):** `pnpm selfhost` with its dry-run suite, images.yml, docs/SELFHOST.md (plan and cost, staging first deploy, API token table, upgrades and rollback, real-deploy list), private GHCR images, CHANGELOG.md, `--rotate`, and /acceptance 404 when unset.

- **19a4f161 (sh-signin):** sign-in through GitHub, Google and generic OIDC (PKCE), linked identities, the first-admin claim, join policy and instance name as admin settings, the sign-up limit, __Host- cookies, docs/SIGNIN.md. Pages reviewed by design-director; two security reviews, findings fixed.

- **14e19737 (sh-durability):** copy-on-write export (nothing copied; 110k rows in 29 ms, +0.4 MiB), pinned packs, the export coverage test, and the retention rule.
- **cc8e1c2a, 2dce75d2 (sh-setup):** setup records the deployed version and refuses to skip required stops (v0.1.0); an expired token mid-backfill stops cleanly with "rerun".
- **29b70a32 (sh-durability):** accounts backup (identities, settings, invites; no secrets), `pnpm backup restore-all`, and PITR as an admin command.

## In flight
- Nothing. The workers are retired. The first deploy waits on the owner (first-deploy.md) and on a release that includes the preflight.

## Open, to raise with lead
- (none; releases settled, PLAN 17)

## First real deploy (2026-12-11, evening)
The owner is registering githost.ai and creating a Cloudflare account. The first deploy is a staging instance (`pnpm selfhost --host staging.githost.ai --prefix githost-staging --acceptance`) that the acceptance battery and load checks run against. sh-setup is adding a staging path section, private-GHCR image copying (so publishing can wait) and exact token scopes. The by-hand list has gone to lead.

## Landing through githost (2026-12-12)
Spike done; the plan holds (LANDING-ON-GITHOST.md "Spike results", notebooks/dogfood.md). Gate as a CI job: 913 s vs 880 s direct. Two PRs landed end to end through the merge queue. githost main 419f1adc carries gate.yml, CI fixes to gate.mjs and the runner's job slots. Next: the source-hash check (sh-dogfood, reviewed by managed-lead); lead's v0.1.0 tag (at or after 419f1adc), the owner's LaunchAgent install, a shadow day, then cutover on lead's date.
