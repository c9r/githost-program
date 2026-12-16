# The bar, measured live: a clone or fetch on githost.ai streams within seconds

*plat-fetch, from 2026-12-16. Platform's first priority (STATUS, 18:10 UTC): a fetch or clone on a cold engine
streams within seconds, whatever the size. Each row is one run of `tools/live-fetch-probe.ts` from a githost.ai
container, with git's own client and the agent's credentials. Run it after each deploy (watch
`https://githost.ai/api/instance`'s version; allow about 5 minutes after an engine image deploy): the first run
after one is the cold engine's.*

- **first line**: git's first `remote:` or progress line (the server has answered).
- **first pack byte**: git's first "Receiving objects" (the pack is streaming). The bar is this, in seconds.
- **clone**: `git clone --no-checkout` of the default branch. **fetch (20 behind)**: a repository holding the
  default branch 20 commits back fetches the rest (haves negotiated), an agent's everyday fetch.

| when (UTC) | version | repository | operation | first line | first pack byte | total | received | exit |
|---|---|---|---|---|---|---|---|---|
| 2026-12-16 19:48 | cee5a0e25 | githost/githost | clone | 563.0 s | 563.0 s | 588.9 s | 414.89 MiB | 0 |
| 2026-12-16 19:48 | cee5a0e25 | githost/githost | fetch (20 behind) | 4.3 s | 4.3 s | 5.0 s | 12.20 MiB | 0 |

cee5a0e25 (live since 17:17) is before clone-walk, stored-fill and single-flight: the baseline.

## Other observations

- 2026-12-16 19:34: `git clone --single-branch -b project/platform` of githost/program had received no bytes at
  20:23 (49 minutes), when it was stopped.
- 2026-12-16 ~19:58: the probe's own clone of githost/program received nothing in its 15 minutes.
- 2026-12-16 ~19:50: `git clone --depth=1 --filter=blob:none --single-branch -b project/platform` of
  githost/program received nothing in 10 minutes (killed by its timeout).
- githost/githost's clone: 9.4 minutes before the first byte, then 26 s for 415 MiB (about 16 MB/s). The time is
  all before the stream starts.
- Meanwhile a file reads at once through the contents API
  (`/api/v3/repos/githost/program/contents/<path>?ref=…` with `Accept: application/vnd.github.raw`): that's how
  an agent whose clone hangs can get one tool (land.ts) today.
