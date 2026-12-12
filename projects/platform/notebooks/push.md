# Push: where a small push's time goes

plat-push, 2026-12-11. Brief: platform-lead (where the ~240 ms of a small push goes; a measurement round, no fixes built). The owner's correction (via platform-lead, 2026-12-11): no engine-free or Repo-DO special path. Work goes into making the git path itself fast. For the cold engine: what it costs to keep the engine warm while a repository is active.

## Method

- **Host:** githost main `f8f14f2e`, plus timing instrumentation on `proposal/plat-push/timing` (githost; first commit `a3447672`). The instrumentation doesn't go to main. It adds:
  - **gateway:** each hop timed around its `await` (`apps/gateway/src/timing.ts`). Each git request logs one `timing {json}` line and answers a `Server-Timing` header. `/internal/packs` PUT logs its R2 put.
  - **engine:** `receive-pack` returns `timing` (parse, ensure, index, check, upload, handler, arrival time). `/commit` returns its own time.
  - **front** (`scripts/front.mjs`): every request tagged `x-push-id` logs body-received, upstream-headers and end times. This is the server time as the client's socket sees it, minus loopback.
- **Served** by `pnpm acceptance:serve` under `projects/web/tools/bounded.sh`, with a state dir in `$TMPDIR`.
- **Driver:** `agents/plat-push/tools/pushbench.py` (not committed; it lives in my agent folder). Each push is one commit of 1–3 new files of about 50 bytes each, sent with `git push -q origin HEAD:refs/heads/main` and `-c http.extraHeader=x-push-id: <case>-<i>`. Per push the driver records wall time, git's child CPU (getrusage) and the load average. `analyze.py` joins the records with serve's log by push id.
- **Machine:** shared Mac, load average logged with every push. Workers' clocks advance only across I/O, so a gateway hop that is pure isolate CPU reads 0. That cost shows up as front total minus gateway total.

## A push is three HTTP requests, not two

git sends `GET info/refs` without credentials first, gets the 401 challenge, and only then sends them, even with the credentials in the URL. Each push therefore pays: GET (401), GET info/refs (200), POST git-receive-pack. Locally the 401 round trip costs ~7 ms p50. In production it's a full client↔edge RTT. A credential helper or `http.<url>.extraHeader: Authorization: Basic …` removes it on the client side. It's worth a line in docs/AGENTS.md.

## Warm engine, first run (warm1)

150 sequential pushes, 2026-12-11 16:48–16:49, load1 84 p50 (65–101).

| measure (ms) | p50 | p90 | p99 |
|---|---|---|---|
| **git push, wall (client)** | 134.7 | 168.5 | 278.0 |
| git's own CPU (user+sys, all git processes) | 55.2 | 59.2 | 66.6 |
| server, all 3 requests (front, end to end) | 61.6 | 80.8 | 101.1 |
| wall − server (git processes, scheduling, loopback) | 70.4 | 94.5 | 177.9 |
| GET 401 challenge (front) | 6.7 | 11.4 | 22.3 |
| GET info/refs (front) | 7.6 | 11.5 | 18.8 |
| … gateway total | 2.0 | 2.0 | 3.5 |
| … auth (Account DO verify ∥ Repo DO policy ∥ Account DO ownerView) | 1.0 | 2.0 | 3.0 |
| … advertise (Repo DO) | 1.0 | 1.0 | 1.0 |
| POST receive-pack (front) | 45.5 | 61.5 | 75.5 |
| … gateway total | 39.0 | 52.0 | 66.5 |
| … auth | 1.0 | 2.0 | 3.5 |
| … Repo DO packList | 1.0 | 1.0 | 2.0 |
| … engine receive-pack (gateway's view) | 15.0 | 23.0 | 39.5 |
| …… engine parse / ensure | 0.0 / 0.1 | 0.0 / 0.1 | 0.0 / 0.3 |
| …… engine index-pack (from the request stream; no separate spool) | 1.4 | 2.3 | 8.4 |
| …… engine connectivity check (reads every live .idx) | 3.0 | 5.1 | 12.5 |
| …… engine R2 put through gateway /internal/packs | 6.5 | 10.4 | 17.5 |
| ……… of which the R2 put inside the gateway | 2.0 | 4.0 | 7.5 |
| …… gateway↔engine HTTP (gateway view − engine handler) | 3.2 | 5.8 | 18.6 |
| … Repo DO update (CAS + pack row) | 3.0 | 4.0 | 7.0 |
| … engine /commit | 18.0 | 24.1 | 33.0 |
| … front − gateway (front + wrangler's proxy) | 5.6 | 10.1 | 17.2 |

**First reading.** Server time is ~60 ms of the 135 ms. The rest is git's own processes: `git push` forks `git-remote-http` and `pack-objects`, and git's CPU alone is 55 ms. search-gateway's 239 ms came from a more loaded machine.

The largest server hop is the engine's `/commit`, at 18 ms. Yet the engine does that commit in 0.6 ms (its own timer, probe of 20 pushes), and curl reaches the engine in 0.5 ms. So ~11–17 ms sits between workerd's outbound fetch and the engine. That's under investigation: wall-clock timestamps on both sides are next.

Current: githost proposal/plat-push/timing@a3447672 (instrumentation); gate: serve up locally, warm1 done; next: split the /commit hop with timestamps, then warm ×2 at different loads, cold, and 20/s.
