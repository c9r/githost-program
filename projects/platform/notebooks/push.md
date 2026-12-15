# Push: where a small push's time goes

plat-push, 2026-12-11. From platform-lead's brief: find where the ~240 ms of a small push goes. This was a measurement round, so no fixes were built.

The owner's correction (via platform-lead, 2026-12-11): no engine-free or Repo-DO special path. Work goes into making the git path itself fast. For the cold engine: what it costs to keep the engine warm while a repository is active. Today's 240 ms is acceptable, so this isn't urgent.

## Summary

- **Where the time goes (warm, load 22):** `git push` takes 103 ms p50 and 127 ms p99.
  - **About 57 ms is git itself.** It forks `git-remote-http` and `pack-objects` (47 ms of CPU) and makes three HTTP requests, because it always takes a 401 before sending credentials.
  - **Server time is 45 ms p50 across the three requests:**
    - the POST's gateway hops take 29 ms;
    - the GETs take ~9 ms;
    - the local front/wrangler proxy takes the rest.
  - **Inside the POST:**
    - engine `/commit`: 14 ms, of which 0.7 ms is work and ~11 ms is a local-only workerd↔engine response delay;
    - engine receive: 9 ms (index 1.1, connectivity check 1.7, R2 put through `/internal/packs` 4.0, HTTP ~2);
    - Repo DO CAS: 2 ms;
    - auth: 1 ms;
    - packList: 1 ms.
  - **Load:** search-gateway's 239 ms was mostly machine load. The same push is 135 ms at load 84 and 97 ms at load 11.
  - **D1:** the git push path makes no D1 calls. Auth is three parallel DO calls (Account DO verify, Repo DO policy, Account DO ownerView), `auth/authorize.ts:196`.
- **Cold engine (cache wiped before every push):**
  - small repo (1.8 MB of packs): +29 ms p50;
  - githost's own history (21 MB): +198 ms p50, 294 ms total.
  - Locally the engine process starts in 4.5 ms. Production adds the container start: "1-3 seconds" per Cloudflare. That start is what makes a person wait.
- **20 pushes a second to one ref doesn't hold today: 1.3 accepted a second with 10 clients, 0.3 with 40.**
  - 108 of 109 refusals happen inside git, client side ("fetch first": the advertised tip isn't in local history), so they never reach the server.
  - Only 1 reached the Repo DO CAS.
  - The server's per-push work (Repo DO CAS 2–3 ms) isn't the limit. The limit is one ref under optimistic concurrency, with each loser paying fetch, rebase and a new push.
- **Production shape:**
  - A warm push today crosses, on the server, ~5 Worker→DO round trips, 2 Worker→Engine DO→Container round trips, and one Container→egress Worker→R2 put.
  - Three can go or come off the critical path: `/commit` (async or lazy), packList (folded into auth's Repo DO call), and the R2 put (overlapped with the engine's index).
  - Production numbers for DO and R2 latency aren't in Cloudflare's docs. They need a post-deploy measurement, which is a reserved call.

## Method

- **Host:** githost main `f8f14f2e`, plus timing instrumentation on githost `proposal/plat-push/timing` (`a3447672`, `727c2117`). The instrumentation doesn't go to main.
  - **gateway:**
    - each hop is timed around its `await` (`apps/gateway/src/timing.ts`);
    - every git request logs one `timing {json}` line and answers `Server-Timing`;
    - `/internal/packs` PUT logs its R2 put;
    - wall-clock stamps go on each engine call's send and receipt.
  - **engine:** `receive-pack` returns `timing` (parse, ensure, index, check, upload, handler, arrival epoch ms). `/commit` returns its own time and arrival.
  - **front** (`scripts/front.mjs`): for every request tagged `x-push-id`, logs when the body was received, when upstream headers arrived, and when the request ended. That is the server time as git's socket sees it.
- **Serves:** `pnpm acceptance:serve` under `projects/web/tools/bounded.sh`, with state in `$TMPDIR`.
- **Tools:** `projects/platform/tools/pushbench/pushbench.py` (driver) and `analyze.py` (joins driver records with serve's log by push id; p50/p90/p99 by linear interpolation).
- **Push shape:** each push is one commit of 1–3 new ~50-byte files, sent with `git push -q origin HEAD:refs/heads/main` and `-c http.extraHeader=x-push-id: <case>-<i>`.
- **Per push, the driver records:**
  - wall time;
  - git's CPU (user+sys of all git processes, getrusage children);
  - the load average.
- **Cold:** `rm -rf <engine data>/<repo>` before each push. It forces `ensure_packs` to refetch every live pack from R2 through `/internal/packs`, as a freshly started container does. Locally I couldn't restart the engine alone: serve treats its exit as fatal. A process restart costs 4.5 ms locally (measured ×5), so the local cold cost is the cache refill.
- **Clock caveat:** Workers' clocks advance only across I/O. A gateway hop that is pure isolate CPU reads 0 ms; its cost shows only as front total minus gateway total, which is ≤4 ms p50 here, including the local proxies.

## A push is three HTTP requests

git sends `GET info/refs` without credentials, gets the 401 challenge, and only then sends credentials, even with them in the URL. So every push pays GET (401), GET info/refs (200), POST.

- **Locally:** the 401 round trip costs 4.4 ms p50.
- **In production:** it's a full client↔edge round trip.
- **Fix:** client-side config, for example `http.<url>.extraHeader=Authorization: Basic …` or a credential helper with `credential.<url>.useHttpPath`. Worth a line in docs/AGENTS.md. The server can't skip the 401: git sends nothing until it is challenged.

## Warm engine: warm2, the main case

150 sequential pushes, small repository, 2026-12-11 16:52, load1 22 (20–25). This was the quietest window of the session.

| measure (ms) | p50 | p90 | p99 | production? |
|---|---|---|---|---|
| **git push, wall** | **102.6** | **110.8** | **127.1** | client |
| git's own CPU (all git processes) | 46.6 | 50.6 | 54.8 | client |
| wall − server (git processes, scheduling, loopback) | 56.6 | 64.0 | 70.3 | client |
| **server, all 3 requests (front, end to end)** | **45.1** | **53.4** | **63.4** | |
| GET 401 challenge (front) | 4.4 | 11.5 | 15.0 | yes: client↔edge RTT + Worker + auth |
| GET info/refs (front) | 4.7 | 11.0 | 16.3 | |
| … gateway total | 1.0 | 2.0 | 2.5 | |
| … auth: 3 DO calls in parallel | 1.0 | 1.0 | 2.0 | yes: Worker→Account DO ∥ Repo DO ∥ Account DO |
| … advertise | 0.0 | 1.0 | 2.0 | yes: Worker→Repo DO |
| POST receive-pack (front) | 33.3 | 40.7 | 46.7 | |
| … front + wrangler proxy (front − gateway) | 3.7 | 8.4 | 11.6 | **local only** (edge→Worker in production) |
| … gateway total | 29.0 | 35.1 | 42.5 | |
| … auth | 1.0 | 1.0 | 2.0 | yes: 3 DO calls ∥ |
| … Repo DO packList | 1.0 | 1.0 | 1.0 | yes: Worker→Repo DO |
| … engine receive-pack (gateway's view) | 9.0 | 16.1 | 23.5 | yes: Worker→Engine DO→Container |
| …… request leg (gateway send → engine handler) | 1.9 | 2.6 | 7.4 | local: workerd→loopback; prod: 2 hops |
| …… parse command list | 0.0 | 0.0 | 0.0 | yes |
| …… ensure (live packs cached?) | 0.0 | 0.1 | 0.2 | yes |
| …… index-pack (read from request stream; no separate spool) | 1.1 | 1.4 | 4.6 | yes |
| …… connectivity check (opens every live `.idx`, ≤8) | 1.7 | 2.7 | 6.7 | yes |
| …… R2 put through gateway `/internal/packs` | 4.0 | 6.8 | 15.5 | yes: Container→EngineEgress Worker→R2 |
| ……… of which the R2 put itself (miniflare) | 1.0 | 2.0 | 3.0 | prod R2 PUT: no documented number |
| …… response leg | 0.1 | 0.7 | 6.4 | |
| … Repo DO update (CAS + pack row, one transaction) | 2.0 | 3.0 | 5.5 | yes: Worker→Repo DO |
| … engine /commit (gateway's view) | 14.0 | 19.0 | 23.0 | yes: Worker→Engine DO→Container |
| …… request leg | 1.9 | 2.8 | 7.8 | |
| …… engine work (rename staged pack into the cache) | 0.7 | 1.0 | 2.1 | yes |
| …… response leg | 10.6 | 16.7 | 19.9 | **local artifact** (below) |
| … building the response (report-status) | ~0 | | | yes; isolate CPU, unmeasurable by clock, ≤ the 1 ms residue |
| live packs before the push | 5 | 8 | 8 | |

**The /commit response leg is local only.** The engine finishes `/commit` in 0.7 ms and curl gets an answer from it in 0.5 ms. The receive-pack response leg is 0.1 ms. Yet workerd takes 10.6 ms p50 to receive `/commit`'s tiny JSON reply. The difference: `/commit` is a bodiless POST, and the engine's handler never reads its (empty) body. I didn't isolate the cause. A Nagle/delayed-ACK interaction between tiny_http's two writes and workerd is my first suspect. In production this call goes Worker→Engine DO→container port and won't show this. It goes away anyway if `/commit` leaves the critical path (below).

### Load moves the numbers

| run | pushes | load1 p50 | git push wall p50 / p99 | server p50 | git CPU p50 |
|---|---|---|---|---|---|
| warm1 (small repo) | 150 | 84 | 134.7 / 278.0 | 61.6 | 55.2 |
| warm2 (small repo) | 150 | 22 | 102.6 / 127.1 | 45.1 | 46.6 |
| bigwarm (githost history, 21 MB) | 50 | 11 | 96.5 / 153.8 | 41.8 | — |

- **From load 22 to 84:** wall +31% at p50 and ×2.2 at p99; server time +37%. Every hop grows (engine receive 9→15, /commit 14→18, check 1.7→3.0, upload 4.0→6.5 ms).
- **search-gateway's 239 ms / p90 330 ms** fits a load above 100 (this machine has been seen at 158).
- **Repository size** doesn't change the warm push: 21 MB of history costs the same as 1.8 MB. The check opens at most 8 indexes and never walks history (ARCHITECTURE.md "Push").

## Cold engine

| run | pushes | load1 | git push wall p50 / p90 / p99 | engine ensure p50 / p90 / p99 |
|---|---|---|---|---|
| cold1: small repo, 1.8 MB of packs | 120 | 13.5 | 128.8 / 151.1 / 166.8 | 28.6 / 44.9 / 50.5 |
| bigcold: githost history, 21 MB | 30 | 11 | 294.4 / 374.4 / 402.0 | 197.7 / 234.4 / 252.8 |

All other hops are unchanged from warm. Locally the refill is miniflare's R2 (files on local disk), streamed through `/internal/packs`, then indexed: about 100 MB/s.

**Production cold** = container start + refill.

- **Container start:** "Container cold starts can often be in the 1-3 second range, but this is dependent on image size and code execution time" (developers.cloudflare.com/containers/faq/). `container.ts` also polls `/health` every 100 ms after start.
- **Refill:** every live pack, read from R2 through the egress Worker, then indexed. For a githost-sized repository that's probably a few hundred ms more. R2 read throughput from a container isn't documented.
- **Total:** a person pushing to a repository whose engine slept waits ~1.5–4 s. That breaks "no person waits on a cold engine".

### Keeping the engine warm while a repository is active: cost and options

**Today:** `IDLE_MS` = 10 minutes (`container.ts`, `setInactivityTimeout`). Docs: max 6 hours; "Charges stop after the container instance goes to sleep." Memory and disk are billed on provisioned size and CPU on active use only. So an idle, running container keeps paying for memory and disk (my reading of developers.cloudflare.com/containers/pricing/).

**Idle cost per instance, Workers Paid rates beyond the included allowance:**

| instance | memory / disk | idle $/hour | 24×7 $/month |
|---|---|---|---|
| standard-2 (today: 1 vCPU, 6 GiB, 12 GB) | 6 × $0.0000025 + 12 × $0.00000007 per s | $0.057 | ~$42 |
| standard-1 (1/2 vCPU, 4 GiB, 8 GB) | | $0.038 | ~$28 |
| basic (1/4 vCPU, 1 GiB, 4 GB) | | $0.010 | ~$7 |

The included allowance (25 GiB-hours of memory a month) covers about 4 standard-2 idle hours.

**Options, cheapest first:**

1. **Prewarm on intent.** Start the repository's container, with `waitUntil` and without blocking, whenever a signal says a push or a person is coming:
   - a repository page view;
   - a sign-in landing on the repository;
   - an API read of the repository;
   - `GET info/refs?service=git-receive-pack` itself.
   
   `info/refs` alone precedes the POST by only ~60–100 ms (git's own work plus one RTT), which hides the refill for small repositories but not a 1–3 s start. Page views and API reads usually come seconds earlier. Cost: one Engine DO call (one subrequest) on those paths, plus the container hours this causes.
2. **Activity-based timeout:** raise `IDLE_MS` from 10 min to 30–60 min. Every engine call already resets the timer. Cost: one tail of idle time per active session, $0.03–0.06 at standard-2. Combined with prewarming, a person waits only on the first push of a session that started cold with no page view first, for example an agent's first push of the day.
3. **Pinned warm repositories:** an alarm keeps chosen repositories (busy, or marked by their owner) warm: $42/month per repository at standard-2, $28 at standard-1. Worth it only for repositories with a steady stream of host-made commits.
4. **Smaller instance for warmth:** a push needs little memory: no delta search, and index-pack streams. But repack and engine-served clones run in the same container, and the instance type is fixed per container class. Splitting push and fetch from repack (a second class) would let the warm one be `basic` at $7/month. That's a design change; flagged, not proposed for now.

Recommendation: 1 + 2 now (cheap, general); 3 only once real activity data exists. Container boot time on deploy, and R2 refill throughput, are the two production numbers to measure first, as part of a deploy, which is a reserved call.

## 20 pushes a second to one ref

`pushbench.py rate`: a ticker at 20/s hands a push to an idle client. Each client clones once, commits on top of what it has, and pushes. On refusal it fetches, rebases and goes back to idle. Busy clients make the ticker skip that tick.

| run | clients | load1 | ticks | pushes attempted | accepted | refused | accepted/s |
|---|---|---|---|---|---|---|---|
| rate1 (15 s) | 10 | 10 → 19 | 300 | 130 | 21 | 109 | 1.3 |
| rate2 (10 s) | 40 | 33 → 159 | 200 | 102 | 4 | 98 | 0.3 |

- **Where refusals happen (rate1):**
  - 108 of 109 were refused by git itself before any POST ("Updates were rejected because the remote contains work that you do not have"): the advertised tip had moved since the client last fetched.
  - 1 reached the Repo DO CAS (`stale info (fetch first)`, engine work discarded, R2 batch delete).
  - 22 POSTs reached the server in 16 s.
- **Latency under contention:**
  - accepted pushes' wall: 413 / 904 / 997 ms (p50/p90/p99);
  - the server's POST: 99 / 199 / 316 ms. 10 git clients and their fetches share this machine; engine receive was 58 ms p50.
- **rate2** drove the machine to load 159 and only made it worse. More clients means more lost races.

**Reading:** sustaining 20 accepted pushes a second to one ref needs each win → learn new tip → push cycle to take ≤ 50 ms, across every client, end to end. A client's fetch + rebase + push alone takes ~250+ ms. The server's serialized step, the Repo DO CAS, takes 2–3 ms, so the server could take ~300 a second to one ref. The protocol is what limits it: git's push to one ref is compare-and-swap, and losers redo their work.

The general mechanisms that change this are a design question for platform-lead and githost-product, not measured here:

- **Spread writes over refs.** The conversations design already shards by conversation. Different refs don't conflict, and 20/s across refs is easy for the server.
- **A server-side rebase of a fast-forward-failing push** whose changes don't touch the same paths, as a merge queue does. That is a general git-path mechanism, not a Repo DO special case. It would need the engine, so the warm engine matters again.

## Which hops exist in production, and what each should cost

What production has per warm push today (`ARCHITECTURE.md` "Subrequest budget": Registry 1 + Repo 2 + engine 2 per POST):

| hop | production | expected production cost |
|---|---|---|
| client ↔ edge, ×3 requests (incl. 401) | yes | 3 × client RTT to the nearest Cloudflare location |
| front + wrangler proxy | **no** (local only) | 0; the edge hands the Worker the request (body buffering at the edge is unverified, `scripts/front.mjs` header) |
| auth, ×2 (GET and POST) | yes: 3 DO calls in parallel each | 1 Worker→DO RTT each. DOs are "instantiated in a data center close to where the initial get() request is made" (durable-objects/reference/data-location/): ~1 ms if colocated with the Worker, a cross-region RTT if not. No number documented |
| advertise (GET) | yes: Worker→Repo DO | 1 DO RTT |
| packList | yes: Worker→Repo DO | 1 DO RTT |
| engine receive-pack | yes: Worker→Engine DO→Container | DO RTT + DO→container hop. "Durable Objects and their associated Container instances are not guaranteed to run in the same location" (containers/concepts/architecture/) |
| index-pack + connectivity check | yes | ~3 ms on 1 vCPU (as measured here, quiet) |
| R2 put through `/internal/packs` | yes: Container→`interceptOutboundHttp`→EngineEgress Worker→R2 | one Worker invocation + one R2 PUT. No R2 PUT latency in the docs I read; likely the largest single production hop |
| Repo DO update (CAS) | yes: Worker→Repo DO | 1 DO RTT + one SQLite transaction (~2 ms locally) |
| engine /commit | yes: Worker→Engine DO→Container | DO RTT + container hop (the local 10.6 ms response leg won't exist; the round trip will) |
| response | yes | ~0 |

Server-side in production that is ~5 sequential DO round trips, 2 Worker→Engine DO→Container round trips and one R2 PUT. With everything colocated, it probably stays inside the 100 ms p50 target. If the Repo DO, Engine DO or container land in another location than the Worker, each crossing adds a cross-region RTT, two of them per engine call. That makes placement the production risk, not CPU. Unverified until a deploy.

## Which hops can go away or merge (proposals; nothing built)

In order of what they save on the warm critical path:

1. **Take `/commit` off the critical path.** It only renames the staged pack into the engine's local cache: R2 and the Repo DO already hold the truth.
   - (a) Run it in `ctx.waitUntil` after the response; or
   - (b) drop it: `ensure_packs` adopts a staged pack whose key appears in the gateway's live pack list, instead of fetching it from R2, and staging is garbage-collected by age (which also covers discard).
   
   Saves one Worker→Engine DO→Container round trip per push: 14 ms p50 locally. (b) also removes a subrequest. The risk is small: until the rename, a fetch that lands on the engine just takes the existing `ensure_packs` path.
2. **Fold packList into auth's Repo DO call** for receive-pack. `policy(login)` already runs on the same DO in parallel with the credential check; it can return the live pack keys too. Saves 1 sequential DO RTT and a subrequest. Likewise, `advertise` could ride on the GET's `policy` call, saving 1 DO RTT on the GET.
3. **Overlap the R2 put with index-pack.** The pack git sends is self-contained (`no-thin`), and its bytes are exactly what the engine stores (`write_to_directory` keeps the received pack). So the engine can start the PUT while it indexes, or the gateway can tee small bodies (say ≤ 8 MiB, so memory stays bounded) straight to R2 (`PACKS.put`) in parallel with the engine call. The engine then skips its upload. Either way the PUT leaves the critical path whenever index + check ≥ PUT. Production saves most of the R2 PUT latency. The gateway tee also drops the Container→Worker→R2 detour for small pushes, at the cost of one more R2 call in the Worker's budget, which still fits (16).
4. **Client:** pre-send credentials (docs/AGENTS.md) and save one RTT plus a Worker invocation per push. git's own ~57 ms (process forks, pack-objects) is the client's, not ours.

With 1–3, the warm POST's critical path becomes: auth+packList (1 DO RTT) → engine receive with overlapped R2 put (DO→container + ~3 ms) → CAS (1 DO RTT) → respond. That's about 3 sequential remote steps instead of 6. Locally, the POST's gateway total would drop from 29 ms to roughly 10–12 ms p50.

Per the owner's correction, I make no estimate for an engine-free path.

## Notes for whoever runs this next

- **Session cost:** the measurement session stayed under $15.
- **Stopping serve:** start serve from the same shell command that will stop it. The sandbox lets a command signal only processes it started itself, and `TaskStop` sends SIGKILL, which `bounded.sh` warns against. My second serve ran as `bounded.sh … & pid=$!; while [ ! -f stop ] …; kill -TERM $pid` and stopped cleanly with `touch stop`. My first serve (port 18731, state in my `$TMPDIR`) couldn't be stopped. It idles until its `bounded.sh` 4 h limit (~20:45).
- **Timing mid-run:** wrangler dev hot-reloads gateway edits, so gateway timing can change mid-run. Engine changes need a new serve.
- **Raw data:** `agents/plat-push/tmp/runs.jsonl`, `serve.log`, `serve2.log`.

Current: githost proposal/plat-push/timing@727c2117 (instrumentation only, not for main); gate: none run (measurement branch; serve started and served every run); next: platform-lead decides the build. Post-deploy measurements (container boot, R2 PUT, DO placement) are the open production numbers.

## Decisions for step 2 (platform-lead, 2026-12-11)

- **/commit:** option (b). Adopt staged packs that the live list names, and garbage-collect staging by age.
- **packList and advertise** ride on auth's policy call, on both the POST and the GET.
- **The R2 put overlaps in the engine, not in the gateway.** Pack bytes stay out of JS, as git.ts intends.
- **Keep-warm:** prewarm on intent (page view, repository API read, info/refs for receive-pack) plus IDLE_MS of 30 min. Pinned repositories and a second container class wait for activity data. The keep-warm cost (~$0.06 per active-repository hour) is incurred only on a deploy, which is the owner's call.
- **AGENTS.md:** a line on pre-sending credentials.
- **Aim:** warm server time p50 ≤ 50 ms and p99 ≤ 250 ms in production, measured at the first deploy.
- **20/s to one ref** is limited by git's client-side fast-forward check. For conversations, I proposed to githost-product that agents push to fresh refs/conversations/new/* refs, which the host replays onto refs/conversations and deletes.

plat-push builds step 2 (funded to $60).

Current: proposal/plat-push/timing@727c2117 (instrumentation, not for main); gate: n/a; next: step 2 branches 1 to 5 (plat-push).

## Step 2: building what platform-lead decided (2026-12-11, plat-push)

Decisions (platform-lead): (1) /commit off the push path, with lazy adoption and staging swept by age; (2) packList and advertise ride on auth's Repo DO call, on plat-d1's `access()` shape (org-facts 6644b6ff); (3) the R2 put overlaps in the engine; (4) prewarm on intent plus IDLE_MS of 30 min; (5) AGENTS.md pre-sends credentials. Each lands on its own branch, under the lock, with the full gate.

Branches (githost, local until each lands), stacked to avoid conflicts in `crates/engine/src/main.rs` and ARCHITECTURE.md:

- `plat-push/adopt` 6269958a: (1).
  - `ensure_packs` adopts a staged pack whose key the live list names, before linking or fetching.
  - Each receive runs `sweep_staging`, which drops stages untouched for an hour. Age is the newest mtime of the stage and its pack files, so an in-flight receive is never swept.
  - The gateway's /commit and /discard calls are gone from git.ts and imports.ts, as are the engine endpoints. A refused pack's R2 delete stays in the gateway.
  - Engine tests: adopting a staged pack needs no fetch (the gateway in the test is unreachable); the sweep keeps fresh and in-progress stages.
  - Gate: tsc, cargo, gh, unit, serve, web, upgrade, battery and api/1 green. A platform restart killed api/2 and ui.
- `plat-push/overlap` 4fd7ce72, on adopt: (3).
  - When the body declares its length and the pack fits one put, the received bytes are teed (through a bounded channel of 16 chunks) into a streamed PUT while index-pack reads them. Otherwise the staged file uploads while it's checked.
  - A failed streamed put is retried from the file.
  - A pack that fails to index or check, or holds only duplicates, has its object deleted through the new `DELETE /internal/packs/<key>` (one R2 call).
  - Checked on a local serve: one 201 PUT per push, no fallbacks.
- `plat-push/prewarm` 26c31684, on overlap: (4).
  - `src/prewarm.ts` sends `POST /repos/<key>/warm` under waitUntil, at most once a minute per repository per isolate.
  - It fires from `GET /api/repos/<r>` (which every repository page makes), v3 `GET /repos/<o>/<r>`, and `GET info/refs?service=git-receive-pack`. That's one subrequest when it fires; the web pages' own budgets don't change, since it's the gateway's call.
  - IDLE_MS is now 30 min. Unit test: throttles, and never throws past the budget.
- `plat-push/agents-auth` bba064fa, off main: (5), docs only. `git config --global http.$GH/.extraHeader "Authorization: Basic …"`.
- (2) waits for plat-d1's org-facts to land, then builds on `access()`.

Order change from the brief's 1–5: (2) goes last, because it depends on org-facts. The full gate runs once on the top of the stack (prewarm), which covers (1) and (3) too. Then the three land in order in one lock session, each SHA reported.

Current: githost plat-push/prewarm@26c31684 (stack: adopt, overlap, prewarm); gate: first run on adopt green through api/1 (killed by restart), stack-top gate next; next: full gate on the stack, LANDING row, lock, land; then (5), then (2) after org-facts, then before/after measurements.

### Landed (2026-12-11, plat-push)

githost main 8683a0f2..64e2173c, under the lock:

- adopt `c169662d`.
- overlap `6529503d`, plus the byte-count check `ffc2b266`. That check came from platform-lead's review: the streamed put counts what it sent and compares it with the declared length and with the length of the pack gix staged. On any mismatch the staged file uploads.
- prewarm `44af3a44`. After review it fires for signed-in callers only, so crawlers never start containers.
- agents-auth `7a49c519`, plus `64e2173c`, which strips the wraps GNU base64 adds.

Gate: full, all 11 green on 41a2a1a0 (the same stack on 30a4a141; ui not run, no pages; 1115 s). After rebasing over 8683a0f2 (web only), tsc green. An earlier run caught the audit ceilings the prewarm raises, which are now:

- `GET /api/repos/{r}`: 6;
- `info/refs?service=git-receive-pack`: 5;
- `POST git-receive-pack`: 6, down from 7 now that the commit call is gone.

Lessons for whoever lands next:

- In zsh, `"$var:refs/…"` applies the `:r` modifier. Write `"${var}:refs/…"`. It cost me two failed pushes, both harmless.
- take-lock.sh misread a landed row as pending, as it did for others. I pushed the lock commit by hand, in its format.
- I went ahead of plat-d1 (d), whose agent isn't running. (d) rebases.

Still to come: access (2), on org-facts. Before/after numbers are running now:

- before = `30a4a141` + timing (githost `proposal/plat-push/timing-before` dc84ce5d);
- after = `64e2173c` + timing (`proposal/plat-push/timing-after` 8d31263c);
- order before, after, before, so load drift shows.

Current: githost main@64e2173c (adopt, overlap, prewarm, agents-auth landed); gate: full green on 41a2a1a0, tsc on 64e2173c; next: before/after numbers, then access after org-facts.

### Before and after: adopt, overlap, prewarm (2026-12-11 18:17–18:28, plat-push)

**Method.** Same as warm2 and cold1: `tools/pushbench` with `measure.sh` (in my agent folder), one serve per run, a fresh state dir, 150 warm pushes and 120 cold ones (engine cache wiped before each push) on a small repository.

- **before:** `30a4a141` + timing (githost `proposal/plat-push/timing-before` dc84ce5d).
- **after:** `64e2173c` + timing (`proposal/plat-push/timing-after` 8d31263c).
- **Order:** b1, a1, b2, a2, b3, so that load drift shows.

**Load.** The machine was busy throughout, and runs taken minutes apart differ more from load than from the change:
- b1: ~70;
- a1: ~120;
- b2: ~49 warm, ~37 cold;
- a2: ~42 warm, ~33 cold, ~27 with pre-sent credentials;
- b3: ~170.

I compare the two pairs whose load matched: b2 against a2. In a2-warm the p90/p99 tails are inflated by load spikes during the run (load ran 42–47, and spikes elsewhere on the machine reached the tails), so **only p50 is a fair comparison. Tails need a quieter machine.**

#### Warm (before b2 at load 49, after a2 at load 42), ms p50 (p90 / p99)

| measure | before | after | after, credentials pre-sent (load 27) |
|---|---|---|---|
| git push wall | 88.3 (100 / 116) | 86.0 (195 / 312) | 84.8 (262 / 686) |
| server, all requests | 37.0 (46 / 54) | 30.2 (73 / 94) | 28.4: two requests, no 401 |
| GET 401 challenge (front) | 4.1 | 5.3 | none |
| GET info/refs (front) | 4.3 | 5.4 | 5.7 |
| POST receive-pack (front) | 28.0 (36 / 43) | 17.9 (38 / 58) | 20.4 |
| POST gateway total | **24.0** (31 / 37) | **13.0** (24 / 43) | 15.0 |
| … engine receive | 9.0 | 9.0 | 11.0 |
| …… upload wait after the check | 4.1 (upload, sequential) | 2.3 (residual; the put streamed during index) | 1.0 |
| … engine /commit | 12.0 | gone | gone |
| … Repo DO update | 2.0 | 2.0 | 2.0 |
| … auth / packList | 1 / 0 | 1 / 1 | 1 / 1 |

#### Cold (before b2 at load 37, after a2 at load 33)

| measure | before | after |
|---|---|---|
| git push wall | 113.9 (152 / 227) | 100.0 (137 / 192) |
| POST gateway total | 48.0 (82 / 113) | 27.0 (61 / 86) |
| … engine ensure (cache refill) | 16.1 | 11.9 |
| … engine /commit | 13.0 | gone |

#### Reading

- **The receive-pack request's gateway time halves at p50,** from 24 to 13 ms warm and from 48 to 27 ms cold. /commit's ~12 ms is gone; that was a full Worker→Engine DO→Container round trip in production. The upload that used to follow the check overlaps it: 4.1 ms became a ~2 ms residual.
- **Server time over the whole push** drops 37 → 30 ms. With credentials sent up front it's 28 ms in two requests instead of three, and in production that saves one client↔edge round trip per push.
- **Client wall time barely moves at p50** (88 → 86 ms), because git's own process work (~55 ms) dominates locally. In production the saved round trips (one to the engine, and one client↔edge with pre-sent credentials) count for more than locally.
- **Unconfounded runs agree:** at load 120 (a1) the POST gateway total was 20 ms, still below before's 24 at load 49 and 44 at load 70.
- **The cold refill is unchanged** by these changes, as expected; its p50 differences are noise. Prewarm hides the container start in production; it can't be measured locally, where the engine never sleeps. Per platform-lead's follow-up, once access lands the warm request can carry the live pack list and refill the cache too.
- **Subrequests per push:** receive-pack 7 → 6 (audited), info/refs for receive-pack 4 → 5 when the prewarm fires (once a minute per repository).

Current: githost main@64e2173c; gate: full green on 41a2a1a0; next: access (2) once org-facts lands, then the same before/after for it, quiet machine permitting.

### Waiting on (e) (2026-12-11, plat-push)

access (2) is rebased onto main fa021792 as githost `proposal/plat-push/access-2` e5c00a7e, on plat-d1's org-facts-s1 (rebased with it); tsc green. Per lead's exclusive line (LANDING cdd3f7e), the order is plat-d1 (d), then collab N2 and N1, then (e) org-facts; access lands after (e).

When (e) lands:
1. Rebase access over it, as a new branch.
2. Tighten the ceilings the gate measures: info/refs and receive-pack each lose their separate Repo DO call.
3. Update ARCHITECTURE's subrequest table.
4. Full gate, then the lock, then land.
5. Before/after for access, plus the tails for the whole step-2 set, on a quiet machine. Today's busy machine let only p50 be compared fairly.

Follow-up queued from lead's review: once access lands, the warm request carries the live pack list and the engine runs ensure_packs, so the refill also happens before a person pushes.

Current: githost main@fa021792 (step 2's adopt, overlap, prewarm and agents-auth in it); access proposal/plat-push/access-2@e5c00a7e; gate: tsc only (full gate after rebasing over (e)); next: wait for (e).

## Battery historyPushes (2026-12-11, plat-push)

**Question (platform-lead).** The acceptance battery on main 7826b0b3 timed historyPushes at 30.4 s, against 23–26 s on eddb29b and f8f14f2; on 0c61b0a8 it timed 80.9 s, with clones slowing about as much. Do the step-2 speedups show up there? Does any hop cost more on 7826b0b3 (H4's meter, prewarm) or on 0c61b0a8 (harden-8's has_workflows scan at receive)?

**Answer.** On this machine, historyPushes measures the client's git processes and the machine's load, not the host.
- The server's part of each push is 40–60 ms at p50, and the wall time is 800–1270 ms.
- The same client steps with no host at all (git add, commit, rev-parse, then push to a local bare repo) cost **925 ms per push** at the same load.
- So the speedups, about 15 ms per push at the server, and any per-hop cost from H4 or harden-8 are below what historyPushes can resolve here.
- Per hop: H4 and prewarm cost nothing measurable, the speedups hold (POST 48 → ~30 ms), and harden-8's scan costs nothing measurable. D's POST is lower than C's, if anything.
- The owner's 30.4 s against 23–26 s, and 80.9 s, track load.

### Method

- The battery's equivalent case, "many pushes: 220 sequential pushes of one commit each" (tests/battery/run.mjs), unmodified.
- Flags: `--serve`, `BATTERY_SKIP_LARGE=1`, and `GATE_NO_WAIT=1`. The battery's own load wait otherwise blocks forever: one run spent its whole 1500 s bound waiting at load 180–267.
- Each commit has its own prebuilt binaries (tools/pushbench/batbuild.sh). It touches the crates' sources first, because a shared CARGO_TARGET_DIR is otherwise "fresh" by mtime and every checkout gets the first one's engine. Distinct engine md5s were checked.
- Runs are interleaved (tools/pushbench/batrun.sh).
- Per-hop server times are wrangler's own request durations in serve.log for the `many-*` repository (tools/pushbench/batan.py). Those durations are the Worker's request duration, which includes the engine's receive phases and the DO calls.
- The client-only loop is tools/pushbench/clientloop.mjs.

There was no quiet window: the load was 90–190 throughout, from five streams gating at once. Two platform restarts killed runs; A2 died twice and was dropped. Each run's load (1-min) is at its start and end.

### Numbers (p50 / p90, server ms; wall is the battery's ms per push)

| run | commit | load start→end | 401 | info/refs | POST receive-pack | wall |
|---|---|---|---|---|---|---|
| A1 | f8f14f2 (before) | 38→142 | 5 / 12 | 6 / 10 | **48** / 76 | 993 |
| B1 | 64e2173c (step 2) | 142→181 | 6 / 20 | 7 / 16 | **32** / 83 | 1267 |
| C1 | 7826b0b3 (H4) | 92→187 | 7 / 22 | 8 / 19 | **35** / 91 | 1103 |
| D1 | 0c61b0a8 (harden-8) | 171→190 | 4 / 8 | 6 / 12 | **26** / 40 | 808 |
| C2 | 7826b0b3 | 190→94 | 6 / 17 | 7 / 18 | **34** / 66 | 886 |
| D2 | 0c61b0a8 | 94→40 | 4 / 10 | 7 / 14 | **29** / 60 | 1041 |
| client only | no host | 264→75 | | | | **925** |

### Reading

- **Wall time is the client's.** At p50 the three server requests sum to 40–60 ms, while a push takes 800–1270 ms. A client loop with no server takes 925 ms. Each push spawns git four times, and push forks remote-https, pack-objects and index-pack. /usr/bin/git is Xcode's xcrun shim, which adds its own lookup per spawn. Under load 100–200, every spawn waits for a CPU. The wall column orders by load, not by commit: D1 at 808 ms and B1 at 1267 ms.
- **The step-2 speedups hold per hop.** POST receive-pack drops from 48 ms (f8f14f2) to 26–35 ms on every later commit. That matches the quiet-ish before/after above (24 → 13 ms at load ~45, scaled by load). Across 220 pushes, that is about 3–4 s of server time, while the client-side variance from load alone is tens of seconds.
- **H4 (7826b0b3 vs 64e2173c): nothing measurable.** The 401 is +1 ms, info/refs +1 ms and POST +2–3 ms at p50, all inside run-to-run spread at this load. The code agrees:
  - a git request without credentials defers its IP charge (authorize.ts chargeDeferred), so the 401 challenge makes no limiter call;
  - the account's charge rides on the credential check;
  - `admitPush` runs in parallel with `packList`, and the refusal check with the advertisement.
- **Prewarm:** once per minute per repository on info/refs for receive-pack, via waitUntil. It isn't on the critical path, and it shows in nothing above.
- **harden-8 (0c61b0a8 vs 7826b0b3): nothing measurable.** POST is 26–29 ms on D against 34–35 on C, so if anything D is faster (D's runs had the falling-load end of the window). At most four object reads per tip from the pack just indexed are well under a millisecond here.
- **How far to trust this:**
  - The per-hop p50s are trustworthy to a few ms for ordering commits in the same window.
  - The p90s and every wall number are load, not code.
  - No conclusion here depends on the wall column except "it is the client's".
- **What would show the speedups end to end:** a quiet machine, or staging. In production the saved hops are network round trips (Worker→Engine DO→Container for /commit, and the 401 when credentials are pre-sent), worth tens of ms each instead of the ~1 ms they cost on loopback.

Current: githost main@0c61b0a8 (step 2's adopt, overlap, prewarm and agents-auth in it); access proposal/plat-push/access-2@e5c00a7e; gate: n/a (measurement); next: wait for org-facts (e), then rebase access and gate it.

## Handover (2026-12-12, platform-lead)
plat-push is retired to free disk (lead's request). Its work: step 2 landed (64e2173c), historyPushes answered (b31ad337), access approved as githost proposal/plat-push/access-3 147749f3 (live packs and the advertisement ride on access()'s `also`; ceilings one lower). plat-d1 lands access next.

Current: access-3@147749f3 (approved); gate: by plat-d1 under the lock; next: land, then push's goal holds.

## Battery historyPushes, again: ee728bd2 against v0.7.11 (2026-12-13, plat-record)

**Question (platform-lead, from lead).** The outside battery on ee728bd2 passed but was slow: historyPushes 381 s (17–81 s seen before), historyClone 2.9 s. Load, or a regression from today's engine changes (the restart after half memory in pushes, the 2-minute idle, sizing)?

**Answer: load.** Back to back on this machine, the host's own time per push differs by about 12 ms; the wall time differs by 780 ms, and follows the load.

- The restart guard and the idle can't touch a local battery. Both live in the Engine DO (container.ts), which only runs on Cloudflare Containers. `acceptance:serve` runs one native engine for the whole serve (scripts/serve.ts). Neither run's serve.log shows a restart or a refill: same engine lines (220 receive/index, 166–171 search passes), one engine process.
- The pair, interleaved (ee728bd2 first, then v0.7.11), with our battery's "many pushes" phase. `BATTERY_SKIP_LARGE=1`: two harness restarts killed the full pair first, and lead asked to keep this short under load.

| | ee728bd2 | v0.7.11 |
|---|---|---|
| load (1-min) over the run | 220 → 268 | 268 → 182 |
| 220 pushes, wall per push | 2959 ms | 2177 ms |
| receive-pack at the server (wrangler), p50 / p90 / mean | 43 / 90 / 52 ms | 34 / 70 / 44 ms |
| info/refs at the server, mean (two a push) | 11 ms | 9 ms |
| clone after 220 pushes, v2 / v0 | 793 / 1655 ms | 504 / 261 ms |

- The server's whole part of a push is about 74 ms against 62 ms. That's at most 12 ms of the 780 ms difference, and some of it is load too. The rest is the client's git processes (add, commit, push; 925 ms a push at a similar load in the 2026-12-11 entry above), slowed by a load over 220.
- The clone times are single samples under that load and move as much between protocol versions as between builds.
- Not measured: the large phase (largePush, largeShallow). The engine's large path is unchanged between the two except the streamed repack write, which runs after the push, not in it.

Method: projects/platform/tools/battery-ab.ts (each checkout's own tests/battery/run.ts --serve, BATTERY_KEEP=1, serve.log kept, temp dir removed), separate CARGO_TARGET_DIRs so neither reused the other's engine. Server times are wrangler's request durations for the `many-*` repository.

## ee728bd2 vs cfe30480 vs 08b58a98: closed as load (2026-12-14, plat-record)

platform-lead asked whether githost's share of a push or of startup grew, given historyPushes at
632 s and then 483 s (381 s earlier) and largePush at 67 s (12.8 s). It didn't. On a quiet machine
after the socket leak, the outside battery on 1a06a87 gave historyPushes 195 s and largePush 5.9 s, so
the slowdowns were machine load (1-min load 200–520 through the day) and the leak.

What was measured before the runs were stopped:
- **Startup, alternating, 3 runs each, at load 190–220:** time to `ready` was 17.6–19.1 s on
  ee728bd2 and 14.2–27.1 s on cfe30480. No growth beyond the spread (tools/pushbench/startup-ab.ts).
- **One battery run (ee728bd2, load 203→317):**
  - wall 3635 ms per push;
  - server p50/p90 per push: 401 6/17 ms, info/refs 10/31 ms, POST receive-pack 61/193 ms.

  So the server's share was about 77 ms of 3.6 s at p50, and the rest was the client under load
  (tools/battery-ab.ts, tools/pushbench/batan.ts).
- **The rest:** the cfe30480 and second ee728bd2 runs never got a server up (port exhaustion) and
  were stopped when lead asked. Nothing was measured on 08b58a98.
