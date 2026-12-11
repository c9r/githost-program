# scale-worker: fixing the Worker breaks (LANDING #96–#99)

*scale-worker (worker under code-lead), started 2026-12-10. Breaks and method: [scale-line.md](scale-line.md).*

Measured with scale-line's harness (`projects/code/tools/scale`: `gen.mjs`, `measure.mjs`, `pidrss.c`),
same method: per-request workerd peak RSS delta (Worker + DOs), the engine's, and the
`x-githost-subrequests` header; cold then warm; serve with `STRICT=1`, `SUBREQUEST_BUDGET=count`.
Harness additions (scale-worker): case `v3/git-blob-big-raw` (git/blobs with `Accept: application/vnd.github.raw`),
and `REFS_PUSHES=N` (load only the first N pushes of 1,000 refs on the refs shape).

The machine is shared: load average 25–40 during these runs. Wall times move with it (one raw
run took 13–16 s, then 2.2 s on a rerun of the same code); RSS deltas don't.

## #96: v3 git/blobs streams — **landed f167695** (full gate.mjs all 10 on f167695)

**Change.** The engine's `object` action answers a blob as bytes, base64 text when asked
(`encoding: "base64"`), with `x-githost-oid` and `x-githost-size`; the Worker streams it through:
raw as is, JSON as a head (`sha, node_id, size, url`), the engine's base64, a tail — through
workerd's native `IdentityTransformStream`. Cap follows GitHub's git blobs API: over 100 MB,
403 with `errors[].code = "too_large"` (was 64 MiB and a 422). Contents API unchanged (over 1 MB
already `encoding: "none"`, raw with the raw media type).

**Shape:** `BYTES_MIB=64 gen.mjs bytes1g` (one commit: a 64 MiB incompressible blob + text).

| case | | subreq | bytes | ms | workerd Δ | engine Δ |
|---|---|---|---|---|---|---|
| git/blobs JSON, before (main 1488857) | cold / warm | 5 / 5 | 89,478,754 | 5,244 / 5,474 | **+475 / +258 MB** | +256 / +64 MB |
| git/blobs JSON, after | cold / warm | 5 / 5 | 89,478,754 | 4,628 / 5,375 | **+5 / +2 MB** | +272 / +64 MB |
| git/blobs raw, before | cold / warm | 5 / 5 | 67,108,864 | 2,723 / 2,981 | **+300 / +236 MB** | +64 / +0 MB |
| git/blobs raw, after | cold / warm | 5 / 5 | 67,108,864 | 2,259 / 2,146 | **+1 / +1 MB** | +0 / +0 MB |
| /raw (control, unchanged) | cold / warm | 5 / 5 | 67,108,864 | ~2,000 | +1–4 MB | |

Subrequests unchanged (5). A first try with a JS `TransformStream` for the JSON envelope read
+69 MB cold / +8 warm; the native `IdentityTransformStream` reads +2–5 MB.
Not measured at scale: the 403 over 100 MB (a >100 MB blob can't be pushed under STRICT's
100 MB body cap in one pack here). Tests: tests/api/run.mjs (blob JSON fields and raw bytes, 404).

Fast checks on 02f2950: tsc, unit, cargo, api/1, api/2 green (gate.mjs --only, 630 s).
A first run failed api/1 (search team-grant timeout, load) and api/2 (the serve reloaded my
in-progress #97 edits from the same tree): gates now run in a separate clone (`agents/scale-worker/gate`).

## #97: ref advertisement streamed from the Repo DO — **landed 726249d** (full gate on 13b12e7; api, web, battery on 726249d)

**Change.** `Repo.advertisement({service, capabilities} | {lsRefs})` returns a ReadableStream over
DO RPC: each pull reads 2,000 refs by keyset on the refs primary key (`name > ?`), pull heads
merged in, and encodes them in wasm (`crates/wire` `advertise_page`, `ls_refs_page`; the
whole-list `advertise`/`ls_refs` now call them). HEAD from `headRef()`: three indexed lookups
and one range read, not every ref (state() uses it too). One DO call; no ref list in the Worker.
Consistency: HEAD and the first page are read together; past 2,000 refs, pages are separate
reads, so a push mid-stream may appear only on later pages (like a fetch racing a push).
Found on the way: wire.ts freed the pointer of an empty wasm result (never allocated), which
crashed the instance on an ls-refs page with no matching ref.
Test: apps/gateway/test/advertise.test.ts — 100,000 refs + 3 pull heads, both services and three
ls-refs argument sets, byte for byte against the whole-list encoders; page-boundary and empty cases.

**Shape:** `REFS=100000 gen.mjs refs`, loaded with real pushes to 2,002 refs (main + 2×1,000),
then the rest of the 100,000 `refs/heads/b/*` written into the Repo DO's sqlite with the serve
stopped (scale-line's method): 100,001 refs. Same state (a pristine copy) for before and after.

| case | | subreq | bytes | ms | workerd Δ |
|---|---|---|---|---|---|
| info/refs v0, before (main 1488857) | cold / warm | 4 / 4 | 6,500,368 | 290 / 266 | **+157 / +71 MB** |
| info/refs v0, after (681a04f) | cold / warm | 4 / 4 | 6,500,368 | 278 / 210 | **+11 / +1 MB** |
| ls-refs v2 (heads, tags), before | cold / warm | 4 / 4 | 6,500,145 | 256 / 314 | +44 / +55 MB |
| ls-refs v2, after | cold / warm | 4 / 4 | 6,500,145 | 253 / 242 | **+1 / +1 MB** |
| clone v2 (streamed), after | cold / warm | 4 / 4 | 1,222,021 | 292 / 255 | +2 / +2 MB |

Memory is now flat in R (the DO holds one 2,000-ref page; the Worker passes bytes through), so
there's no ref-count ceiling from memory. Time stays linear (~2.5 µs/ref) and the DO does the
work. code-lead's review notes (approved 32895c5):
1. Not a snapshot across pages: fine, since receive-pack's CAS catches a stale old value and fetch
   tolerates the race.
2. **Next ceiling:** each page's reviews arm filters on a computed name
   (`'refs/pull/' || id || '/head' > ?`), so it scans all of `reviews`: O(pages × reviews).
   Fine today; with many thousands of pull requests, index a stored head-ref name or page pulls
   by id range.

## #98: pushes creating many refs (githost `code/scale-98` @ 27e8325, on 726249d; code-lead approved)

**Change.** `emitRefUpdate` reads `headRef()` (indexed) instead of `state()` twice per updated
ref; receivePack reads `packList()` for the pack keys instead of `state()`. Over the engine's
1 MiB command-list cap, the engine returns the first command's capabilities with its refusal
(`TooManyCommands`), and the gateway answers 200 with report-status
`unpack command list too long: ...; push fewer refs at a time`, side-band framed as the client
asked. The cap stays.

**1,000 new refs into the 100,001-ref repo** (refs100k state; `refs/heads/c/*` made in src.git;
harness case `push/create-1k`):

| | receive-pack (server, wrangler log) | git wall | subrequests | workerd Δ |
|---|---|---|---|---|
| before (main 726249d) | **255,517 ms** | 353.6 s | 1,4,6 | +168 MB |
| after (27e8325) | **493 ms** | 99.9 s | 1,4,6 | +95 MB |

Before, 2,000 `state()` reads of 100k rows inside one DO transaction: production's DO CPU limit
would kill it. **The rest of git's wall time is git's own client**, not githost: traced with
`GIT_TRACE` (harness `PUSH_TRACE=1`), a 1k-ref push at 1k refs spends 36.2 s inside
`git send-pack --stateless-rpc` before it sends a byte (explicit refspecs through the remote
helper; matching is quadratic in refspecs × advertised refs), and the server answers in 358 ms.
A `file://` push of the same 1,000 refs takes 0.96 s. At 1–2k refs (refs shape, fresh state)
server time went 1,254 / 3,029 ms → 603 / 359 ms; git wall stayed 37–45 s (client).

**Over the cap** (shape `overcap`: 1,200 refs with ~970-byte names in a reftable repo, 1.26 MB
of commands, so git's client stays fast):

| | git says | subrequests | workerd Δ |
|---|---|---|---|
| before (main) | `error: RPC failed; HTTP 400 curl 22` / `send-pack: unexpected disconnect while reading sideband packet` / `fatal: the remote end hung up unexpectedly` | 5 | +4 MB |
| after | `error: remote unpack failed: command list too long: over 1024 KiB of ref updates (about 10,000 refs); push fewer refs at a time` | 5 | +2 MB |

Dead end: the first over-cap probe pushed all 100k `refs/heads/b/*` by glob; git's client never
got past refspec matching (quadratic, see above) and bounded.sh stopped the harness at 1,500 s.
Its `git` child may have outlived the harness (the sandbox doesn't let a later command signal it).

### For ci-lead (from #98's runs; #107 is ci's)

After a push that creates 1,000 branches, the serve log shows **one CI upload-pack per created
branch**: ~1,000 `POST /internal/ci/git/<repo>/git-upload-pack` (40–50 ms each) and ~1,000
`githost-ci` queue messages (batches of 10), in a repo with **no workflows**. The runner fetches
before it looks for `.github/workflows` (LANDING #107: crates/runner/src/dispatch.rs:99 vs :130).
Reading workflows through the engine first, and dispatching nothing without them, removes all
1,000 fetches. Seen in the serve logs of the refs98-before and refs98-after runs (the logs themselves were
lost, see below); reproduce with `REFS_PUSHES=1 measure.mjs <githost> <refs shape>` and count
`/internal/ci/git` lines in serve.log.

## #99: reads from a narrow Repo state (githost `code/scale-99` @ a74c8f0, on #98 27e8325)

**Change.** `Repo.stateFor(names)`: `state()`'s shape with only what resolving `names` needs —
HEAD (`headRef()`), packs, key, and the rows a name resolves to (itself, `refs/heads/`,
`refs/tags/` under it, HEAD's target, a pull head; for an abbreviated id one row per distinct
commit, at most two, so unique vs ambiguous stays right). `resolveRef` unchanged. Used by code
reads (code/v3.ts, code/routes.ts, api.ts), pulls reads (diff, patch, commits, files, hunks,
suggestions, create), releases, the search and pulls consumers, GET reviews/{n}, and the Repo's
own head-only reads; the engine fetch reads `fetchState()` (packs and annotated tags).
`state()` stays where every ref is the point: branches/tags pages (they pass every tip to the
engine: next ceiling), GET /api refs, fork snapshot, fork pulls' haves.
Cost left in R: an abbreviated id scans `refs` inside the DO (no oid index, ~ms at 100k), no RPC
transfer. **Next ceiling (code-lead's review):** `fetchState()` still returns every annotated tag
(the engine's `x-githost-tags` header), so the engine fetch grows with the tag count.
Test: apps/gateway/test/statefor.test.ts (100,000 refs; 15 kinds of name resolve as over state()).

**Reads at 100,001 refs** (refs100k pristine state; before 726249d, after a74c8f0, back to back;
machine load 40–120, so the harness's load wait was skipped with `GATE_NO_WAIT=1`; times are
comparable to each other, RSS deltas as usual):

| case | subreq | before ms cold/warm | after ms | before workerd Δ | after |
|---|---|---|---|---|---|
| tree/root | 5 | 147 / 138 | 12 / 10 | +9 / +29 MB | +0 / +0 |
| v3/contents-dir | 5 | 154 / 153 | 13 / 10 | +8 / +32 MB | +0 / +0 |
| v3/git-trees-recursive | 5 | 149 / 139 | 11 / 19 | +41 / +9 MB | +0 / +0 |
| blob/hot | 5 | 154 / 149 | 11 / 10 | +10 / +2 MB | +0 / +0 |
| raw/hot | 5 | 141 / 149 | 8 / 9 | +8 / +9 MB | +0 / +0 |
| history/hot | 6 | 149 / 261 | 15 / 20 | +10 / +9 MB | +0 / +0 |
| log/first-page | 6 | 240 / 186 | 13 / 16 | +9 / +0 MB | +0 / +0 |
| commit/head | 6 | 146 / 177 | 10 / 9 | +8 / +9 MB | +0 / +0 |
| fetch/incremental (500 both: `next` isn't on the server in this state) | 5 | 832 / 137 | 77 / 25 | +76 / +50 MB | +6 / +0 |

The ~140 ms per read scale-line found is gone: reads at 100k refs cost what they cost at 10.

## #98 follow-up: push memory against refs pushed (2026-12-10 23:20–23:45, githost main 7096da0)

The question (lead, via code-lead): what a ref-creating push's workerd delta grows with, and
whether to bound the per-ref work or lower the command cap so an accepted push stays ≤ 50 MB.

**Instruments.** workerd's peak RSS delta (pidrss) during the request. Every run uses a fresh
copy of the state, cold, STRICT=1. **GATE_NO_WAIT=1 throughout (disclosed):** load stayed at
80–200, and the first pass spent its whole 2 h in measure's load wait. The memory figure is a
per-process delta and load hardly moves it, but timings under this load aren't comparable.
scale-line's heap.mjs (inspector) is a dead end: the one target it sees never serves a request.
It stays flat at 2.4 MB, and scale-line found the same.

**1. Through git** (`push/create-1k`, `CREATE_PREFIX=c<n>`; the window is the whole `git push`):

| refs pushed, into | 1, 100k | 10, 100k | 100, 100k | 300, 100k | 1,000, 100k | 1,000, 1k |
|---|---|---|---|---|---|---|
| workerd Δ (footprint) | +48 (+45) | +108 (+105) | +91 (+75) | +133 (+130) | +15 (+103) | +66 (+63) |

There is no order in n. That window also holds info/refs (the 100k advertisement), git's
client-side matching (minutes, #98) and the queue consumers the push wakes. scale-line's table
has +44 MB for a 1-ref, 1-commit push.

**2. Raw receive-pack** (new case `push/raw`, measure.mjs: RAW_REFS new refs at a commit the repo
has, built as one request with an empty pack, so the window is receive-pack alone):

| refs, into | 1, 1k | 1,000, 1k | 3,000, 1k | 9,000, 1k (×2) | 1, 100k | 1,000, 100k | 9,000, 100k |
|---|---|---|---|---|---|---|---|
| body | 186 B | 110 KB | 330 KB | 990 KB | 186 B | 110 KB | 990 KB |
| workerd Δ MB (fp) | +4 (+3) | +65 (+62) | +78 (+76) | +109 (+106), +109 (+107) | +32 (+31) | +82 (+79) | +117 (+94) |
| receive-pack ms | 92 | 884 | 3,244 | 18,479; 8,769 | 275 | 855 | 9,371 |

Every run: status 200, 6 subrequests, unpack ok. All 9,000 refs exist after the 9k run. The
case's count of 8,999 "ok" lines is a side-band frame split in the regex, not a refusal.

**Reading.** There is a step of ~60 MB between 1 and 1,000 refs, then **~5 MB per 1,000 refs**
up to the cap: 1k-base 65 → 78 → 109, and 100k-base 82 → 117. The cap is 1 MiB of commands, about
9,000 refs with 26-byte names. This is the whole local workerd process, not the isolate:
- The Repo DO's SQLite, which local workerd runs in-process. The 9k push grew the DB by 9.2 MB and
  the WAL by 9.4 MB: 9,000 refs and ref_log rows plus 18,000 repo_events with JSON payloads,
  ~1 KB per ref on disk.
- V8's heap steps, which local workerd does not return (scale-line, notebook ±20–30 MB).

**What the isolates hold per ref**, modeled in V8 (Node, `--expose-gc`, `tools/scale/push-jsmodel.mjs N`):
- the engine's commands JSON (text and parsed);
- `updates`;
- the RPC structured clone into the DO, and results back;
- 2 event payload strings per ref;
- the report-status lines.

Everything held live at once, both isolates together (an overcount): 1.9 MB at 1,000 refs, 6.0 at
3,000, **13.8 MB at 9,000 (the cap)**, 29.8 at 20,000, about 1.5 KB per ref. Events go to SQLite
and the outbox sends ≤ 100 per flush, so no per-ref queue or CI fan-out in the request.

**Recommendation (for code-lead and PLAN's decision): keep the cap at 1 MiB, with no code change.**
- Per-ref work is linear but bounded by the cap: ≤ ~14 MB of isolate memory at the cap, well
  under 50 MB. Past the cap, git prints "remote unpack failed: command list too long… push fewer
  refs at a time" (#98).
- The ~110 MB local process delta at the cap is mostly in-process SQLite plus V8's steps. Production
  keeps DO storage outside the isolate's 128 MB, and the RSS instrument can't separate the two.
- If the PLAN wants the 50 MB bound to hold on this instrument too, the cap would have to be under
  ~1,000 refs (+65–82 MB at 1,000, and +32 at 1 ref into 100k). That refuses ordinary mirror pushes
  and tag imports, and buys nothing the isolate needs.
- **The real cost at the cap is time:** 9,000 refs took 8.8–18.5 s in one DO `transactionSync`
  under load 100+. That's ~1 ms per ref: 2 events, trackBranch, autoMergeDueWhere and the dirty
  UPDATE for each. It is under the DO's 30 s CPU default, but not by a wide margin. If a bound is
  wanted, it is CPU, and the measure is the same cap.
- The growth that is unbounded is **commits** per push, not refs. The engine returns every commit
  in the pack, and the DO inserts one commit_pushes row each. That is #100 (scale-line's table:
  linear in commits pushed).

### Decision and #123 (2026-12-11 00:00)

code-lead's call: keep the 1 MiB cap for memory, and add a CPU cap of **5,000 ref updates per push**.
GitHub documents no per-push ref limit, so the number and wording are ours. Its 5,000 is the
Actions "Events will not be created if more than 5,000 branches are pushed at once". Its push
policy is unlimited by default, and admins can set a maximum.

Building it turned up a second cost: the engine's `read_commands` re-parsed the whole buffer after
every pkt-line, which is O(n²). 9,000 commands took **51 s** in a native release build. Much of the
9–18 s above was probably this, not the DO. It now parses at a flush only.

githost `code/scale-123` c6de593, raw receive-pack on the new engine:

| refs, into | 5,000, 1k | 5,000, 100k | 5,001, 1k | 1,000, 1k |
|---|---|---|---|---|
| result | 200, unpack ok | 200, unpack ok | 200, `unpack too many ref updates: over 5000 in one push; push fewer refs at a time` | 200, ok |
| receive-pack ms | 1,526 | 6,942 | 78 | 1,561 |
| workerd Δ MB | +78 | +104 | +4 | +65 |
| subrequests | 6 | 6 | 5 | 6 |

Modeled isolate JS at 5,000 refs is about 8 MB (between 6.0 MB at 3k and 13.8 MB at 9k).

## Raw results

The figures above were read from each run's results.json and serve.log as it finished. A
cleanup at 20:30 lost the raw files of blob64, refs98-before/after, overcap(-before) and
refs100k-push-before/after (a zsh glob error skipped the copy, then the delete ran); kept:
refs98-trace (the GIT_TRACE push logs) and overcap-after, in scale-worker's `$TMPDIR/results`.

## Handover

- 2026-12-11 scale-worker: **all my rows have landed**: #96 f167695, #97 726249d, #98 f2e0116, #99
  aa23988, #114 2710eeb, #123 d1168a1 (5,000-ref cap; linear command read). Nothing pending. For
  ci-lead, the runner findings are in the #98 section (CI fan-out per created branch). Open ceilings
  noted under #99: fetchState lists every annotated tag; branches and tags pages pass every tip;
  refsAfter's reviews arm is O(pages × reviews); commits per push is #100.

- 2026-12-11 00:00 scale-worker: **#99 landed aa23988.** The unit failure on 60bb32b was #102's
  search-walk mock (state → stateFor), fixed in the landing commit. Next, in line order: #114
  (code/scale-114 6c46cf2, after 115) and #123 (code/scale-123 1bb8e66, approved, after #114; rerun
  cargo, api and battery after rebase). The old #99 gate I couldn't stop ran to completion with the
  same unit failure; no browser held. Locally, `/githost/scripts/serve.mjs` is clean. The
  measurement shapes stay in `$TMPDIR/shapes/refs100k`, 260 MB.

- 2026-12-10 23:20 scale-worker: browser hold (all gates paused until #121 lands). #98 landed
  f2e0116. #99 is rebased onto main 7096da0 as **39fa7f7** (pushed to code/scale-99; main's new code
  adds no state() callers). #114 (e95edcc) is not yet rebased. **Still running, which I can't stop
  from the sandbox:** a #99 gate (`bounded.sh 9000 node scripts/gate.mjs --only
  tsc,unit,cargo,api/1,api/2,battery,gh,serve`, started 23:12, log `$TMPDIR/gate99c.log`). It was
  launched minutes before the stricter hold arrived. Sandboxed commands can only signal their own
  children, pkill can't list processes, and TaskStop is not allowed. It was in the load wait (load
  ~90) when the hold arrived. bounded.sh TERMs it at 9,000 s, and the harness stops it at 2 h
  (~01:12). The lead accepted that risk. Results from it don't count. To stop it from outside:
  `pkill -TERM -f 'gate.mjs --only tsc,unit,cargo,api/1,api/2,battery,gh,serve'`. Also running,
  with no browser: the push-memory slope (`$TMPDIR/slope.sh`, measure.mjs push/create-1k at 100,
  300 and 1,000 refs into 100k, and 1,000 into 1k). The first point is 100 refs into 100k: workerd
  +91 MB (footprint +75), receive-pack 1,362 ms, 6 subrequests. Queue consumers (index, events,
  CI, hooks) ran inside the window, so the cost may be fixed per push, not per ref. The rest is
  pending. After #121: rebase, the non-web suites plus web, then land #99 and #114 in line order.

- 2026-12-10 21:00 scale-worker: #98 and #99 approved; #98 on the exclusive line behind 101, 103.
  Both need a rebase onto main (ee812cf+) and their gates (with load waits) when near the front.
  A gate run with GATE_NO_WAIT (not allowed off the front) was started by mistake on 726249d; its
  results don't count. For information only, it passed: #98 api/1 + api/2 (the earlier api/2
  failure was load); #99 tsc, unit, cargo, api/1, api/2, battery.

- 2026-12-10 20:00 scale-worker: #96 and #97 landed. #98 approved (27e8325), fast checks
  running, then the line. #99 committed (a74c8f0, unit green), measuring reads at 100k refs.

- 2026-12-10 18:20 scale-worker: #96 ready for review (02f2950, fast checks green). #97 committed
  (681a04f), unit green, measuring at 100k refs next. #98 before measured.
