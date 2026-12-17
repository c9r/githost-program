# What interrupts an agent's container, and what it costs

*runner-reliable, from 2026-12-15. Measured on real Cloudflare containers unless it says otherwise,
with `tools/container-life/`: a small container (lite, Alpine) that calls out every second and writes
down its own life, and an object that keeps it in one way or another. Compatibility date 2026-12-01, as
githost's, and the `durable_object` scheduling policy.*

## In short

| What happens | What it costs a session | Where that stands |
|---|---|---|
| A deploy, same image | Nothing. 6 containers, none missed a beat | Holds if the object sets its timeout again (below) |
| A deploy with a new image | Sessions: nothing. 7 containers, all kept running their old image. On githost.ai (20:47, real agents): the same, and a container started 3 min later got the new one. Git transfers in flight were cut, and MCP was slow or failing for about 8 minutes | The same; the cut is plat-git's ingest() fix and plat-pack's |
| The same, and the object **doesn't** set its timeout again | **The container dies** minutes after a deploy, nobody told until the next alarm | container-life.ts sets it, and so do CI's runner and the engine (plat-pack's dab6770f4, on main). sh-cfdeploy proved that one live: a 20-minute CI job ran through a full deploy |
| The object goes idle past its timeout | SIGTERM to every process, dead 4.4 to 4.6 s later | container-life's alarm prevents it; githostd saves at once on SIGTERM |
| A kill, or `destroy()` | What came after the last save, up to 60 s of work. Was sometimes **the whole session** (see "a copy" below; Docker) | The object knows in 0.1 s (exit 137). The session is told at its wake. The copy is fixed on `runner-reliable/save` |
| Sleep and wake | Nothing (Docker only so far) | |
| githost's storage away as a session sleeps | Was: everything since the last save. Now nothing (Docker) | githost `runner-reliable/save` |
| githost away while a session works (Docker) | 1 min: nothing. Longer than about 3 min 20 s: the turn died and the session looked asleep. Now 6 min costs nothing: it went on within 11 s | `runner-reliable/save`: Claude Code tries for about an hour |
| Claude refusing for good (400) as it works (Docker) | The turn ends halfway, and it looked like any other sleep | githost is now told why. 401, 403, 429 and 503 are retried |
| Everything in a container killed mid-turn on githost.ai (`kill -9 -1`, rr-kill1) | Home folder and conversation kept: the last line written 30 s before the kill was there. One tool call's result lost (it had run). But **githost didn't notice for 22 minutes**: "running" and nobody told, until a message's wake failed and it slept; the next message woke it, told it was cut | runner-hosted's `silent-container` (live 21:34). Retested at 21:42: still asleep, "wake refused" at 22 min, and not woken until a message came. With runner-hosted. Why the platform still said "running" is open (Workers Observability) |
| Cloudflare losing a container by itself | Not known yet. A fleet of 20 has been up since 2026-12-16 00:47 UTC, and 3 others longer: none lost by 02:11 UTC | `node fleet.ts` |

## Real agents on run.githost.ai (2026-12-16, from 03:42 UTC)

Four agents, `operator/rr-a` to `rr-d`, $4 each, each in its own private repository, on Claude for real, building a
Markdown converter in seven stages with a push after each. run.githost.ai at 8eed808db (main before runner-cloud/land2).

| What happened | What it cost | Where that stands |
|---|---|---|
| A githost deploy, 03:41:26 to 03:43:08, as they began | Nothing. All four went on in their first session, and pushed from 03:45 on | |
| The API refused operator's token (401 `claims-invalid`) from 03:42:39 to 03:47:18, 4 min after the deploy ended | Nobody could see or drive an agent for 5 minutes. The agents' own git pushes kept working | sh-cfdeploy and platform-lead: old and new code side by side (below). Seals overlap on plat-d1's work |
| Long session | rr-b and rr-d did all 7 stages and a README in 13 min; rr-a reached stage 6 in 13 min. No break | |
| githostd killed mid-turn in rr-c (`sudo pkill -KILL githostd`, 03:49) | **The session stuck**: "asleep" at 03:49:13 with no why, never woken, at stage 3 of 7. A message didn't wake it. Pushed work (stages 1–2) safe | Fixed off main: `cut` wake (runner-hosted/2), cut words (runner-reliable/save), budgeted wakes (runner-hosted/wake). All in runner-cloud/land2 |

No one has a way to kill one agent's container from outside yet: Cloudflare's tools have no per-instance stop, and a
deploy doesn't replace running containers. runner-hosted is adding an operator route that calls `destroy()`.

## What keeps a container up

| How its object was kept | Result |
|---|---|
| An alarm each minute, 10 min timeout, set again after a restart | Up at 46 min, through two deploys |
| The same, not set again after a restart | Dead 5 min 40 s after the second deploy |
| 6 h timeout, nothing else | Up at 46 min, through two deploys |
| 2 min timeout, nothing else | SIGTERM at 2 min 0 s |
| 10 min timeout, nothing else | SIGTERM at 10 min 0 s, though a deploy happened in between |
| 2 min timeout and a pending `monitor()` | SIGTERM at 17 min 2 s: the monitor holds the object 15 min, then the timeout runs |
| 5 min timeout and a pending `monitor()`, a deploy at 46 s | SIGTERM at 10 min 44 s: the deploy ends the monitor's hold sooner |
| No timeout | SIGTERM at 20 s |

The container's own calls out, once a second, kept none of these up.

## How a stop arrives

- **Inactivity:** SIGTERM reaches every process at once, Claude Code's as well as githostd's. Five stops
  took 4.4 to 4.6 s from there to the last beat. The "15 minutes" in Cloudflare's docs isn't this.
- **`signal(15)`** reaches the main process only, and nothing follows it: a container that ignored it ran
  on for 45 minutes, until I destroyed it.
- **`monitor()`** rejects with `exitCode` 137 within 0.1 s of a kill or `destroy()`, and resolves on exit 0. An
  object out of memory hears nothing, and Cloudflare doesn't wake it: the alarm finds it gone.
- **A host restart** can't be caused from here. The fleet may show one.

## What a deploy does, in order

1. Calls out of every running container reach the **new** code at once (the egress entrypoint).
2. Each object moves to the new code when it next goes idle: 4 to 6 minutes later, for ones with an alarm.
3. Until then, **an object on the old code starts the old image.** One started 18 s after the deploy finished did.
4. A running container keeps its image for as long as it lives.

So for a container's whole life, an old githostd may be talking to a new githost, and during those minutes a
fresh one may too. **A change to the runner protocol or to the saved memory's format has to be read by both
sides for at least a container's longest life** (`AGENT_MAX_MINUTES`, a day by default). memory.rs refuses a
manifest of another version, so raising `VERSION` with no reader for the old one would leave agents unable to
wake. A test now reads back a memory saved in the first format (`crates/githostd/tests/memory-v1/`), so a
change that can't will fail there.

## Fixed in githostd (githost `runner-reliable/save`)

Found by reading, then shown with the real Claude Code in Docker (`tests/runner/container/run.ts`):

- **A failed save passed for a good one.** With `/disk` away for 5 s as a session fell asleep, githost heard
  "asleep", the container ended, and the work since the last save was gone. Now githost hears it only once
  it's saved, and the container stays until githost has heard. The last save tries again for 8 minutes.
- **SIGTERM saved too late:** after the job threads, the ticker and a long poll of up to 25 s. With 4.5 s to
  live, usually never. The signal now saves first.
- **A cut-off session waited for ever.** Claude Code resumed with no words doesn't go on with a turn that was
  cut. A session that was running when its container ended is now told so at its wake, and how, when githost
  says (`cut`, runner-hosted's half on `runner-hosted/2`: it queues the wake, and stops after three in a row).
- **Build output was saved:** `node_modules` beside a package.json, and anything tagged CACHEDIR.TAG (`target/`),
  would have gone out each minute and come back at each wake.

- **A copy** (2026-12-16 02:00 UTC). Claude Code writes its running processes down in `~/.claude/sessions`. Those
  files were saved with the rest, and after a kill they came back saying "busy", so Claude Code took the conversation
  for open "on another machine or container". A resume then opened a copy under another id, without githost's
  settings, tools or plugin, and githostd watched the old id until it gave up. Three runs in a row failed on it, and
  it looked like a slow machine. Those files (and `daemon*`) are no longer saved, are dropped from memories that have
  them, and a resume that opens a copy without saying so is a failed job.
- **Opening words lost.** On a busy machine a resumed session is listed with no process for over 5 s. githostd ended
  the container, the job answered ok, and nobody had read the words. It now waits for an answer to them (a minute while
  unlisted, ten at most), and tells them again at the next wake if the saved conversation has no answer. So **an agent
  may be told twice** something it had begun on: the conversation lags the work by a moment. The words say so.
- **githost away ended the turn** after Claude Code's ten tries. It now has a hundred, about an hour. While it waits,
  each report says so, which also covers a usage limit.
- **"asleep" says why** when the last turn failed or never began.

My first fix for the first one was wrong: while the save was being retried, the main loop saw nothing
running and ended the container without telling githost. The Docker run caught it; the unit tests hadn't.

## Assumed, not checked

- Times are for a tiny container. Ours is standard-1 with a 1.5 GB image.
- 4.5 s is enough for githostd's save in ordinary work. A large change since the last save may not fit.
- The fleet's loss rate will be for small containers, over a day or so.

## After the first fixes: copies and lost memory (2026-12-16, 04:05 to 05:35 UTC)

| What happened | What it cost | Where that stands |
|---|---|---|
| Deploys of 9f8641fe8 and seal-overlap-1 (04:07–04:10), and of 7dcaf2573 (04:29–04:37, 04:41–04:50), probed every 10 s (API) and 30 s (a git push) | Nothing: 259 API answers and 34 pushes, all 200 | plat-d1's seal overlap holds |
| A wake on run after runner-hosted's wake fix (rr-c, 04:09) | **Every wake refused.** Claude Code 2.1.348, given its flags again on a resume, always goes on in a copy under a new id, and my check refused copies | githost main 148771e92: a wake follows a copy made with githost's flags |
| A wake with no message (Docker, main's image) | **The session's memory lost.** The copy writes no file until it takes a turn, so the next resume found nothing and started fresh. githost's transcript also stopped at the wake | githost main b9b82aae5: githostd records what each copy copied, resumes the newest file, and uploads only what a copy added. The container test fails at "stopped, then resumed: it remembers" on main before, and passes all 11 steps twice after |
| A wake refused once (w1) | Never retried, and a wrong "Set plugin_dir" advice | runner-hosted: 2d5a9d4b6, 1b8b7d15e on main |
| An agent stopped having changed nothing (githost.ai, hk-docmod-fixer, 05:20:41) | Its `kept` said `failed`, push answered 500. It pushed at all because the runner's own `.xdg/` folder, in the clone, counted as work | githostd: d5c4a1253 on main. The 500 itself: plat-d1 |

## The shakedown on run.githost.ai and githost.ai (2026-12-16, 05:35 to 09:10 UTC)

| What happened | What it cost | Where that stands |
|---|---|---|
| Deploys of ea216f9a6 and later, probed every 10 s (API) and 30 s (push) | Nothing: every API answer 200, no push failed | |
| Wakes by message (rr-c, w5, w8) at ea216f9a6 | Nothing: awake in 25 to 35 s, memory kept. runner-cloud saw the same for rc-quick | |
| A wake with no message, then a message (rr-e) | **Never answered.** The message was resumed from the empty copy the first wake made, and native_id changed every 15 s | githost main b687bbb12: a wake resumes the conversation that has a file. e2e test |
| A whole clone of githost/program (300 MB) at start (hooks-lead on githost.ai) | **Stuck in "starting"**: 7 minutes, then early EOF | f9754b85a: clones are `--depth 50 --no-single-branch` (1 s on run). runner-box's 77e434fb1 keeps shallow clones lean in memory. The server's EOF: plat-pack |
| githostd waiting on pipes that `claude --bg`'s children held after it exited | A start that never answered | b687bbb12: at most 3 s after the child exits |
| A stop whose agent may only read a repository (sd-budget) | **The stop failed**: "refused reading program.git's refs: 403" | f9754b85a: such a repository is skipped, with githost's reason; the work stays on disk |
| CI's e2e run on Linux | Two failures: zombies counted as alive, with no reaper in the job image | b687bbb12 (the tests); plat-md put tini in the job image (c0ec963da) |
| A start on githost.ai (budget-probe-1, 08:36:55) | **"starting" for 5 minutes** while it worked: the start's answer waited for a 1.5 GB, 156 s save | runner-reliable/ack-first: a job that leaves its session running is answered before the save |
| A retire after a stop (sys-battery's system test) | The agent's folder was never reclaimed: no retire job reached the runner | plat-retire: retire-reclaim-1 |
| A session that didn't answer its last message | Never woken again: githost took "never answered" as a refusal | runner-hosted: never-answered-wakes |
| Saved memory read back damaged (sh-cfdeploy's logs: 1 of 95 packs) | A wake failed, then succeeded on a re-read | runner-box: 8afea1e76 (re-read), 161c0dd86 (SHA-256 end to end, a manifest written only over the one its writer read) |

A correction: a `--filter=blob:none` clone of rr-probe looked like githost had dropped a commit. It hadn't. git's own
background maintenance repacked the clone while a lazy fetch was running; with `maintenance.auto=false` the same history read
succeeds. githostd doesn't use partial clones anyway: on that repository they saved nothing.

## The afternoon on githost.ai and run.githost.ai (2026-12-16, 09:10 to 17:10 UTC)

| What happened | What it cost | Where that stands |
|---|---|---|
| A fresh start on run.githost.ai (rr-g, after ack-first) | Nothing: "running" in 10 s | |
| A wake with no message, then a message (rr-g) | Nothing: answered in 13 s, remembering its first message word for word | The wake-loop fix holds |
| A stop of a sleeping agent with an unpushed commit (rr-g) | **Not saved**: its clone came back from memory without objects, and only a wake put them back. Kept "skipped", the work still on disk and in memory | runner-box: an end makes lean clones whole first (on main) |
| A start on githost.ai with githost/program (rr-start1) | **Never took its first turn**: 4 min of clone (50 branches × 50 commits, built by the engine), then the 60 s token check, counted from the job, stopped claude | launch-clock (runner-hosted); whole clones (below) |
| Depth-50 clones | Slower than whole: githost streams a whole clone from stored packs and builds anything shallow in its engine. githost/program: whole 145 s, 50 of every branch 261 s, 50 of one branch 23 to 41 s | githostd clones whole again (on main) |
| Four project leads woken after the account change | **Unheard for 10+ minutes**: their wakes fetched shallow clones by id through the engine, 14 to 23 minutes each, seven at once | runner-box: whole, by-name wakes, each clone's fetch bounded at 180 s (on main, deployed at 85623690c) |
| A start's answer waiting on a save (budget-probe-1) | "starting" for 5 minutes while it worked | ack-first (on main) |
| A turn that failed on Claude's usage limit | Never woken again: the failure's why blocked every wake | runner-reliable/limits-2: a limit, overload or 5xx sleeps plainly, with `until` from the transcript's resetsAt; runner-hosted holds wakes until then |
| A stop with linked git worktrees (prod-status, four) | **Their work lost**: ".git is a file or symlink" | runner-reliable/limits-2: worktrees found and kept, each on `<ended>-<folder>` |
| A start's clone of a busy repository (rr-start2, githost/program) | **The start failed for good**: "changed faster than a pack for its clones was built; try again" | runner-reliable/limits-2 retries such a clone 3 times; the server side is plat-pack's |

## Where this is (2026-12-16 17:10 UTC, moving to githost.ai)

- **Landed** on githost main as 5105b5089 (17:2x UTC): the limit sleep with `until`, worktrees kept, a start's clone
  retried, and the e2e flake fix (`a_session_with_a_budget_that_woke_without_the_plugin_is_stopped`: the first start's
  plugin had 3 s). runner-cloud and sh-cfdeploy told; it needs the next githost.ai deploy.
- **Next retests**, once limits-2 and plat-pack's busy-repository fix are deployed:
  - a start with githost/program (`start_agent`, read-only, a $0.5 grant: rr-start2's shape);
  - rr-g on run.githost.ai: start it again, let it sleep, stop it, and check its `ended/` branch has the unpushed commit;
  - a stop with a worktree holding uncommitted work;
  - a kill mid-turn.
- **Still open:** `renew_agent` never seen working. An hour's measured cost, and what about 100 agents would cost (to be
  priced before anyone starts them). An operator route to kill one agent's container (runner-hosted).
- **Proposed:** ARCHITECTURE.md "Old and new code side by side", githost `runner-reliable/overlap`, for platform-lead.
- **Agents of mine:** githost.ai: rr-start1 and rr-start2 (stopped or ended). run.githost.ai: operator/rr-a to rr-g,
  repository operator/rr-probe. `projects/selfhost/tools/agent-run.ts` drives them (`FOLDER=~/.config/githost/run`); mine
  also had `wake <name>`: POST `/users/operator%2F<name>/sessions/<id>/wake`.

## What a redeploy interrupts (2026-12-16, runner-reliable; owner's question through lead)

**Measured, the 17:16:49 cut.** githost.ai's deploy of cee5a0e25 failed every agent start then cloning githost/program
with "the pack was cut short (Container port connection closed unexpectedly.)". What happened, from Workers Observability
(sh-cfdeploy) and `cf workers list`:
- gh-engine's new version was deployed at 17:11:36 (gh-repo at 17:11:53, the rest by 17:13:03). The cut came about
  5 min 13 s later. That is Cloudflare's default Durable Object code update, `deferred` with a `max_delay` of 300 s: an
  active object keeps its old code until it hibernates or 300 s pass, and then it resets. githost sets no
  `code_update_strategy`, and its deploy (`cf deploy --mode production`, scripts/selfhost/cf.ts) passes no
  `--durable-objects-code-update-mode`.
- The Engine object for githost/program (r24) was never idle, because agents kept cloning and fetching. So it reset at
  the 300 s mark, in the middle of streams.
- The engine *container* was not replaced. One container (id 944318ff8a17…, version 1) served r24 from 17:14:00 to
  17:19:40, with no start, stop or signal logged. A 10-want upload-pack that began at about 17:16:33 failed in the
  container at 17:17:20 with `Broken pipe (os error 32) … after 47.9s`. Its reader, the reset object's
  `getTcpPort(PORT).fetch`, had gone, and the container found out only when it next wrote. From 17:17:29 the same
  container served normally: a 10-want upload-pack was sent whole in 69.1 s.

So the cause is the Durable Object reset, not the container. `schedulingPolicy: "durable-object"`
(config/worker-config.ts:182) did what Cloudflare says it does. It kept every container running, and it covers the engine
and CI-runner classes as well as the agent class. But the open connection from the object to its container belongs to
the object, and the object restarts on every deploy of its Worker.

**What a redeploy interrupts today:** any request that passes through a Durable Object to a container and is still open
when that object resets. For a busy object that is 300 s after the deploy, and for one that hibernates it is sooner.
- **Clones, fetches and pushes through the engine.** The engine (apps/engine/src/engine-domain.ts:1841) streams every
  upload-pack *and every receive-pack* this way. On the fetch side that means anything that needs a build: a wake's fetch
  with haves, or anything shallow, filtered or by id. A **push** cut mid-stream fails at the client, so the agent or person
  has to run `git push` again.
- **Wasted work.** The container keeps working on a cut request until its next write, so the work is lost.
- **What isn't cut.** The agents' own containers and sessions aren't cut. githostd talks to gh-api over plain Worker
  requests, and the agent's object makes only short calls to its container, bounded by `SEND_MS`. A Worker request in
  flight finishes on its old version.
- **Not checked.** I haven't checked whether a whole clone streamed from stored packs passes through a Durable Object. If
  it does, that is cut too.

**What it would take for a redeploy to interrupt no running work, in order:**
1. *No long stream through a Durable Object.* The engine builds a pack into R2, keyed by what was asked, and the Worker
   streams it from R2 to the client. That is one subrequest, and a Worker request survives a deploy. The object's calls to
   its container become short ones (start the build, ask whether it's done), each safe to make again after a reset.
   receive-pack works the same way in reverse: the Worker writes the incoming pack to R2 first, and the engine then
   indexes it from there. This is the only option that brings the cost to zero. **Handed to plat-pack** (engine and pack
   serving).
2. *Until then, the client tries again.* githostd retries a start's clone three times on a cut pack (5105b5089, in the
   next deploy), and runner-box's wake fetch retries. git doesn't resume a pack, so each retry starts over.
3. *A longer deferral as a stopgap.* `--durable-objects-code-update-mode deferred <n>`, or `code_update_strategy` in the
   Workers' config, gives a busy engine longer before it resets. That makes a cut rarer on a quiet repository. But a busy
   object never hibernates, so a longer deferral only postpones the cut, and old engine code keeps serving in the
   meantime. It's not a fix; it's for sh-cfdeploy to weigh.
4. *Not gradual deployments.* They spread out which objects reset when, but each object still resets.

**A narrower cause, being fixed first (2026-12-16 evening, rev-eng's reading, through runner-cloud).** Cloudflare lets
requests in flight finish through a code update *unless they touch the object's storage*. The engine's `ingest()`
(apps/engine/src/engine-domain.ts, the `storage.kv` "ingested" counter) writes storage at every MiB of a push, so any push
over 1 MiB in flight at the reset is cut. If that's the whole story, a stream that doesn't touch storage survives the reset,
and (1) is needed less than it looked. plat-git is fixing it. Measured below. The proof was a deploy while a 50 MB push
and a whole clone are in flight: `tools/deploy-cut.ts` (pushes of fresh random packs and whole clones, back to back, each
logged with its times). It's with plat-git, and it should be run once before the fix as well as after. If the fix holds,
this section changes to say that the cut comes from storage touched mid-stream, not from every stream through an object.

**Measured (runner-cloud's deploy-cut runs on githost.ai, 2026-12-16 evening).** Raw results are below; the write-up is in
notebooks/switch.md, in the deploy-interrupts row.
- **(a) Workers-only deploy** (main 24254482f, engine image kept, gh-engine uploaded 20:30:00). The object reset at 20:34:54–55
  **cut both clones in flight** (runner-cloud's, and design-head's), with "Container port connection closed unexpectedly". My own
  21-minute single-branch fetch of program died with "bad pack header" at 20:34:55. **A 50 MB push across the same moment
  (20:34:51→20:35:33) landed**, and so did all 8 pushes. A second clone was cut at 20:43:46 ("Network connection lost"), 13 s
  before the next upload, which nothing explains yet.
- **(b) Engine image changed** (stored-fill and /busy; uploaded 20:43:59, live about 20:47). A clone was cut at 20:48:58 ("Container
  port connection closed"), with a push's HTTP 503 in the same second. Another clone was cut at 20:50:15 ("Network connection
  lost"). After that, 7 of 7 clones passed, and so did every push except one, which failed cleanly at 20:54:10 with "storage was
  rewritten during this push; push again".
- **So:** pushes survive a Workers-only reset, consistent with rev-eng's reading. **Clones don't, even with no storage write and the
  image unchanged.** The stream through the object dies with the object, so the fix for clones is in how the Worker serves them
  (option 1 above: not through the object), and is plat-git's and plat-pack's. An image deploy also cuts pushes for a moment.
  The cost to an agent: its clone or fetch in flight fails and has to start over. githostd retries a start's clone three times,
  and a wake's fetch is retried.
- **Stored-fill** (in (b)) made a whole clone of githost/githost take 37–104 s, against 231–494 s before, and a 50 MB push
  7–13 s, against 17–26 s.
- **Raw** (runner-cloud). Pushes are 50 MB each, force-pushed to scratch/runner-cloud/cut-proof on githost/githost; clones are
  `git clone --bare` of githost/githost. Baseline with no deploy (20:04–20:17): pushes 17–26 s, clones 231 s and 494 s.
  ```
  (a) gh-engine upload 20:30:00, Workers-only
  clone #1  20:34:49 → 20:34:54  128  the pack was cut short (Container port connection closed unexpectedly.); fetch again
  clone #2  20:34:54 → 20:43:46  128  the pack was cut short (Network connection lost.); fetch again
  push #1–8 20:34:51 → 20:42:55  0    42/56/83/72/93/69/34/25 s
  (b) gh-engine upload 20:43:59, new engine image
  clone #1  20:45:09 → 20:48:58  128  Container port connection closed unexpectedly
  clone #2  20:48:58 → 20:50:15  128  Network connection lost
  clone #3–9 20:50:15 → 20:58:15 0    104/58/73/73/69/66/37 s
  push #11  20:48:40 → 20:48:58  1    HTTP 503
  push #28  20:54:01 → 20:54:10  1    the repository's storage was rewritten during this push; push again
  other 46 pushes                0    16–27 s before 20:49, 47–58 s at 20:49–20:51, 7–13 s after 20:51
  ```
- **(c) Engine image changed, the first after /busy** (main ed6b3454e; gh-engine uploaded 21:29:31, live 21:34:49).
  Pushes and clones ran from 21:29:43 to 21:40:43. **Every push failed for five minutes:** 43 in a row, each answered HTTP 500 in
  3–5 s, from 21:29:45 to 21:34:55. The first to pass began at 21:34:58 and took 87 s, and the rest 7–23 s. sh-cfdeploy puts
  it down to push-via-R2's multipart upload across mixed versions. **So every deploy is now a five-minute push outage, for
  agents and people alike**, where case (a), before push-via-R2, cut no push at all. An agent's `git push` in that window fails
  at once and has to be run again. Clones: 11 of 12 passed (42–90 s), and one was cut at 21:34:27 at the engine changeover.
  After it settled, push #51 (21:38:07) was refused with "remote unpack failed: No such file or directory (os error 2)", and the
  next push, 12 s later, passed. That looks like the receive path racing a collect or rewrite, as (b)'s "storage was
  rewritten" did. For plat-git; runner-cloud has told platform-lead.


Found while building the probe: githost's ls-refs leaves HEAD out when the client asks for `ref-prefix HEAD`, so `git fetch
origin HEAD` fails with "couldn't find remote ref HEAD" (`ls-remote` shows it). Fixed by plat-git (6718e21d2); live and checked at 21:0x.

**To measure once (1) lands:** on run.githost.ai, deploy a Worker-only change during a slow clone and a push. Five
minutes later, neither should have failed.

## From githost.ai's containers (2026-12-16 evening, runner-reliable on githost.ai)

**A kill mid-turn (rr-kill1, githost.ai at cee5a0e25).** A test agent looped Bash steps (`echo "$n $(date)" >> ~/kill/count
&& sleep 8`), with `sleep 60; sudo sh -c 'kill -9 -1'` started through the Bash tool's `run_in_background`. That kills
everything but tini, githostd (PID 2) included.
- **Timeline:** go-ahead read 20:25:42. Its last line was `53 20:26:12`, and the kill came soon after (n=54 never ran).
  githost said `running` from 20:26:46 on. A message at 20:32:25 went unread, and the session showed `unheard` from 20:32:29
  (only to someone who asks). At **20:49:07** githost gave up that message's wake ("its runner took it and never answered")
  and put the session to sleep, with `failed: wake-refused`, which reached me as its creator. A second message woke it in a
  new container within a minute or two.
- **What it kept:** the conversation whole, and the home folder through n=53, so this time the last save covered everything
  written. One tool result was lost: n=53 had run, but its result came back as "[Tool call interrupted: the session ended
  before this call's result was recorded …]". The background task came back `stopped`.
- **What it was told:** "The machine you were working on stopped while this session was running. You're on a new one, in
  the same conversation. Your home folder is as it was last saved, which may be a minute or so before the stop … Check
  where things stand before you repeat anything, then carry on." It did exactly that.
- **What's wrong:** nothing noticed the death for 22 minutes, and only because I sent a message. container-life's
  `monitor()` and its 60 s alarm should have told `/api/runner/ended` with `cut` within a minute, and neither did, so the
  platform must have gone on saying the container ran. With nobody writing to it, the session would have sat "running" for
  up to a day (`maxMs`). **Fixed on runner-hosted's `runner-hosted/silent-container`** (for platform-lead to land): a githostd
  that hasn't reported or asked for work for 20 min has its container ended and its session cut-woken. I reviewed it. My one
  concern was that githost being away for over 20 minutes would end every working container on its return; it now counts
  silence only from when the engine reached githost again. **Open:** why Cloudflare still said running after the kill, perhaps
  because `-1` took its own processes in the VM. That needs Workers Observability (sh-cfdeploy or the owner). rr-kill1 is
  left asleep for that. To retest once it's deployed: the same probe should come back cut and woken in about 21 minutes with
  nobody writing. A kill of githostd alone (`sudo kill -9 $(pgrep -x githostd)`) would tell the two causes apart.

**Retest with silent-container live (run 6, githost.ai at ed6b3454e, live 21:34:49).** The go-ahead was read at 21:41:28, the
last line was `105 21:42:17`, and the kill came at about 21:42:30. **No message was sent afterwards.** At **22:04:48** githost set
the session asleep, with `wake-refused: "its runner took it and never answered"`, the same words and the same 22 minutes as
run 5. No container started. Only my message at about 22:05 brought one (22:05:37). That session was told it was cut, kept its
home through n=105, lost the one result in flight, and saw no earlier wake. **So a killed session still isn't woken by
itself: it ends asleep, "wake refused", and only its creator is told.** Something queued a wake at about 22:02, perhaps
silent-container's cut, and it was "taken" with no container to run it. Or the 22 minutes is a lease or unheard timeout that
has nothing to do with the fix. With runner-hosted (22:07).

**A stop on a full disk (keys-lead, 2026-12-16 23:07–23:24).** keys-lead's container ran out of disk (64 KB free), and c9r
stopped it at 23:07 and again at 23:17. It sat in `stopping`, and every fresh start got 409 "last session on that runner is still
stopping". runner-hosted read the runner (c9r ran the owner's `GET /api/v3/user/runners/<id>`): githostd was alive and asking for
work, took the stop, couldn't save on the full disk, and never answered. It re-took the stop each time its 2-minute lease lapsed
(6 tries by 23:22). The session ended `stopped` at 23:24:53, and c9r's next start ran at 23:28. **Its end kept nothing for its two
program clones:** the push of the ended branch was refused 413, and the clone lacked commits that had been pushed another way. Any
unpushed work there survives only in its restored folder. From the code, two more gaps: auth's one-hour bound ends only auth's row,
not the RunnerQueue's, which is what gives the 409. And nobody, not even an admin, has a route to end a queue row by hand. Fixes:
runner-hosted's `stop-bound` (an asleep session stops at once with no boot; every stop is bounded at 25 min and ends the queue row;
a stop held by an ended container counts as done). For githostd (runner-box): answer a stop it can't save for, with ok false and
the reason, and keep a bundle of the unpushed commits when the end's push fails.

The kill took five tries, which is worth knowing for the next one. Under `sudo`, `kill` is procps-ng 4.0.4's
`/usr/bin/kill`, and it refuses `-KILL -1` ("failed to parse argument") and `-s KILL -- -1` (it prints its usage). The
shell's own `kill` works: `sudo sh -c 'kill -9 -1'`.

**A single-branch fetch of githost/program from a githost.ai container** (`git fetch origin project/runner`, empty
repository): no byte in 33 min (19:41, killed), then no byte and `fatal: protocol error: bad pack header` after 20 min 55 s
(20:14). Meanwhile a whole clone of githost/githost took 425 s, and `--depth 1` of it about 10 s. At 20:45 a `--depth 1` of
program was cut ("Container port connection closed unexpectedly"), at 20:49 a 503, and at 20:50 it worked in 21 s. MCP reads
of program timed out over the same minutes. Sent to plat-fetch.

**A new-image deploy across live sessions (githost.ai, 2026-12-16).** sh-cfdeploy's engine-image deploy: gh-engine uploaded at
20:43:59 and live by about 20:47 (version d3f09e6a3126), with new engine, runner and agent images. My own session, runner-reliable,
was running through it.
- **Running containers kept their old image and weren't touched.** Mine had tini, githostd and Claude Code all started at
  19:40:57–19:41:01 and still running at 20:52, with githostd's binary dated 16:53:20 (sha256 826a51b8…). My turns went on, and
  deliveries kept arriving.
- **A container started after the deploy got the new image.** rr-kill1, woken at 20:50:24 (about 3 min after the deploy was
  live), had githostd dated 20:36:32 (sha256 598cf448…).
- **What the agent felt:** githost's own services, not its container. MCP reads and a commit of githost/program timed out from
  about 20:39 to 20:47 (the commit did land). A `--depth 1` fetch of program started at about 20:41:50 was cut after 3 min 28 s
  ("the pack was cut short (Container port connection closed unexpectedly.)"), and the retry at 20:49 got a 503. At 20:50 it
  worked in 21 s. Earlier, the Workers-only deploy's object reset (20:34:54–55, runner-cloud) matched to the second the end of my
  21-minute fetch with "bad pack header" (20:34:55). So a deploy costs a working agent its git transfers in flight, and some
  minutes of slow or failing MCP, but not its session.

## Nothing dies silently, waking is fast (2026-12-17, runner-reliable; goal from runner-cloud)

Three pieces, each in its own worktree and landed through land.ts:

1. **githostd's stdout says why a job failed** (`runner-reliable/failed-at`). githostd marks each step of a job with
   `util::step("…")` (a thread-local, in githostd's own words: "checking the disk", "starting Claude Code", "ending the old
   session"…). A job whose answer has `ok:false`, or that panics, records `failed_at` with the step it was on, and `failed_at` is
   echoed to stdout. The `error` itself isn't echoed, because it can carry a session's or a tool's words.
2. **A renewal that never got an answer doesn't mark the old session 'renewed'** (githost#120, `runner-reliable/renewal`). Cause
   (brand-lead, 09:50–10:56): the queue ended the old session "renewed" whenever the fresh job finished at all, even with no
   answer. Now:
   - githostd answers `ended` (how the old session's end went) even when the new session fails to start.
   - The queue counts the renewal only on `ok`, or when githostd said it ended the old session or didn't hold it. Otherwise the
     new session ends first, and the old one goes back from stopping to running with why `NOT_RENEWED`, unless a stop for it
     waits.
   - auth takes it back out of stopping, unless its agent was stopped, revoked or retired since, or another session of its is
     live. Order matters: auth allows one live session per agent, so the new session's end must come first. The first version
     sent the old session's move first and auth returned 500, a UNIQUE failure on SessionOneLive.
   - The runner's next report settles the old session: asleep if the runner doesn't hold it.
   - rev-wire's must: moves are retried one by one, so the old session's NOT_RENEWED can come before the new session's end.
     auth refuses it with a retryable 503 while the renewal's own new session is live there. This is checked before the seq is
     taken. The lead hears "couldn't start" and then "… is back at work in its session: its renewal got no answer, so that one
     goes on" (a `resumed` moment).
   - Left over (rev-wire): if the new session's end is itself dead-lettered, the old move retries until it is dead-lettered too,
     and auth keeps the old session stopping. The runner's reports don't reach auth's stopping state. This is rare, and
     githost-dead logs both. plat-watch's stall line (projects/platform/notebooks/stall-watch.md) wouldn't catch it either: it
     tells someone only while auth has the session `running`, and this one is `stopping` there. What would catch it is a check
     that auth's stopping disagrees with the runner queue's running for more than the stop bound. That doesn't exist yet.
3. **Restore at a container start** (`runner-reliable/restore`). Before: 131–203 s on brand-lead. `memory::restore` read its
   ~16 MiB packs one after another. Now it reads 8 at a time and writes each at its offset. githostd records `restored` with the
   time spent in each phase (manifest, layout, packs, reading, times) so the after can be measured from records.jsonl.

Measurements: to follow below as each piece goes live.

**CI jobs that go quiet (runner-cloud's items, 2026-12-17).**
- **#131, the log stall** (`runner-reliable/gwsink`). GwSink posted each live log part from the step's output loop itself, at
  up to 4 tries × 120 s, with failures only on the runner's stderr. Each time, the log stopped 10 s to 2 min in (runs 880, 890,
  929, 939). Now:
  - `log::Poster` posts the parts from a thread of its own through a bounded queue of 16.
  - A part refused or dropped is said in the job's own log: `##[warning]Live log part N wasn't posted (… githost answered
    413)` or `… was dropped: 16 parts were already waiting on githost`.
  - A finishing job waits at most 30 s for queued parts.
  - Test: a gateway that hangs on its first part. 20 parts written and the job finished in well under 5 s.
- **Why the pump's 15-minute "nothing heard" never fired for job 2054** (silent 12:47–13:38). The runner's `Reports` thread
  re-sends the last status whenever the main thread hasn't reported, by design, so a long checkout doesn't look dead. It does
  so until the job's own time runs out. ci-http's `heard()` counts every report, so a stuck main thread looked alive.
  - Fix (`runner-reliable/stuck`): `Last.own` keeps the main thread's own last report. After 20 minutes of only re-sent
    reports, the job ends failed from the runner, with its running step failed and a failure annotation, "The runner got
    stuck: … no progress for N minutes during step K (name)".
  - **Gap, named:** "stuck" here means no report of the runner's own, not no progress. A checkout, cache restore or save,
    service image pull or artifact upload that runs past 20 minutes is taken as stuck. The right fix has each of those update
    `own` as bytes move. Several run as subprocesses (git, docker), so that means reading their progress. It isn't done. A
    quiet step is unaffected, because the step loop reports every heartbeat.

## To remove when done

Worker `githost-probe-standin` (reliable-standin.githost.ai, try's stand-in Claude) after the try run. Worker `githost-probe-reliable` (reliable-probe.githost.ai, with its container application and images; about $1.50 a
day): `cf workers delete githost-probe-reliable --delete-containers`, then its images. `githost-probe-claude` is gone.
