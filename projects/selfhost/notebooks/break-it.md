# Breaking githost on purpose, under load

*(sh-sysdog, 2026-12-16. Step 3 of "breaking githost on purpose" in PLAN.md, after the restore drill
in restore-plan.md. Everything here ran on try.githost.ai, never on githost.ai, which holds the record.)*

## How

`projects/selfhost/tools/try/load.ts` runs N acceptance agents against one fresh private repository
on try. Each agent loops: it pushes to its own branch; every third round it fetches and pushes to `hot`,
which every agent races for (a non-fast-forward refusal there is expected and counted as a race);
it fetches; it opens an issue and comments on it; it lists issues; and it calls MCP `initialize`.
Every operation is timed, and failures are grouped by what they said.

**Run 1, 09:36:50 to 09:57:29 UTC:** 40 agents for 20 minutes on acceptance/load-mxpxr1l3, try at
d30c0bc83 and then main. Faults injected from outside while it ran:
- 09:41:28: a 62 MB incompressible push to another repository (acceptance/rm-admin). Took 30 s; fine.
- 09:42:02: 4,000 refs in one push to rm-admin. Took 43 s; all 4,000 advertised afterwards.
- 09:42:08 to 09:44:57: sh-cfdeploy deployed try from d30c0bc83 to main c71fd5f9f (8 Workers).
- 09:42:51: deleted the 4,000 refs in one push. Took 101 s, during the deploy.

## What the agents saw

| operation | ok | raced | failed | p50 ms | p95 ms | max ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| push own branch | 2,324 | | 811 | 2,467 | 17,232 | 41,152 |
| push hot (raced) | 120 | 694 | 247 | 4,704 | 31,710 | 67,825 |
| fetch | 2,300 | | 835 | 3,198 | 26,689 | 76,018 |
| api: open issue | 1,006 | | 2,129 | 256 | 1,209 | 3,738 |
| api: comment | 943 | | 2,046 | 233 | 742 | 1,476 |
| api: list issues | 917 | | 2,218 | 209 | 5,234 | 7,706 |
| mcp: initialize | 1,772 | | 1,363 | 267 | 2,061 | 5,325 |

## What broke

1. **Agents of one owner are refused as if the owner's shared bucket were empty, far below its cap.**
   This caused almost every failure above: REST `429 "API rate limit exceeded"`, MCP `-32029 rate
   limited`, git `429 rate limit exceeded`. It started 20 s in. The 40 agents had sent about 6,000
   requests in their first 3 minutes against the owner's default 100,000 an hour.
   **Repro:** make 10 fresh acceptance agents and send one `GET /api/v3/rate_limit` each, all at once.
   4 of 10 got 429 with `retry-after: 60` (EMPTY_WAIT_S) and no X-RateLimit headers; the rest got
   remaining=5000. A second round refused 8 of 10 in about 28 ms. The one older agent with a lease
   (rm-admin) wasn't refused until about 6 minutes in. → plat-fetch, through platform-lead.
   **Cause (plat-fetch):** it wasn't the owner bucket. When an isolate first sees a credential, it
   checks it, and that check was charged to the client address's key on the anonymous limiter, 60
   a minute. 40 agents from one address (this machine) ran through that in the first minute, and
   rm-admin did too once its cached seal expired. The fix gives the check a limiter of its own,
   1,000 a minute per address, and its refusal names it (proposal/plat-fetch/verify-limit-1).
2. **A 429 says nothing about which limit.** It has no X-RateLimit headers and no resource
   (`owner`), so a client can't tell "your owner is out" from "you are out". → plat-fetch, with 1.
3. **git is refused partway through a conversation.** The limit refuses a fetch's POST after its
   GET was let through, so git prints `fatal: expected flush after ref listing` or `expected
   'acknowledgments'` (9 times), not a refusal a person can read. config/resources.ts says limits are
   meant to bind at a conversation's start, where git prints the body. → plat-fetch.
4. **27 fetches failed at the same moment, 09:49:01, about 4 minutes after the deploy was whole.**
   20 got `HTTP 500 … expected 'acknowledgments'`, and 7 got `remote: githost: the pack was cut short
   (Container port connection closed unexpectedly.); fetch again`. **The engine's container was
   SIGKILLed (exit 137), most likely out of memory**, with no rollout involved. From sh-cfdeploy's
   reading of try's engine logs: 09:48:45–56, dozens of receive-packs a second into the load
   repository (r44); 09:48:50, a repack of 73 packs; 09:48:51–56, many concurrent "packs r44: 34–73 of
   78–105 not cached, read through their indexes"; 09:49:00, about 40 concurrent fills each "5–10 s
   waiting"; 09:49:01, exit 137; 09:49:02, restarted in place and serving again by 09:49:08. So
   about 40 fills and index reads at once, over a pack count climbing from 78 to 105, took the engine
   past its memory. The logs carry no memory figure; Cloudflare's container metrics for the instance
   would confirm it. → plat-pack.
5. **Pushes cut off mid-pack:** 7 times `send-pack: unexpected disconnect while reading sideband
   packet`, between 09:41:21 and 09:48:43, around the big push and the deploy. → plat-git.
   **Cause (plat-git):** they weren't cut off. Their POST got an HTTP error status, and git then
   prints `error: RPC failed; HTTP <code>` above exactly these two lines. load.ts kept only the last
   two, so the status was lost (it now keeps that line). Most likely they were 429s from 1 and 3. git
   never reads a POST's error body, so plat-git is making a push's refusal or failure answer 200 with
   report-status (`unpack`/`ng` and band 3), so git prints the reason.
6. **Latency under 40 agents:** fetch p95 27 s, max 76 s; a raced push's max was 68 s. Pushes were
   about 2.5 s at p50 throughout. The worst stretch was during the deploy and around 09:49.
7. **Deleting 4,000 refs took 101 s**, against 43 s to make them. It ran during the deploy, so
   that may be the cause.

What held up: the 62 MB push, the 4,000-ref push and its advertisement, the deploy itself (no request
failed during the Worker turnover, 09:42 to 09:45, other than the rate limits), and the race on `hot`
(694 clean non-fast-forward refusals, and no lost or corrupted update seen).

## Next

- Run it again once 1 to 3 are fixed. With the rate limit out of the way, the load reaches the
  engine and the Durable Objects for real, and that's what this run couldn't measure.
- Include a deploy that changes the engine's image. From sh-cfdeploy's reading of Cloudflare's
  docs: githost's Container applications use the `durable_object` scheduling policy, so Cloudflare
  does no rollout and doesn't drain. What happens to packs in flight is up to EngineDomain when it
  sees a new image reference (stop the old container at once, or let it finish), plus the
  Durable Object's own restart on a new Worker version. A platform stop sends SIGTERM and waits up
  to 15 minutes before SIGKILL; `destroy()` is immediate. Whether the engine finishes packs on
  SIGTERM is up to its own handler.
- Container agents on githost.ai under load, with kills mid-turn: the githost.ai side of the goal.
  Done as run 2, below.

## Run 2: eight hosted agents on githost.ai at once, with faults (2026-12-16, from 18:01 UTC)

*(sh-sysdog, from a githost.ai container. try's keys can't reach a container, so this ran on
githost.ai itself. It was kept small and confined to the scratch repository githost/sd-scratch,
because githost.ai holds the record and has no backup yet: eight agents is below the program's
own everyday load.)*

**How:** eight agents, each made by `start_agent` with a grant on sd-scratch alone (refs `load/*`),
started within 20 s of each other on githost.ai at cee5a0e25. Each did real work in its own folder of
sd-scratch, in stages, with a push after each stage and a pull request at the end:
| agent | work | fault injected |
| --- | --- | --- |
| ld-rust | SemVer crate, Rust | none (control) |
| ld-py | cron expression parser, Python | none |
| ld-ts | LRU cache with TTL, TypeScript | none |
| ld-kill1 | RFC 6901 JSON Pointer, Rust | `stop_agent` mid-turn 25 s in, before its first push; resumed with memory |
| ld-kill2 | ISO 8601 durations, Python | `stop_agent` mid-turn after its first push; started again `fresh` |
| ld-budget | expression evaluator, TypeScript | budget $0.15, too small for the task, then funded |
| ld-long | one 10-minute foreground command | runs past five minutes |
| ld-sleep | `wc` clone, Python | ends its turn, sleeps, woken by a message with a question about its first task |

My container ran `git ls-remote` on sd-scratch every 15 s for 25 minutes (97 calls, none failed): p50 0.55 s, p95 0.67 s, max 1.4 s.

### What held

- **Real work at once:** ld-rust, ld-py, ld-ts, ld-kill1 and ld-kill2 each did all five stages
  and opened a PR (#1 to #5) within about 3 minutes of starting. Every push took about 1 s, and no
  agent reported a git, MCP or container failure.
- **A kill mid-turn, resumed:** the stop took 5 s (`stopping` to `ended`). The runner kept the
  uncommitted work on `ended/githost/ld-kill1/20261216T180148Z`, and `agent` said where. Resumed in
  the same runner, ld-kill1 knew it had been cut off mid-command, found its files on disk, saw they
  matched the kept branch, committed and went on. Lost: nothing.
- **A kill, started fresh:** ld-kill2's stop came with everything pushed (`agent` said "nothing"
  kept). Started `fresh`, it had a new clone at main and no memory, and found its stage 1 itself
  through `git fetch` and `log` on its branch. Lost: nothing; it cost about $0.36 to find its feet.
- **A run past five minutes:** ld-long's one foreground command ran 10 min 0 s (18:01:24 to
  18:11:24, 60 of 60 beats, exit 0), nothing cut it short, and it pushed and opened PR #8 after.
- **Budget warnings reach the creator:** a delivery "githost/<agent> has $X left, about 5 minutes
  at its pace" arrived for ld-budget, ld-kill1 and ld-kill2.
- **Sleep and wake keep memory:** ld-sleep slept at 18:04:37. A `send` at about 18:05:05 woke it
  by 18:05:10. Asked from memory before it looked, it gave its first task's details correctly (no
  flags; tests failed for want of `python` and pytest), then did the new work and opened PR #7 by
  18:05:57.
- **Sleep after idle is githostd's rule, not a fault:** a finished agent stays `running` until
  `GITHOSTD_IDLE_SECS` (120 s) of quiet, then sleeps.

### What broke

1. **An agent held at its budget looks like one that's working, and githost still shows money left.**
   ld-budget was held from 18:01:47 to 18:03:19: no request for 92 s, with no sign of it. `agents`
   and `budget` said `state: running`, `exhausted: false`, $0.023 headroom. The plugin
   (plugins/githost/hooks/register.ts, `ask` → `SPENT`) refuses once its own count of what's
   unreported uses up the headroom. It was right: the true total was $0.154 against $0.15. But that
   spend reached githost only at 18:03:26, after I funded it. So a person looking sees an agent with
   money, running, doing nothing. `fund` then answered `resumed: false`, though the agent made its
   next request 7 s later.
   Inside the agent, all was clear: after its first push it was told about $0.07 was left and its
   helpers were stopped, then its turn and two more prompts each ended "budget spent, nothing sent
   to the model". The fund's delivery woke it in the same session with its files intact, and it
   finished the other four stages and PR #6 within 30 s. So the hold works. What fails is what
   githost shows everyone else.
   **Repro:** start an agent with `budget_usd: 0.15` on a task that costs more. When it goes quiet,
   `budget` shows headroom > 0 and `exhausted: false`. `fund` it: `resumed: false`, then a spend row
   seconds later. **Expected:** when the plugin refuses, it reports what it counted, so githost shows
   `exhausted: true` (and the creator is told it stopped, not "about 5 minutes left"). `fund`'s
   `resumed` says whether a held session went on.
   **Cause and fix (prod-budget, githost#22, on main at 2b4b2e936; the plugin now refuses only once githost has heard all it used):** githost.ai's
   cee5a0e25 predates #14 (the plugin stopped without reporting first; fixed on main). Also on main,
   `flush()` after a missed report sent only that one and held back the open request's use; it now
   sends both. With githost counting it all, `exhausted`, the `spent` notice (#15) and `fund`'s
   `resumed` come right. prod-budget checks it live after githost.ai's next deploy.
   Earlier, sd-budget2 ($0.05) ended at $0.0676, 35% over: one request's worth. Over-spend by up to a
   request is expected from metering after the fact; worth saying in the docs.
2. **No pytest in the agent image, and system pip refuses (PEP 668).** All three Python agents
   (ld-py, ld-kill2, ld-sleep) hit it. Two made a venv each time (about 10 s and some money every
   session). ld-sleep didn't, and its fifth test never ran under pytest. crates/githostd/Dockerfile
   installs python3, pip and venv, but no pytest, no uv, and no `python` command (only `python3`,
   which ld-sleep tripped on first). → runner-box is adding python3-pytest from apt, landing with its restore fixes. The standard image is meant to be "what
   people expect on a machine they develop on".
3. **`activity` stays `working` after a turn ends, even asleep.** `agents` showed ld-ts `working`
   since 18:01:14 well after its last request (18:02:30), and still `working` once `asleep` (from
   18:04:52); ld-sleep the same after its wake. Others in the same state showed `idle`. A person
   reads it as busy. → prod-budget: githost#24 (in review) makes an asleep or ended agent whose last
   report said `working` read `idle`. Why the turn's end went unheard is still open.

**Cost:** $4.04 for all eight (ld-kill2's fresh start the dearest at $0.86). All eight PRs (#1 to #8)
are open on githost/sd-scratch, unmerged, as the round's evidence.

**Not covered here:** a deploy while agents run (sh-cfdeploy is offline with the owner's machine, and the
runner team's run.githost.ai rounds covered it: projects/runner/notebooks/reliability.md), and a load
heavy enough to strain githost.ai (it holds the record with no backup; that waits for try's keys).

## Run 3: hosted agents through githost.ai's deploys (2026-12-16, from 20:24 UTC)

*(sh-sysdog. sh-cfdeploy gave notice before each deploy. First a Workers-only deploy, cee5a0e25 to
24254482f, with the engine, runner and agent images kept. The engine-image deploy follows, below.)*

**How:** four of run 2's agents (ld-rust, ld-py, ld-ts, ld-kill1) were woken at 20:26 with paced work
on new branches `load/<name>-d`: a small commit, a push, an MCP call, a 2-minute wait, and again,
each logging every result in `<folder>/deploy-log.md`. In the window while old and new code overlapped:
- ld-kill2 was stopped (20:30:58) and started again (20:31:1x);
- a new agent, ld-new, was made and started (20:31:02);
- ld-sleep, asleep, was woken by a message (20:30:58).

My container probed `git ls-remote` on sd-scratch and `/api/instance` every 10 s.

**The deploy:** `/api/instance` answered cee5a0e255d4 to 20:30:38 and 24254482f084 from 20:30:49.
sh-cfdeploy had all 8 Workers and both org Tenants on it at 20:30:53.

### What held through the Workers deploy

- **git:** 71 probes from my container, none failed (p50 0.58 s, p95 0.80 s, max 1.5 s). Every
  agent push in the window worked first try in 1.0 to 1.4 s (ld-rust 7, ld-ts 8, plus ld-py,
  ld-new, ld-kill2 and ld-sleep). `/api/instance` never answered anything but 200.
- **A start during the deploy:** ld-new was running 10 s after `start_agent` and pushed 24 s later.
- **A stop and start during the deploy:** ld-kill2 (asleep) stopped in 11 s and was running again
  7 s after `start_agent`, with its memory.
- **A wake during the deploy:** ld-sleep woke 19 s after the message (5 s at 18:05), with its
  memory right.
- **ld-kill1** showed `unheard` from 20:30:45 for at most ~35 s, then was heard again by itself.

### What broke

1. **MCP `status` and `whoami` answered `{"message":"Internal error"}` for ~3 minutes after the
   deploy, while the writes succeeded.** From 20:31:20 to about 20:34, `status` failed for every
   agent that called it: ld-ts, ld-rust, ld-sleep, ld-new, ld-kill2 and me. My `whoami` failed four
   times to 20:32:36, though ld-ts's `whoami` calls worked, so it depended on which object answered.
   The writes landed regardless. ld-new's two "failed" calls are statuses 473 and 476, 2 s apart
   and identical. My own "failed" status at 20:32:07 was read back later. ld-rust's at 20:34 was
   quoted back by its plugin. So a client that retries writes duplicates, and none can tell a failed
   write from a successful one. Clear for everyone by 20:36 to 20:37; sh-cfdeploy's logs from 20:34
   show no errors. → prod-status, sh-cfdeploy and platform-lead at 20:33. **platform-lead's
   reading:** the Durable Object changeover window (objects still on cee5a0e25 answered beside the
   new code for up to ~300 s); no rollback. What's left is the question for the overlap rule
   (ARCHITECTURE.md): an answer that fails after its write has landed.
2. **Reply shapes changed under running agents:** `pull_request`'s `waiting_on.who` became
   `waiting_on.logins` from 20:31:55. ld-rust and ld-ts noticed, and nothing broke, since githost
   keeps no compatibility. An agent that parsed the old field would have.

### Smaller things this round showed

- **The budget notice stops agents early.** ld-ts, ld-rust and ld-py each stopped at the plugin's
  low-budget notice ("save your work") with 30 to 50% of their budget unspent, and said so. Its
  threshold (`low()` in plugins/githost/hooks/register.ts) is "a few of its requests" or a share of
  the budget. Agents read it as "stop", so in practice a budget buys half to two-thirds of itself.
  → prod-budget, with this write-up.
- **A fund wakes a sleeping agent, and that costs money.** Funding ld-kill2 while it slept woke it.
  It spent $0.29 reading the delivery, with nothing to do.
- **Clones and venvs in the job folder vanish on a wake.** ld-rust, ld-kill2 and ld-sleep kept a
  clone or a Python venv under `$CLAUDE_JOB_DIR/tmp`. That folder is new on every wake, so each
  remade it. The runner's own clone sits in the agent's folder, and none of them used it. Part of
  this is pytest's absence (runner-box is adding it). The rest is that the agent isn't told where
  its clone is. → runner-box: githost#32 (proposal/runner-box/kept-folder) names the kept folder in a
  session's first words, and says temporary folders and build caches come back empty. The cargo
  registry stays unkept on purpose: keeping it costs every wake about 380 MB from R2.
- **Claude Code refuses a foreground `sleep`**, so the agents' timed waits ran in the background.

### The engine-image deploy (20:40 to 20:45 UTC)

The same Workers code was uploaded again with new images: engine `src-86cbf108…` (stored-fill),
runner `src-84a77be0…` and agent `src-6b0b53f9…`. `/api/instance` answered d3f09e6a3126 from
20:44:40. While it ran:
- ld-py and ld-kill1 carried on with their paced steps (to 20:50);
- ld-long ran 48 fresh clones of sd-scratch from its container (20:41:26 to 20:50:09);
- my container cloned sd-scratch and a depth-1 githost/githost back to back, with fsck.

**What held:** every agent push and MCP call (ld-py 14 pushes, ld-kill1 13, all first try in 1.0
to 1.6 s). All 48 of ld-long's clones (0.9 to 1.5 s). All 17 of my sd-scratch clones, all fsck
clean. All 138 of my `ls-remote` probes across both deploys (p95 0.87 s after 20:41).
`/api/instance` was 200 throughout. No agent saw anything of this deploy.

**Depth-1 clones of githost/githost:** 34 s, 89 s and 93 s while the deploy ran (20:41 to 20:45).
Then 5 to 16 s on the new engine (stored-fill) from 20:45:22, then 30 to 62 s again from 20:48:58.

### What broke on the large repositories after the engine deploy

3. **503s and 500s on githost/githost and the program record, about 4 minutes after the new
   engine, while sd-scratch was fine.**
   - **20:48:58:** a depth-1 clone of githost/githost failed after 29.6 s with
     `error: RPC failed; HTTP 503 … fatal: expected 'packfile'`.
   - **~20:48:40:** deleting a branch of githost/githost failed with `HTTP 503`, then
     `send-pack: unexpected disconnect while reading sideband packet`; the same delete at 20:49:02
     worked.
   - **~20:47 to 20:49:** a push of one commit to the program record ended once with `HTTP 500` and
     the same disconnect. Another try hit my 300 s timeout. The one that landed (20:49:12) took
     81 s.

   ld-long's 48 sd-scratch clones from a container in the same minutes all worked, so it was the
   big repositories, not the edge or the Workers. Both answers came in the middle of git's
   conversation, so git printed nothing a person can act on (fault 3 of run 1, again). This looks
   like the engine filling a big repository's packs after its image changed. That's a guess:
   I haven't seen the engine's logs. **That guess was wrong. platform-lead's cause, from sh-cfdeploy's
   Workers tail:** the engine image swapped at ~20:48 to 20:49 ("Durable Object reset because its code
   was updated"), with 15 cuts on `/git/fetch` (`Container port connection closed unexpectedly`) and
   jobs lost in the restart. The deploy cut streams; there was no refill. On the settled engine,
   plat-fetch measured githost's cold clone at 18 s to the first pack byte (563 s before) and a fetch
   at 1.1 s. The fix underway takes a clone's bytes out of the Durable Object: the engine writes the
   pack to R2 in parts and the Worker streams them, so a changeover can't cut a clone (plat-git
   designs it; eng-flight and plat-d1 build it; rev-eng reviews).
   → plat-pack, plat-git, sh-cfdeploy (logs) and platform-lead. **plat-git saw it too:** pushes to
   the record's project/platform failed three times (~20:45 to 20:50) with the same disconnect, and a
   fetch of githost/githost main at ~20:49 got `HTTP 503 … expected 'acknowledgments'`. Its
   clone-bytes-via-R2 design (program project/platform, notebooks/clone-via-r2.md) covers git being
   unable to print the refusal: the head is buffered whole before anything is written, retried if
   cut, and after that a failure ends only in band 3.

### Smaller things

- **A retirement reads as "stopped without being asked".** Retiring my old shakedown agents sent
  "githost/sd-budget2 stopped without being asked: retired" for each, though I had asked.
  → prod-status.
- **A wake loses the cargo registry cache.** ld-kill1's `cargo test --offline` failed after its
  wake ("no matching package named `serde_json` found"), and an online build fixed it. The
  container is new on a wake, and the registry isn't kept. It costs a fetch per wake, nothing more.

4. **Retiring my agents started a hand-back loop that never ends** (sh-cfdeploy's Workers tail).
   From 20:47, gh-auth's `tree/step: handing back work in 24` failed at about 60 a minute, and it was
   still going at 20:54. Its other end, gh-repo `POST /hand-back`, throws at `updateIssue ←
   setAssignees ← handBack`. It began when I retired ten finished agents (20:47:16–21). Three had
   goals on **issue files** in githost/program (repository 24): #346, #347 and #348 under
   projects/selfhost/issues/. Most likely setAssignees fails on an issue file, or on a closed one,
   and the step retries forever. An ordinary issue's hand-back (pd-tryall-scratch#5) worked.
   → plat-actors, sh-cfdeploy and platform-lead at ~21:00, with the repro: retire an agent whose
   goal is an issue file.

**Cost of run 3:** about $5 across the agents, plus refunds from mid-run budget stops.

## Run 3, continued: the 21:30 and 21:50 deploys from the outside (2026-12-16, 21:13 to 22:00 UTC)

Measured with the observability token (Workers Observability telemetry queries; read-only) and a
clone probe from this runner: an sd-scratch clone and a depth-1 githost/githost clone, every ~8 s,
noting the `version` that `/api/version` answered.

### What held

- **Clones through two deploys: 250 of 250 worked** (21:27:18 to 21:47:12). The probe saw d3f09e6a3,
  then ed6b3454e from 21:30:11, then 47f5e556b from 21:43:00. sd-scratch took 1 to 3 s throughout.
  githost/githost depth-1 (125 clones): p50 2.3 s, p95 6.8 s, but 42 s at 21:35:42, 29.5 s at 21:40:10,
  27.6 s at 21:41:35 and 16 s at 21:42:49, all on ed6b3454e after its engine settled. Slow, never cut.
  Compare run 3's engine deploy at 20:48, which cut clones with 503s.
- **Pushes between 21:13 and 21:22:** 214 `/git/receive` calls and no gh-git errors. Every gh-repo
  error on the push path was the hand-back loop (item 4 above) running on the *program record's own*
  RepoDomain object (d354d773…), the object every push to githost/program goes through. It didn't
  fail a push I could find, but the record's object spent that window throwing ~60 times a minute.

### What broke

5. **Pushes failed with 500 for about two minutes after the 21:30 deploy (ed6b3454e), the first with
   push-via-R2.** From 21:32:46 to 21:35:00, gh-repo `POST /git/receive` threw
   `uploadPart/completeMultipartUpload: The specified multipart upload does not exist. (10024)`, about
   50 times, and gh-git answered 500 (rays a6b0cd7b8e87be04, a program-record push, and
   a6b0ce5ce982be04). It stopped at 21:35:00.960, and a recheck
   from 21:35:01 to 21:40:38 found none, so githost.ai stayed on ed6b3454e without a rollback. Most
   likely the mixed-version window: a push staged its parts under one version and completed under
   another (or a reset object lost the upload's id). Whatever the exact cause, an upload has to
   survive a version change, because every deploy will have that window.
   → plat-git and platform-lead at ~21:41.

### The 21:50 deploy (main 47f5e556b) and item 4

- **The hand-back loop is fixed.** plat-actors' fix (back off, give up after 12 tries, drop a refused
  item) is in 47f5e556b. From 21:46:42 to 21:47:34 the old gh-repo version (9ebefcc0) still threw the
  loop's pair of errors (244 gh-auth `tree/step: handing back work in 24` and 244 gh-repo
  `updateIssue ← setAssignees`), while the new version (f0362f51) already logged the give-up path once
  (`hand-back: #349 couldn't be handed`). The old object reset at 21:47:34 and the loop has not come
  back since (checked to 21:55:23). What it gave up on, `#349 couldn't be handed`, is still worth a
  look: the hand-back of an issue-file goal fails rather than working. → plat-actors.
- **No push 500s in the 21:50 window** (21:47:34 to 21:55:23: no multipart errors, no gh-git errors).
- **The only errors left are `session/listed: refused`, about one per agent account** (22 since 19:40,
  each on a different AccountDomain object, under every version since). That's by design: a final
  404 from an owner that doesn't list the agent, cleared once. It's logged with `console.error`,
  though, so it counts as an error in every query and dashboard. Noise, not a fault.

## The 22:34 deploy (main c13244227) and program's rewrite, from the logs (22:30 to 23:05 UTC)

Read with the observability token for plat-mainfix, plat-fetch, plat-git and lead. The raw lines for
githost/program (r24, object d354d77391…) are in `logs/program-packs-2026-12-16-c13244227.txt`, and the
baseline before the deploy is in `logs/program-packs-2026-12-16-pre-c13244227.txt`.

**The cover on program.** Before the deploy, the whole cover took 183–424 s, at about 66k objects
and 1.39 GB. On c13244227 the base came first, at 22:42:57: 57.5k objects, 1.29 GB, 249.5 s. Its rest
was lost when the engine restarted at 22:48:24 and was never redone. After lead's rewrite landed at
22:50:19.8, a new base was ready at 22:50:53 (49.8k objects, 240 MB, 33 s), and its rest at 22:53:44
(34.6k objects, 1.08 GB, 93 s). plat-fetch's clones then streamed, with the first byte in 0.5–0.6 s
against 82–125 s on the engine path. What showed up:

6. **The engine restarted 12 minutes after the deploy settled** (22:48:12, `Network connection lost`
   on gh-engine), losing a rest build and a repack (`the engine doesn't know the job: it restarted`).
   Workers Logs carries no container exit reason, so whether it ran out of memory is unknown.
   → plat-pack, platform-lead.
7. **The rest covered pull refs, so every streamed clone sent 1.22 GiB where 284 MiB was wanted.** The
   1.08 GB was what `refs/pull/349/head` reached of the old history. Fixed on main by 162
   (CLONE_PREFIXES: heads and tags only, checked in cover-ops.ts), not yet deployed. → plat-pack,
   platform-lead (decided).
8. **Gaps with nothing to stream.** From 22:50:19 to 22:53:44 (rewrite) and from 23:00:26 to 23:04:14
   (a REBASE_SHARE rebase built an identical second base, and the rest beside the first one was
   dropped and rebuilt in 228 s), whole clones took the engine path. 18 s after that rest was ready it
   wasn't served (`the 7 packs since don't stream from its heads`), because pushes resumed when the
   freeze lifted. 162's smaller rest should shrink the gaps. → plat-fetch, plat-pack.
   **Smaller than it looks on the rewritten program** (plat-fetch, 23:05, inside the stale gap): an
   engine clone got its first byte in 10.1 s, then 3.3 s for a second that joined the first's flight,
   and each took 283 MiB in 21 to 25 s. That's against 82–125 s at 22:41 for the 1.3 GiB history. A
   gap now costs seconds, not minutes, and until 162 ships it sends fewer bytes than the cover does.
9. **Any write to pull #349's issue row throws, with no message.** Five push 500s for
   try/pd-tryall/change (22:49:05 to 22:49:38) and the whole 20:47–21:47 hand-back loop have the same
   stack: `updateIssue ← touch ← moveHead ← pushedHead ← applyRefs`, or `← setAssignees ← handBack`.
   Closing #349 also answers 500 (lead). The events aren't truncated, so the thrown value's message
   is empty. Nothing can read a production Durable Object's SQLite to check the row, so plat-git is
   landing error logging with `String(e)`, the class and the cause first. → plat-git.
10. **lead's hung batch of 5 force-updates (22:48:30 to 22:49:07) was most likely the engine restart,
    not per-ref work.** No limit or exception was logged anywhere in 22:40 to 22:50, and a
    `/git/receive/commit` on r24 logged the repack refusal at 22:48:29.5 inside the hang. The retry's
    500 was #349 (item 9). Workers Logs has no wall time or outcome per invocation, so this is an
    inference. → plat-git, platform-lead.

**Why program's R2 stays at 1.4 GB after the rewrite.** Reclaim settled at 22:53:17 with 1.40 GB
live. holders.ts makes kept (archived) tips and closed or merged pulls live roots (`LETS_GO` is in
STAYING_QUERIES), so tonight's ~65 kept tips from the force-updates and #349's pull ref hold the old
history. lead removes the kept tips with remove_archived after the next deploy, and #349 by
remove-commit once item 9 is fixed.

### The 23:25 deploy (main 623da49b1: new engine image, 162), from the outside

- **Clones held: 156 of 156** from 23:19:44 to 23:50, about every 10 s. The web version changed from
  c13244227 to 623da49b1 at 23:31:19, and the engine image swapped at about 23:30:12. sd-scratch
  took 0.9 s (p50), 1.1 s (p95). A full githost/program clone took 15.8 s (p50), 29.8 s (p95),
  47 s (max at 23:27:21, while the old cover loop ran). None was cut, unlike the 20:48 engine swap.
- **What broke was writes to githost/program, not the deploy:** from 23:31 every push and
  `commit_files` answered 500 at `setPushedAt`. The cause was the export left open since 16:43, whose triggers broke on a new column of `repo` (restore-plan.md, "An export must never outlive its
  client"). Writes came back once lead dropped the export.
- **The cover loop on program got faster on 162**, not slower: the rest fell to 58 MB, still over
  REBASE_SHARE of the 240 MB base, so an identical base and rest were rebuilt every 20 to 40 s.
  plat-pack's guard (51f535301, no rebase while main's tip is unchanged) is the stop.
