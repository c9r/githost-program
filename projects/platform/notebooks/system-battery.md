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
| r4 | tip a05884e42 + proposal/plat-d1/battery-git-1 (1835a0723) | running | running | not yet |

### Open failures

| Failure | Owner | State |
| ------- | ----- | ----- |
| `remote: rate limit exceeded` (HTTP 429) on the first credentialed clone in the "duplicates" and "many pushes" phases | plat-d1 (apps/git) | Fix on proposal/plat-d1/battery-git-1, being run (r4) |

### Fixed

- **"no RepoService in ctx.exports"**: every POST /acceptance/repos answered 503 (RepoService's
  selfOf). Fixed by plat-git, merged into project/platform as "Merge plat-git/reads-events-1".
- **The writer was refused**: plat-retire, merged at df6d328b6.

## Runs (newest first)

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
