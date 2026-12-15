# The battery on serve:system

Owner: sys-battery. The acceptance battery (githost `tests/battery`, the large repository included)
and `tests/system/*.test.ts`, run against `pnpm serve:system` at a project/platform tip. The switch
from the gateway waits on this page going green at a tip SHA.

## How a run is made

From githost's root, on the tip (or the tip plus named proposals, said so below):

```sh
PORT=<free port> ACCEPTANCE_TOKEN=<any> pnpm serve:system   # wait for "ready"
PORT=… ACCEPTANCE_TOKEN=… node tests/battery/run.ts          # BATTERY_SKIP_LARGE=1 skips large
pnpm test:system                                              # starts its own serve
```

The serve runs inside the same command as the battery and is stopped with TERM at the end. The
large phase takes the program-wide lock `refs/locks/battery-large` on the githost remote.

## Scoreboard

### Current

| Run | Tree | Battery | Large | tests/system |
| --- | ---- | ------- | ----- | ------------ |
| next | tip a01d4fd96, which carries every fix below | pending | cache generating | not yet |
| r4 | tip a05884e42 + proposal/plat-d1/battery-git-1 (1835a0723) | 41 pass, 0 fail before a restart cut it off | not reached | not yet |

### Open failures

None known. The large phase and tests/system have not run on the system yet.

### Fixed

- **429 `remote: rate limit exceeded`** on the first credentialed clone in the "duplicates" and
  "many pushes" phases (apps/git). Probes and unverified credentials shared the per-IP anonymous
  bucket. Fixed on the tip: plat-md's fix and plat-d1's 401 challenge, via no-router-5 (3dac8f240).
  plat-d1's check: 80/80 sequential pushes over 114 s, with 80 log entries.

- **"no RepoService in ctx.exports"**: every POST /acceptance/repos answered 503 (RepoService's
  selfOf). Fixed by plat-git, merged into project/platform as "Merge plat-git/reads-events-1".
- **The writer was refused**: plat-retire, merged at df6d328b6.

## Platform restarts cut long runs

r3, r4 and r5, and a generation-only run, were each killed by a platform restart, most of them
while the large repository's one-time generation was running. A restart also wipes `$TMPDIR`, and
the default `BATTERY_CACHE` with it. So generate into the program's shared `cache/battery-cache`
(set `BATTERY_CACHE`), where a finished generation survives and every agent can reuse it. The
generator is `largeRepo()` in tests/battery/run.ts. To run it alone, call it in place of `main()`,
from a file next to run.ts, since run.ts imports `../port.ts`.

## Blocker: platform restarts

Every run long enough to reach the large phase has been killed by a platform restart: r3, r4 and
r5, and then the large repository's one-time generation run on its own. A restart also wipes
`$TMPDIR`, which takes the default `BATTERY_CACHE` with it. So the large repository has never been
generated here, and nothing has been timed. Set `BATTERY_CACHE` to the program's shared
`cache/battery-cache`, so the first generation that completes survives for everyone.

## Runs (newest first)

- **r5**: a05884e42 + battery-git-1 with the shared cache. Killed by a restart before serve was
  ready. A generation-only run after it was killed too.

- **r5**: a05884e42 + battery-git-1, with the shared cache. A restart killed it before serve was
  ready.
- **r4**: a05884e42 + battery-git-1: 41 pass, 0 fail, then a restart killed it mid-run.

- **r3**: df6d328b6 + plat-git's reads-events-1. Small phases as in r2. The large phase was cut off
  by a platform restart while it generated the cached repository; no timings.
- **r2**: df6d328b6 + plat-git's reads-events-1, without large: 36 pass, 10 fail. Every failure
  was the git Worker's 429, or a step after it. In `identify()` (apps/git/src/serve.ts) a
  credential whose seal isn't cached was charged to AnonLimiter by IP (60/min). So was every git
  command's anonymous probe, and locally every client is "unknown". By the "duplicates" phase the
  probes have drained the bucket, so the credentialed request gets a 429. The serve log shows
  nothing; a shed isn't logged. Sent to plat-d1.
- **r1**: tip df6d328b6, without large: 3 pass, 21 fail. POST /acceptance/repos answered 503 "no
  RepoService in ctx.exports", and everything after it failed.

## Noise in the failure text, not a failure

`git: error: couldn't create cache file '/var/folders/…/xcrun_db-…'` shows up in every git
failure: it's macOS's git shim, which can't write outside the sandbox. It's harmless. A
`spawn git ENOENT` that follows a failed clone means the clone's directory was never made, so
it's a cascade, not a cause.

## Large repository: system vs gateway

Not measured yet. The gateway's earlier numbers in the record run from 4.5 s to 200 s for the
large push, depending on machine load. So each system timing gets a gateway run on the same tip,
back to back, as its baseline.
