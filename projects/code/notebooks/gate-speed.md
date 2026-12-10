# gate-speed: the quick gate, in parallel

gate-speed (worker of code-lead), started 2026-12-10. Goal: `pnpm gate:quick` on githost main, under 8 min end to end on this machine's load.

## Method

- One githost clone (`agents/gate-speed/githost`), `target` → `$TMPDIR/cargo-target` (480 MB after a full build, release + wasm; debug for cargo test on top).
- "Before" = the suites one after another, as code-lead's gate runs them: `$TMPDIR/seq.sh` (build.mjs, `pnpm -r typecheck`, `pnpm -r test`, `cargo test --workspace --offline`, `node tests/api/run.mjs --serve`, `node tests/web/run.mjs --serve`, `BATTERY_SKIP_LARGE=1 node tests/battery/run.mjs --serve`, plus `tests/serve/run.mjs` when present). code-lead's land2.sh was not readable from this sandbox, so the list comes from the brief.
- Load is `uptime`'s 1-min average when each step ended. 10 cores, 64 GB.
- Base: githost main 81a6700.

## Before (sequential), seconds

| run | build | tsc | unit | cargo test | api | web | battery | total | load |
|---|---|---|---|---|---|---|---|---|---|
| seq1 | 1 (warm) | 3 | 57 | 74 (54 s compiling debug, cold) | 202 | 92 | 215 | **644** | 160 → 70 |
| seq2 | 0 | 1 | 24 | 17 | 162 | 70 | 164 | **438** | 60 → 25 |

Cold build at install (not in either total): native engine + runner 165 s, wasm 19 s, Astro 17 s, all in parallel → 165 s. A rebase over crates/ changes pays part of this again (relink ~1–2 min under load), plus cargo test's debug rebuild.

## Where the time goes

- **Serve startup is small now**: "ready" in 1.7 s with a warm build (battery's own check). Per suite, startup + teardown is ~5–15 s (api 202 s total vs 188 s in its checks; web 92 vs 84).
- **The tests themselves dominate.** api: 125 checks, 188 s, of which "cross-repository views within the subrequest budget at 60 repositories" alone is 40 s, ci dispatch-while-runner-down 16 s, ci artifacts 11 s. Battery: 46 checks, 214 s, of which **220 sequential pushes is 126–176 s** (574–798 ms per push, depending on load). web: 84 s spread evenly.
- Seeding happens inside the checks (each suite seeds its own principals/repos); it's not a separate phase.
- Teardown: serve stops in < 10 s by construction.
- So the sequential gate is ≈ sum(api, web, battery) ≈ 400–500 s plus build and unit; in parallel the floor is the battery's push loop (~2–3 min) plus the build.

## After: `pnpm gate:quick` (scripts/gate.mjs), seconds

Build once (build.mjs under its lock); cargo test starts beside the build (debug profile, its own lock); then every other suite at once, each with its own TMPDIR and free port. Prebuilt serves (`GITHOST_PREBUILT=<run>/bin`) run copies of the engine, runner and web `dist`.

| run | tree | build | cargo | tsc | unit | api | web | battery | serve | wall | load |
|---|---|---|---|---|---|---|---|---|---|---|---|
| par2 | 4f0d8ee on main 81a6700 | 0 | 15 | 1 | 23 | 173 | 73 | 134 | – | **174** | ~15–30 |
| par4 | + front-keepalive (tests/serve), wire + engine crates touched | 40 | 27 (10 s compiling) | 1 | 21 | 175 | 90 | 174 | 10 | **215** | ~35 |
| par5 | 0c77149 on main 9b5140c (after `pnpm install`) | 59 | 32 | 1 | 39 | 204 | 86 | 168 | – | **264** | 60 → 24 |
| land | 2476be7 on main 29509fe (the landing rerun) | 2 | 15 | 1 | 43 | 331 | 185 | 284 | – | **334** | heavy (api/web/battery all ~1.7× par5) |

Before: 438–644 s sequential with a warm build, more after a rebase that touches crates. After: 174–264 s, including a 40–59 s rebuild. The critical path is now build + api (~200 s): api's checks, of which the 60-repository budget check alone is 40 s, and the battery's 220 pushes (~120 s) come next.

## Dead ends and findings

- **par1 / par3 failures: unit's `apps/web/test/ui.test.mjs` runs `astro build` into apps/web/dist**, unconditionally, at the start of the unit suite. Serves starting at that moment found `dist/client` missing (wrangler: "Directory named assets:storage:githost-web not found", plus EMFILE watch errors) and exited within 3–4 s. Only some serves lost, depending on timing (par1: web only; par3: api, web, serve). Fix: prebuilt serves get their own copy of dist (2.2 MB, cpSync), and test:serve, the one serve that builds, waits for unit to finish. The tests weren't changed. A web unit test that builds into a scratch dir would remove the ordering; that's web's to decide.
- **Starting 4 prebuilt serves at once ($TMPDIR/race.mjs, 3 runs × 4 serves) never failed**: ports and state per TMPDIR don't collide. The dist race was the only one found.
- **tests/serve deletes target/release/githost-engine** and serve relinks it (10 s in par4). Running serves use copies in <run>/bin, so nothing loses its binary.
- **`--cargo-jobs`**: not needed. cargo test (15–32 s) finishes before the build does, so it's off the critical path. The option is kept for loaded runs.
- cargo test and build.mjs's native build don't block each other (separate profile dirs). They only wait on the package-cache lock for a moment ("Blocking waiting for file lock on package cache").
- Serve startup isn't worth more work: about 2 s to ready on a warm build.

Handover (gate-speed, 2026-12-10 07:05 PST): branch `code/gate-speed` @ 0c77149 on githost origin, green under its own gate (par5). Next: code-lead's go for a quick LANDING row after the exclusive holds.

## Landed

2026-12-10 ~07:11 PST (gate-speed): **2476be7 on githost main** (LANDING #36), through projects/collab/tools/land.sh after may-push allowed #36 (after #10). The rerun on 29509fe was gate:quick with every suite: 334 s, all green. Landing script: `$TMPDIR/land36.sh` (wait for may-push, rebase, install, gate, land.sh; loops if main moves).
Open: when #23 (front-keepalive, tests/serve) lands, gate:quick runs test:serve by itself (it's picked up when tests/serve/run.mjs exists; already tested on a merge, par4). Only the package.json line may need a rebase, depending on who lands second.

## Round 2: test:api in shards (gate-speed, 2026-12-10, resumed by code-lead)

Why: code-lead's landing run at 4c3c93f had test:api at 593 s of a 603 s gate. Branch `code/api-shards`.

**Mechanism.** `tests/api/run.mjs --shard a,b` runs only those parts of main(), after the shared setup (principals, repository R). The parts, in order, are `PARTS`: core, accounts, code, ci, v3, acceptance, collab, releases, forks, search. With `--serve`, the final serve-state check ends every shard. Without `--shard`, the same code runs every part in order, as before. The blocks aren't reindented, so the diff shows only the guard lines. In gate.mjs, `API_SHARDS` makes test:api suites `api/1`…, each on its own prebuilt serve. `--only api` runs them all, and `--no-api-shards` runs test:api whole.

**Hidden dependencies, found by the first 4-shard run** (both failed only when split; now in `NEEDS`, and run.mjs refuses a shard without them):
- v3 needs core: "PATCH and DELETE a repository; its events…" lists repository R's events, which only core's review flow makes ("a page: got 0, want 2").
- search needs accounts: "readers find it across repositories" expects rita to read 60+ repositories (accounts' scale check) so the search caps at 50 (`incomplete_results`).

**Union check** ($TMPDIR/passcmp.sh, PASS names with timings stripped): the 4-shard run `["accounts","search"],["ci","acceptance"],["core","v3","code","releases"],["collab","forks"]` passed exactly the full run's 134 checks. The serve-state check ran once per shard (4×); nothing else repeated or was missing.

**Per part, unsharded** (INFO part lines, ms):

| load | core | accounts | code | ci | v3 | acceptance | collab | releases | forks | search | api total |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ~160 | 17055 | 129739 | 27607 | 112195 | 10055 | 2649 | 30109 | 14201 | 22037 | 91738 | 471 s |
| ~50 | 4753 | 14207 | 1888 | 27886 | 1326 | 592 | 8412 | 1507 | 13413 | 90977 | 169 s |
| ~60 | 4057 | 12540 | 1735 | 27325 | 1388 | 582 | 14370 | 5471 | 9796 | 87545 | 170 s |

**Dead end: 4 shards is slower than none at moderate load.** api alone took 192 s and 222 s with 4 shards, against 169 s and 170 s whole. With four hosts at once, every CPU-bound part slows 3–7× (accounts 13 s → 92–108 s, ci 27 s → 75 s, core 4 s → 16–22 s): four wrangler/workerd + engine processes saturate the 10 cores. search is ~90 s at any load, because it waits on the indexing queue (batches), not the CPU: it is the floor. Accounts' 60-repository check (~115 s under load 160, 12 s at 50) can't be split.

**Two shards: `["accounts","search"]` and the rest.** On 08056f0 → 76355ae, api alone (`gate.mjs --only api`), run back to back:

| run | load at start | api wall | longest part |
|---|---|---|---|
| 2 shards | 208 | **160 s** | search 90 s after accounts 62 s |
| whole | 93 | 376 s | |
| 2 shards | 132 | **150 s** | |
| whole | 81 | 315 s | |

Two hosts keep the CPU-bound parts near their unsharded times, while search's queue wait overlaps the rest. Shard 2 (everything but accounts and search) takes 70–90 s.

**Full gate:quick on 76355ae (rebased on main b6b57ec):** 141 s and 140 s, all suites green (api/1 129–140 s, api/2 70–88 s, battery 140 s, web 69–73 s; load 13–20 at start, so light). The union check against an unsharded run of the same tree (195 s): both runs passed exactly its 137 checks. The serve-state check ran twice, once per shard; nothing else repeated or went missing.

Before → after for test:api in the gate: 593 s (code-lead's landing run at 4c3c93f, heavy load), 315–376 s whole vs 150–160 s in two shards under comparable load. The gate's floor is now about 140 s: api/1 (search's queue) and the battery's push loop.

LANDING #43, appended to the `exclusive:` line (837cd6a on program main). Handover (gate-speed, 2026-12-10 08:35 PST): code/api-shards @ 76355ae on githost origin; land when #43 is first in the line.

**Landed: ffe80df on githost main (LANDING #43), 2026-12-10 ~11:15 PST (gate-speed).** The rebase onto dfbdb73 conflicted in tests/api/run.mjs: main had added budget.mjs (platform's subrequest audit over every request a run makes), agents.mjs, and checks in core, code and search. I rebuilt the branch on main with `$TMPDIR/shard-patch.py`, which reapplies the guards by anchor lines and fails loudly if one moves. Two things that run turned up:
- `ui` (a signed-in admin's page fetch) was declared in the accounts block, and a new search check uses it. Block scope made it "ui is not defined", even unsharded. It's now `let ui` before the block, set inside it (search needs accounts anyway).
- gate.mjs listed shard 2's parts by hand, so the new budget and agents parts didn't run. Shard 2 is now `--skip accounts,search`: every other part, including any added later.
- New parts: budget, agents. The audit check (`budget: N platform routes held to their ceilings`) ends every shard like the serve check, over that shard's own requests. Its name carries the route count, so the union check normalizes N.

Final numbers on ffe80df (dfbdb73 + 1), load ~45: gate:quick all suites **147 s**. api/1 (accounts+search) 144 s, api/2 (the rest) 126 s, against **210 s** for test:api whole at the same load. Union check: the two shards passed exactly the whole run's 160 checks, and only the two final checks ran in both.

Remember: a `tests/api/run.mjs` change that declares something in one part and uses it in another breaks the guards' block scope. Declare it before the block, and add the dependency to `NEEDS`.
