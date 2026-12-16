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
| 2026-12-16 20:31 | 24254482f | githost/githost | clone | 230.7 s | never | 230.7 s | – | 128 |
| 2026-12-16 20:31 | 24254482f | githost/program | clone | 842.6 s | never | 842.7 s | – | 128 |
| 2026-12-16 20:53 | d3f09e6a3 | githost/githost | clone | 18.3 s | 18.3 s | 48.3 s | 481.29 MiB | 0 |
| 2026-12-16 20:53 | d3f09e6a3 | githost/githost | fetch (20 behind) | 1.1 s | 1.1 s | 1.8 s | 13.74 MiB | 0 |
| 2026-12-16 20:53 | d3f09e6a3 | githost/program | clone | 96.2 s | 96.2 s | 161.6 s | 1.29 GiB | 0 |
| 2026-12-16 20:53 | d3f09e6a3 | githost/program | fetch (20 behind) | never | never | 1.0 s | – | 0 |
| 2026-12-16 20:58 | d3f09e6a3 | githost/githost | clone | 26.8 s | 26.8 s | 55.2 s | 482.34 MiB | 0 |
| 2026-12-16 20:58 | d3f09e6a3 | githost/githost | fetch (20 behind) | 1.2 s | 1.2 s | 3.3 s | 40.93 MiB | 0 |
| 2026-12-16 20:58 | d3f09e6a3 | githost/program | clone | 89.9 s | 89.9 s | 162.5 s | 1.29 GiB | 0 |
| 2026-12-16 20:58 | d3f09e6a3 | githost/program | fetch (20 behind) | never | never | 0.8 s | – | 0 |

- **cee5a0e25** (live since 17:17): before clone-walk, stored-fill and single-flight. The baseline.
- **24254482f** (Workers only, 20:30:53; the engine image unchanged): both clones were cut by deploys, not
  timeouts. githost's at about 20:34:45, in the DO changeover; program's at about 20:48:55, when the engine image
  went out. git showed `remote: githost: the pack was cut short (Container port connection closed
  unexpectedly.); fetch again`. No pack byte had come in 230 s and 842 s on the old engine.
- **d3f09e6a3** (the stored-fill engine image, live about 20:47): the 20:53 run was the new engine's first for
  program. githost's had been reached once before, by sh-cfdeploy's depth-1 clone at 20:49. The 20:58 run came
  straight after (warm). The fetches of program showed no progress line because they were quick and small (git
  unpacks fewer than 100 objects without a "Receiving" line). A hand check at 21:05 got the commits in under a
  second. The probe now counts "Unpacking objects" too.

**Where it stands (21:05):** a clone streams in 18–27 s (githost, 481 MiB) and about 90 s (program, 1.29 GiB),
 warm or cold. A fetch takes about a second. Warm is no faster than cold, so what's left before the first byte
isn't the fill. It's what runs on every clone (count, build, or a cover that isn't served).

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
