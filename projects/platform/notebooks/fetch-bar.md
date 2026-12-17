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
- **path** (from 47f5e556b on): the `x-githost-path` header of each upload-pack answer, `stream` (stored packs
  served whole) or `engine` (a pack built in the Container), read from git's GIT_TRACE_CURL headers.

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
| 2026-12-16 21:39 | ed6b3454e | githost/githost | clone | 26.9 s | 26.9 s | 54.0 s | 488.47 MiB | 0 |
| 2026-12-16 21:39 | ed6b3454e | githost/githost | fetch (20 behind) | 23.8 s | 23.8 s | 25.0 s | 19.71 MiB | 0 |
| 2026-12-16 21:39 | ed6b3454e | githost/program | clone | 133.1 s | 133.1 s | 312.3 s | 1.29 GiB | 0 |
| 2026-12-16 21:39 | ed6b3454e | githost/program | fetch (20 behind) | never | never | 2.4 s | – | 0 |

From 47f5e556b, with the path:

| when (UTC) | version | repository | operation | path | first line | first pack byte | total | received | exit |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 21:47 | 47f5e556b | githost/githost | clone | engine | 7.9 s | 7.9 s | 37.0 s | 491.54 MiB | 0 |
| 2026-12-16 21:47 | 47f5e556b | githost/githost | fetch (20 behind) | engine | 1.5 s | 1.5 s | 2.2 s | 12.15 MiB | 0 |
| 2026-12-16 21:47 | 47f5e556b | githost/program | clone | engine | 118.0 s | 118.0 s | 183.7 s | 1.29 GiB | 0 |
| 2026-12-16 21:47 | 47f5e556b | githost/program | fetch (20 behind) | engine | never | never | 0.7 s | – | 0 |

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

- **ed6b3454e** (an engine image, src-0609b867, live 21:34:49; first run on it about 4 minutes later): githost's
  fetch took 23.8 s to its first byte, against about a second before. It didn't repeat: on 47f5e556b (Workers only,
  the same engine) eight minutes later it took 1.5 s. So it was a one-off on the new engine, most likely a fill on a
  reader that was new or emptied, not a regression. Program's clone, 133 s to the first byte and 312 s in all, was
  the slowest since stored-fill.
- **47f5e556b** (Workers only, deployed about 21:50; the 21:47 run read its version from /api/instance, so the
  Workers were already answering as it): every answer, clone and fetch, came from the engine path; none was
  streamed from stored packs. githost's clone streamed in 7.9 s, the best yet. Program's still waited 118 s.

On c13244227 (engine src-dcbd365a, cover-base and clone-line live; settled about 22:40), a cold clone and an
immediate second of each, with the engine's own line:

| when (UTC) | version | repository | operation | path | first line | first pack byte | total | received | exit |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 22:41 | c13244227 | githost/githost | clone | – | never | never | 0.5 s | – | 128 |
| 2026-12-16 22:41 | c13244227 | githost/githost | clone 2 | – | never | never | 0.5 s | – | 128 |
| 2026-12-16 22:41 | c13244227 | githost/program | clone | engine | 58.1 s | 125.1 s | 195.3 s | 1.30 GiB | 0 |
| 2026-12-16 22:41 | c13244227 | githost/program | clone 2 | engine | 10.8 s | 81.8 s | 148.4 s | 1.30 GiB | 0 |
| 2026-12-16 22:41 | c13244227 | githost/program | fetch (20 behind) | engine | 16.7 s | never | 16.8 s | – | 0 |

- githost/program clone: `githost engine 2074: cache warm; gate 47.1 s; flight alone (disk); no pack byte yet 10.0 s after it`
- githost/program clone 2: `githost engine 2074: cache warm; gate 0.0 s; flight alone (disk); no pack byte yet 10.0 s after it`
- githost/program fetch: `githost engine 2074: cache filled by another request, waited 9.7 s; gate 0.0 s; flight alone (a fetch with haves); first pack byte 0.1 s after it`

- **githost/githost was refused** at plan time: "a whole clone of this repository would be about 4.3 GiB, past the
  2.5 GiB githost streams in one clone". It sends 491 MiB. The estimate summed every live pack's bytes, counting
  objects held by several packs again (git-fetch.ts, from 0534ad5f6). platform-lead had the refusal removed
  (plat-d1's unrefuse); an honest early refusal comes back later from deduplicated figures.
- **program's base** (sh-sysdog's r24 lines): ready at 22:42:57, 57,521 objects, 1.29 GB, built in 249.5 s from
  about 22:38:48, started by a request before the cold clone. The cold clone queued 47 s at the engine's gate
  behind it.
- **The second clone wasn't served from the base.** It began 1.5 minutes after the base was ready and was still an
  engine build, alone, about 70 s from the answer opening to the first byte.
- **Why (sh-sysdog, from the logs and the code):** on c13244227 a whole clone streams [base, rest, ...since] and
  needs both; with no rest ready the engine builds it (git-service.ts sends no `accept: LINES` yet). program's
  rest never became ready: `22:48:24 cover … failed: engine: the engine doesn't know the job: it restarted`, and
  a repack was refused the same way at 22:48:29. Engine 2074 restarted at about 22:48 (the only error,
  `22:48:12 Network connection lost`), cause unknown, as Workers Observability carries no Container exit reason.
  The r23 rest elsewhere built fine at 22:46:49 (36k objects, 108 MB, 35 s).
- **`flight alone (disk)` (eng-load):** a flight is declined when the flight dir's free bytes are under the plan's
  bytes (about 1.3 GiB for program) plus what other flights owe plus a 1 GiB margin, and eviction keeps only
  total/5 free, so on a disk under about 12 GiB a program flight never fits and clones can't join each other
  (eng-flight's /3: evict to what the plan needs, then fall back to alone). The bigger number is clone 2's build:
  about 70 s from the answer opening to the first byte on a warm cache with no gate, where the same packs take
  about 4 s locally (walk 0.05 s, count 2.7–3.6 s, write 1.1 s). The engine was building the rest and serving the
  fetch then, so starvation is likely; unconfirmed until the Container logs' upload-pack line is readable.

After lead's rewrite of githost/program (landed 22:50:19; new base ready 22:50:53, 49,830 objects, 240 MB, in
33.4 s; rest ready 22:53:44, 34,566 objects, 1.08 GB, in 93.3 s), with base and rest both ready:

| when (UTC) | version | repository | operation | path | first line | first pack byte | total | received | exit |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 22:55 | c13244227 | githost/program | clone | stream | 0.6 s | 0.6 s | 40.2 s | 1.22 GiB | 0 |
| 2026-12-16 22:55 | c13244227 | githost/program | clone 2 | stream | 0.5 s | 0.5 s | 34.2 s | 1.22 GiB | 0 |
| 2026-12-16 22:55 | c13244227 | githost/program | fetch (20 behind) | engine | 0.6 s | never | 0.7 s | – | 0 |

- githost/program fetch: `githost engine 2074: cache warm; gate 0.0 s; flight alone (a fetch with haves); first pack byte 0.0 s after it`
- **Bytes past what the clone asked for (sh-sysdog):** a default clone of the rewritten program needs 284 MiB
  (lead: heads and tags, 58,898 objects, 20 s), but the streamed clone sends 1.22 GiB: the rest was built from
  every advertised oid, and `refs/pull/349/head` still reaches the old history. That's 4× the bytes, and 34–40 s in
  all where about 8 s would do. The matrix's `--single-branch` finding (extra bytes, never a leak), now measured.
  plat-pack: already fixed on main by 162 (708c4d8d1, not yet deployed), whose rest takes refs/heads/ and
  refs/tags/ only; after the next deploy a clone of program should come to about 284 MiB.
- plat-git pushed, force-updated and deleted 20 scratch heads on githost/githost around 23:00, which likely
  dropped its rest: a githost/githost clone just after isn't the code's reading.

In the gap (23:05; sh-sysdog: the rest rebuilt at 23:04:14 was stale 18 s later, with 7 packs since):

| when (UTC) | version | repository | operation | path | first line | first pack byte | total | received | exit |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 23:05 | c13244227 | githost/program | clone | engine | 10.0 s | 10.1 s | 24.5 s | 282.99 MiB | 0 |
| 2026-12-16 23:05 | c13244227 | githost/program | clone 2 | engine | 3.2 s | 3.3 s | 21.0 s | 282.99 MiB | 0 |
| 2026-12-16 23:05 | c13244227 | githost/program | fetch (20 behind) | engine | 0.5 s | never | 0.7 s | – | 0 |

- clone: `githost engine 2074: cache warm; gate 0.0 s; flight led; first pack byte 9.4 s after it`
- clone 2: `githost engine 2074: cache warm; gate 0.0 s; flight joined; first pack byte 2.5 s after it`

On the rewritten program a gap clone starts in 3–10 s, not minutes: the engine builds 283 MiB (what the clone
wants), and the second clone joined the first's flight, where at 1.3 GiB every clone was `alone (disk)`.

On 623da49b1 (Workers out right after 23:30:12, all 8 on it by about 23:31; with unrefuse c63eaed91 and 162
708c4d8d1). githost/githost's 23:33 rows were still refused: its Repo DO hadn't changed over yet (up to about
300 s; plat-d1 found no refusal text left in 623da49b1), so they aren't the code's reading.

| when (UTC) | version | repository | operation | path | first line | first pack byte | total | received | exit |
|---|---|---|---|---|---|---|---|---|---|
| 2026-12-16 23:33 | 623da49b1 | githost/program | clone | stream | 0.7 s | 0.7 s | 9.7 s | 284.40 MiB | 0 |
| 2026-12-16 23:33 | 623da49b1 | githost/program | clone 2 | engine | 0.6 s | 0.9 s | 17.7 s | 283.97 MiB | 0 |
| 2026-12-16 23:33 | 623da49b1 | githost/program | fetch (20 behind) | engine | 0.5 s | never | 0.8 s | – | 0 |
| 2026-12-16 23:38 | 623da49b1 | githost/githost | clone | engine | 10.1 s | 10.2 s | 36.7 s | 462.78 MiB | 0 |
| 2026-12-16 23:38 | 623da49b1 | githost/githost | clone 2 | stream | 1.0 s | 1.0 s | 25.1 s | 466.57 MiB | 0 |
| 2026-12-16 23:38 | 623da49b1 | githost/githost | fetch (20 behind) | engine | 1.2 s | 1.3 s | 3.0 s | 34.88 MiB | 0 |

- program clone 2: `githost engine 2074: cache warm; gate 0.0 s; flight joined; first pack byte 0.0 s after it`
- githost clone: `githost engine 6805: cache warm; gate 0.0 s; flight led; first pack byte 9.3 s after it`
- githost fetch: `githost engine 6805: cache warm; gate 0.0 s; flight alone (a fetch with haves); first pack byte 0.7 s after it`

**Where it stands (23:40):** with its cover ready, a whole clone of either repository streams its first byte in
about a second: program 0.7 s, 284 MiB, 9.7 s in all (162 took refs/pull/* out of the rest); githost 1.0 s,
467 MiB, 25 s. Without one the engine builds it in about 10 s, and a second clone joins the first's flight. A
fetch takes 1–3 s. Against 19:48's baseline (githost 563 s to the first byte), what's left is the gap clone's
10 s (plat-pack's 165, then cover-flight) and an honest early refusal from deduplicated figures (plat-pack,
later).

**Where it stood (23:00):** cover-base meets the bar for githost/program when its cover is whole: a whole clone
streams its first byte in half a second (`x-githost-path: stream`), against 82–125 s on the engine path at
22:41. Still open, and whose:
- the gap between a base being dropped and its rest being ready (about 3.5 minutes here), when a clone is an
  engine build: plat-pack's 165 asks for the rest at once; cover-flight would close it;
- a cover lost in an engine restart isn't asked for again: plat-pack's 167;
- the clone's bytes: refs/pull/* in the rest, fixed by 162, not yet deployed;
- githost/githost's whole clone, refused by the plan-time estimate until plat-d1's unrefuse is deployed;
- engine builds slow on a busy engine (about 70 s against about 4 s locally, unconfirmed), and program flights
  that run alone for want of disk: eng-flight's /3.

**githost/githost two-clone check, 2026-12-17 11:34, 9255ae33e: the bar is met.** This deploy has tail-fixed, tail-once,
kept-null and 106. Every clone ran with a 300 s timeout:

| clone | first line | first pack byte | total | received |
|---|---|---|---|---|
| A, 11:34:09 (engine cache cold) | 1.1 s | 1.1 s | 20.4 s | 553.48 MiB |
| main moved c8cade32a → c4cf25c54 at 11:37:39 | | | | |
| B, 11:37:44, right after the push | 0.6 s | 0.6 s | 20.0 s | 553.62 MiB |
| C, 11:38:27 (warm) | 0.6 s | 0.6 s | 19.8 s | 553.62 MiB |

No clone waited ("building one pack" never appeared), and none hung. About 28 MB/s. *How B was served* (sh-cfdeploy):
`clone of r23 streamed from 6 stored packs (7 packs listed)`, with the concat ending after 580 MB of 197,959 objects
in 14.5 s and no tail. With kept-null, hidden-merge and 106 live, r23 is down from about 500 packs and a standing mark to
7, so clone-cap streams them as they are. The bar holds because r23 is no longer pathological, and the cover isn't
needed at all. cover + tail is proven live on r116 (mq-proof), not yet on r23. Whether r23 stays under 48 packs is
sh-sysdog's swap watch. Together with llvm
(1.0 s clone, 3.7 s fetch, cold) and program (0.5 s), the bar "a fetch or clone on a cold engine streams within
seconds, whatever the size" holds on every repository measured.

**githost/githost two-clone check, 2026-12-17 09:57, f568e383a** (cover-tail and cover-kept live, before plat-md's
serde fix):

| clone | first line | first pack byte | total | received |
|---|---|---|---|---|
| A, 09:57:49 | 0.9 s | 0.9 s | 20.1 s | 542.67 MiB |
| main moved e6f181c0d → 0689daa09 at 10:00:19 | | | | |
| B, 10:00:24 | never | never | 900 s (killed) | – |
| C, 10:15:25 (8c7bf0197, warm) | 1.0 s | 1.0 s | 21.1 s | 544.09 MiB |

B, the clone right after a push, got its answer's headers (`x-githost-path: stream`) and then nothing, no line and
no byte, for 900 s. Its time matches sh-cfdeploy's "cover-tail served a live clone of r23" at 10:00:25 (a
320-object tail from the cache in 0.97 s). If it's the same clone, the tail was built but the concat's body never
reached git. Reported to plat-pack, rev-eng and sh-cfdeploy as urgent.

**githost/githost two-clone check, 2026-12-17 08:05, 2ea46d955** (98, since-stream, cover-renew, /15 live). Clone A,
then wait for main to move on its own, then clone B:

| clone | first line | first pack byte | total | received |
|---|---|---|---|---|
| A, 08:05:37 | 0.5 s | 36.0 s | 60.5 s | 523.97 MiB |
| main moved 2ea46d955 → e32ce6570 at 08:08:02 | | | | |
| B, 08:08:07 | 0.5 s | 80.8 s | 118.5 s | 520.55 MiB |

The bar is still not met for the first clone after a push. B waited 62 s on "building one pack…", then
`this repository moved on while its clone pack was built; building this clone's pack instead`, and counted
157k objects itself. So A's cover didn't serve B even with 98, and B's own cover build was then thrown away by
another move. The fetches (20 behind) took 1.9–2.0 s. The `not served` lines for 08:08:07 will say why (asked of
sh-cfdeploy).

**Why githost/githost (r23) always needs a cover** (plat-pack, 2026-12-17): every clone declines its stored packs with
`a hidden pack is marked (…5f4fe490…): a ref may reach into it`. *Corrected by plat-pack, later the same
morning:* the main cause is an engine bug, which plat-md found and fixed. A rewrite asked to keep things apart
that finds nothing to keep writes `"kept": null`, and its report, read back, drops the field. So the Repo took
it for an engine from before the split, and marked every pack unknown and dropped every cover, on most of r23's
about 40 rewrites an hour. The queue marks hidden packs too, but only when it creates a group (rev-eng's reading;
plat-mainfix's to narrow). Marks set before the fix stand until r23's next scan clears them. Unmarked, r23 would still have about 500 visible packs,
more than clone-cap's 48. So the cover (with cover-tail and cover-kept) is the answer for r23, and narrowing what marks
is plat-mainfix's, for reads by id.

**A churn test, parked:** `proposal/plat-fetch/clone-churn-draft` (tests/system/clone-churn.test.ts) clones after
rounds of push, branch and delete, asserting the clone streams the cover with no wait. It doesn't yet reach a cover
locally. Duplicate packs are merged by a repack in seconds, and r23's reason, a marked hidden pack, takes a reclaim
rewrite to make (kept-removed.test.ts's setup: force-push, expire, reclaim, then a non-push ref move). Finishing it
means either that setup or a switch that holds repacks off in serve:system. Left for whoever picks it up; the
live measurement after the cover-tail and cover-kept deploy comes first.

## The size bar: llvm-project on githost/scratch-size-bar (r112)

*plat-fetch, 2026-12-17, on 0a7f85ac4. The local mirror is main only: 607,834 first-parent commits, 3.89 GiB
packed.*

**The push.** githost takes no request over 100 MB: Cloudflare's edge refuses it with a 413 before the Worker
sees it. A finding, since the edge enforces it and no Worker can raise it. So a big repository goes in
steps (`stepped-push.ts`: first-parent commits oldest first, each step sized to about 60 MiB of pack, halved on
a refusal). From 06:29:55, 30 pushes took 366,394 commits (60%) in 1,398 s, each 60–90 MB and 40–80 s,
about 1.3 MB/s. The time per push didn't grow with the repository, though the engine's index time per receive did
(29.8 s at 453k objects). Then commit 366,395 changes `.github/workflows/`, which needs `workflows: write`,
and the push was refused, rightly. platform-lead granted it, and the rest resumed at about 07:00: 44k more
commits in 404 s, at the same pace. At 410,529 commits (about 2.6 GiB) it was stopped for good. llvm's own
workflows had reached main, and githost began running them on each push (run 1, "main branch sync", failed), so
every further step would spend runner minutes. Turning Actions off needs a REST token, so platform-lead
called it large enough for the bar and took `workflows: write` off. So the size bar is measured at 410k commits,
not the whole of llvm's main. In total, 33 pushes and about 30 minutes of pushing for 2.6 GiB.

**The re-run, 2026-12-17 07:54, 2ea46d955: the bar is met for a clone.** That deploy carries /14 (cover parts
past 64 MiB), /15 (clones beside jobs, builds weighed at 400 MiB + 256 B an object), clone-cap (a cold clone
streams up to 48 stored packs, with no build) and 98. r112 was quiet, with 1 live pack and 410,529 commits:

| operation | path | first line | first pack byte | total | received |
|---|---|---|---|---|---|
| clone (cold) | stream | 1.0 s | 1.0 s | 194.8 s | 2.08 GiB |
| clone 2 | stream | 1.0 s | 1.0 s | 192.8 s | 2.08 GiB |
| fetch (20 behind) | engine | 31.4 s | 32.3 s | 32.5 s | 999 KiB |

A 2 GiB clone starts streaming in a second, cold or warm, at about 11 MB/s, with no build. The fetch waited
30.1 s for an engine cache fill another request had begun (`cache filled by another request, waited 30.1 s`),
most likely the search alarm's fill: gh-repo's commit walk of r112 fails (422, then no answer in 40 s) and each
try fills the pack, 34–39 s. So a fetch of a large repository waits on whole-pack fills. That's the next item
for the bar.

**2026-12-17 09:21, 17f0fb9ba (/17 and /18: a fetch with haves on a cold cache reads by range):**

| operation | path | first line | first pack byte | total | received |
|---|---|---|---|---|---|
| clone (cold) | stream | 1.0 s | 1.0 s | 190.4 s | 2.08 GiB |
| fetch (20 behind) | engine | 3.3 s | 3.7 s | 3.8 s | 999 KiB |

`githost engine d0fd: cache cold, read by range (69 gets of 7488 KiB, indexes in 0.0 s); gate 0.0 s`. The fetch
read 7.3 MiB in 69 ranged gets instead of waiting on a 2 GiB fill, and dropped from 32.3 s to 3.7 s. **The size bar is met
for clone and fetch** on a 2 GiB repository: first byte within seconds, cold.

**The clone, at 60%: fails.** A cold clone at 06:53:20 and another at 06:55:42 each gave 121 s with no
`remote:` line, then `githost: the engine answered this clone whole, after its negotiation; try again`, exit
128, no bytes. From sh-cfdeploy's lines:
- **The cover never starts on a large repository.** Both attempts fail at once with "A cover's flight is
  {prefix…, size: 1 to PART}". apps/engine/src/engine-domain.ts:441 refuses a flight part over PART (64 MiB),
  while apps/repo's `coverPartSize` sizes parts uncapped at bytes/16. So any cover over about 1 GiB is refused,
  and every large clone falls to an engine build. plat-pack and eng-flight have it, and it's the bar's blocker.
- **The fallback build:** one build was admitted alone at about 8089 MiB against a 2457 MiB budget, in a
  6144 MiB container. The clone's own build waited its 120 s and got "busy", and builtPack (git-service.ts:393)
  reported that as "answered whole" (plat-pack's). Whether one over-budget build alone is by design is
  eng-flight's to say.
- **The silence:** once a clone's plan names a cover flight, git-routes stops ticking and the follow says nothing
  until the engine's first count (plat-git's).
- No `actual/estimate`, no progress phases and no counted→written gap could be read: no build of r112's ever
  started. CPU per GiB is unavailable. gh-git keeps no invocation logs (they'd carry tokens), and the deploy token
  can't read analytics.

**Post-deploy probe, 2026-12-17 06:27, 0a7f85ac4** (settled 06:26; progress endings, eng-flight /9 /12 and
since-stream live; plat-pack's cover fix not yet):

| repository | operation | path | first line | first pack byte | total | received |
|---|---|---|---|---|---|---|
| githost/githost | clone | stream | 0.6 s | 21.1 s | 42.3 s | 511.82 MiB |
| githost/githost | clone 2 | stream | 0.7 s | 0.7 s | 19.7 s | 511.82 MiB |
| githost/githost | fetch (20 behind) | engine | 1.9 s | 1.9 s | 2.5 s | 7.14 MiB |
| githost/program | clone | stream | 0.5 s | 0.5 s | 7.9 s | 300.84 MiB |
| githost/program | clone 2 | stream | 0.6 s | 0.6 s | 8.2 s | 300.84 MiB |
| githost/program | fetch (20 behind) | engine | 1.1 s | 1.1 s | 1.1 s | 657.57 KiB |

The wait lines now reach the client as said: `building one pack …` at 0.56 s, then a tick every 5 s (5.47,
10.48, 15.49, 20.48 s). The first line is 0.6 s where it was 41–74 s. githost's first clone waited 21 s for its
cover, which this time was finished before main moved, and streamed; the second streamed from it at once. So
the 21 s is the cover's build, paid by the first clone after a push. The "moved on" throwaway (05:19) didn't
happen here only because main stood still for those 21 s. plat-pack's fix is still needed for it.

**Post-deploy probe, 2026-12-17 05:19, d89f05bf2** (settled 05:18; `--clones 3`, then a fetch):

| repository | operation | path | first line | first pack byte | total | received |
|---|---|---|---|---|---|---|
| githost/program | clone | stream | 0.6 s | 0.6 s | 7.8 s | 299.47 MiB |
| githost/program | clone 2 | stream | 5.8 s | 8.2 s | 27.1 s | 299.48 MiB |
| githost/program | clone 3 | stream | 0.6 s | 0.6 s | 8.3 s | 299.50 MiB |
| githost/program | fetch (20 behind) | engine | 2.6 s | 2.6 s | 7.2 s | 78.02 MiB |
| githost/githost | clone | stream | 52.8 s | 60.4 s | 98.1 s | 499.77 MiB |
| githost/githost | clone 2 | stream | 41.2 s | 59.2 s | 90.4 s | 499.83 MiB |
| githost/githost | clone 3 | stream | 73.8 s | 104.5 s | 137.7 s | 500.09 MiB |
| githost/githost | fetch (20 behind) | engine | 7.7 s | 11.6 s | 28.4 s | 66.11 MiB |

program meets the bar. **githost's clone fails it**, and the reason is in its `remote:` lines, the same on all three:
`building one pack for this repository's clones, 5 s so far … 40 s so far` (65 s on clone 3), then `this
repository moved on while its clone pack was built; building this clone's pack instead`, then 150–190k objects
counted from nothing. main moves faster than a cover is built (30–65 s), so cover-flight throws the cover away
and the clone pays for both the wait and its own build. platform-lead: no rollback, since d7b01266f has the fetch
refusal and 549d5b5ae predates the migrations already applied. plat-pack fixes forward: a finished cover for a tip that
has moved still serves, as base + rest + since.

A second finding: the wait lines reach the client all at once, at the first `Counting objects …\r`, so a clone
sees 40–70 s of silence. apps/repo/src/git/git-routes.ts writes them with no `\r` or `\n`, and git's sideband
demux holds a partial line until one comes (plat-git's). llvm on scratch-size-bar waits for plat-pack's fix to
be live, and then this table is re-run.

**Where it stood (21:52):** every clone is an engine build (`x-githost-path: engine`). githost streams in
8–27 s, program in 90–133 s, and a fetch in about a second, barring a one-off fill. The bar (seconds, for any
size) waits on the engine serving a stored cover (plat-pack's cover-base) and on eng-load's band-2 line, which
will say where program's two minutes go.

**Where it stood (21:05):** a clone streams in 18–27 s (githost, 481 MiB) and about 90 s (program, 1.29 GiB),
 warm or cold. A fetch takes about a second. Warm is no faster than cold, so what's left before the first byte
isn't the fill. It's what runs on every clone (count, build, or a cover that isn't served).

## Forcing a tail: githost/tail-probe (r117), a clone right after a push (plat-pack, 2026-12-17 11:42–11:47)

**Setup.** r117 is a private scratch repository holding program's main: 264 MiB, about 63k objects, pushed in eight steps because a push over about 100 MB gets HTTP 413. Clones were full, `--no-checkout`, from this machine. Paths and timings are from sh-cfdeploy's gh-repo and engine lines.

| when | push before it | path | first byte | total |
|---|---|---|---|---|
| 11:43:02 | none | streamed from 2 stored packs | 0.9 s | 5.3 s |
| 11:43:22 | 30 commits, 6 MiB random, no duplicates | streamed from 3 stored packs | 0.6 s | 4.9 s |
| 11:43:39 | 50 commits, 15 MiB random, no duplicates | streamed from 4 stored packs | 0.6 s | 5.2 s |
| 11:44:30 | from a fresh repo, 3 duplicate objects | no cover ready: built by the engine (flight 28.8 s) | **11.2 s** | 30.5 s |
| 11:45:37 | from a fresh repo, 31 commits, 6 MiB, 1 duplicate | no cover ready: built by the engine (50.2 s, 19.5 s at the gate) | **29.0 s** | 50.3 s |

**What it shows.**
- **A push with no duplicates never needs a cover or a tail.** Git sends only what the remote's refs don't reach, the push lands with a cut, and the next clone streams the stored packs: 0.6 s to the first byte at any size here.
- **A push carrying duplicates on a repository with no ready base and rest falls to a whole build.** The duplicates stop the stored packs from streaming. With no cover ready, the clone is built by the engine, and that build queues at the gate behind the repack and cover builds the same push started. No tail was taken, because none can be: a tail needs a ready base or rest with a stored idx, and r117 never kept one long enough.
  - Re-headed whole covers were dropped within seconds of being ready by the next repack's swap ("a pack it was re-headed from was replaced").
  - The repack that removes a 1-object duplicate pack waited **45 s at the build gate** behind a 400 MiB flight ("after 44.9 s; select 44.9 s"). It holds about 171 bytes, yet it's what makes the stored packs stream again.
- **Duplicates come from** a push from a repository that doesn't share the remote's refs: a fresh clone pushing old files, a fork, or rewritten history. On r23 and r116 a ready base and rest did serve such a push with a tail (r116, 11:34: 2 objects by range in 327 ms). The gap is a repository whose covers haven't settled.
- **Not measured:** a multi-MiB tail by range, and the 8 MiB fallback. Forcing them needs a settled base and rest first, then a duplicate-carrying push of that size.

**Proposed (for the lead):** a duplicate pack whose repack is tiny shouldn't wait behind whole-repository builds. Give repacks under a small input size their own lane at the gate (or none). A clone that finds the stored packs blocked only by such a pack could then wait the second or so for that repack instead of building the whole repository.

### Rerun after small-repack (62d37cdd0, 13:51–13:55)

| when | push before it | path (sh-cfdeploy's lines) | first byte | total |
|---|---|---|---|---|
| 13:51:59 | fresh repo, 1 duplicate | cover + tail: 3 objects, 270 B, 227 ms | **1.7 s** (was 11.2) | 22.1 s |
| 13:52:22–13:54:08 (8 clones) | none | streamed from 7 stored packs | 0.7–1.1 s | 9–13 s |
| 13:54:19 | fresh repo, 31 commits, 6 MiB, 1 duplicate | cover + tail: **92 objects, 6.15 MB, 402 ms** | **1.9 s** (was 29.0) | 17.1 s |
| 13:54:41 | fresh repo, 51 commits, 15 MiB, 3 duplicates | tail refused (413, past 8 MiB): engine build, 37.8 s | **12.7 s** | 42.5 s |

- **The duplicate's merge no longer waits.** It took 337 ms and 628 ms, admitted after microseconds (it was 45 s). The rest built beside it within about 7 s of each push. The cover kept through the merge served the next clone with a tail.
- **A tail up to 8 MiB serves within 2 s** of a push. Both tails read "by range, 0 gets": the pushed pack was already on the engine's disk.
- **Past 8 MiB, the fallback builds the whole repository.** First byte 12.7 s on 309 MiB, so it would be longer on r23's 580 MiB. Its own small merge (15 MB) then waited 29.7 s behind that build: the container has 1 GiB, the build held 400 of the builds' 409 MiB, and a request doesn't go beside a request.
- **Gap left:** a push of more than 8 MiB of new objects that also carries a duplicate. Proposed: stream the tail instead of buffering it. EngineService would open the engine's tail itself, read its 12-byte header for the count, and stream the cover and then the tail, with no cap and no copy in gh-repo. The tail's trailer would be checked as it passes. The cost: a tail that fails mid-stream is a cut-short clone, not a fallback to the build.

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
