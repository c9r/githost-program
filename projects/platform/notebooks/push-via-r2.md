# Push via R2: a design (plat-git, 2026-12-16)

For rev-eng to review, and for plat-pack, since the pack store is theirs. platform-lead's order: write it, don't
build it yet; it waits behind the cold-engine work. The stopgaps that landed first: ingest-memory
(97ed1b55a), `/busy`, stale-idle.

## Why

Today a push's pack streams from git, through the git Worker, RepoService, EngineDomain and the Container,
in one call that lasts as long as the upload, the index and the checks (apps/repo/src/git/git-service.ts
`postReceive`, engine-domain.ts `receivePack`, crates/engine main.rs `receive`). Anything that resets a hop
mid-call cuts the push, and git has nothing to retry with: the client's bytes are gone. That covers a deploy's
reset of the Engine object, a Container stop, or a connection reset. The goal: once the client has
sent its pack, nothing short of losing R2 loses it. Each later step is short and can be retried from R2.

## The shape

1. **RepoService streams the pack to R2 itself**, at the pack's final key (git-receive.ts `start` already
   picks `<repoId>/<now>-<uuid>.pack`). No Durable Object is in this step. A Worker's in-flight request
   isn't cut by a deploy: it finishes on the version it started on (Workers' versions and deployments
   docs; not yet seen on githost.ai).
   - Declared length: one `put` of the body as a `FixedLengthStream`. One subrequest.
   - Chunked (git's default for any pack over `http.postBuffer`, 1 MiB): an R2 multipart upload with
     uniform parts of `PUSH_PART` = 5 MiB, the smallest R2 allows. Each part is gathered in memory and put
     when full, then the remainder. R2 requires every part but the last to be the same size, and a
     stream it puts to have a known length, so a part can't be streamed until it's known to be whole.
   - **Memory is per isolate, not per push** (rev-eng). One isolate serves many pushes within one
     128 MB, and break-it ran 40 agents pushing one repository. So the part buffers come from a
     module-level pool of `PART_BUFFERS` = 6, which is 30 MiB at most per isolate whatever the number of pushes.
     A push waiting for a buffer stops reading its body. That's backpressure: the client's TCP
     window fills and it waits, which costs time but no memory and no failure. Each push holds at most one
     buffer, and only between the first byte of a part and its put, so the pool can't deadlock.
     I considered streaming full parts as `FixedLengthStream`s with only a lookahead buffered and
     rejected it: a part streamed whole that the body then ends inside has to become the final part,
     whose bytes are gone by then, so the lookahead is the whole part anyway.
   - Who owns the upload: `start` creates it in RepoDomain (as imports-ops.ts does) and records the
     upload id on the receive row. The receive's expiry aborts it, or deletes the object. R2 also aborts any
     upload left unfinished after 7 days.
2. **The engine indexes it from R2: `/receive-stored`.** A route beside `/import`, called with the
   commands as JSON rather than in the body. The engine reads the pack through EngineEgress, in ranged
   GETs as `fetch_and_index` does. It indexes and checks exactly as `receive` does, writes only the
   `.idx` (the pack is already at its key: `receive` gains a "stored" mode, so the pack isn't written
   twice, which today's import does), and answers `ReceiveRes`. The engine keeps the staged index on
   disk by pack key, so a retry after a cut costs a checks pass, not an index. A refusal deletes
   the object, as `discard_upload` does now.
3. **Commit** is unchanged: RepoDomain `/git/receive/commit`, one `transactionSync`.

RepoService retries step 2 on a cut (a 503 `engine-restarting`, a reset connection, the stall watchdog), at
most twice. The pack is in R2, so a retry needs nothing from the client.

**`/receive-stored` is idempotent by pack key** (rev-eng). A cut can land after the engine wrote the
`.idx` and before it answered. The retry then finds the staged index and the `.idx` already at their keys, and
answers the same `ReceiveRes`. It doesn't refuse because the key exists, and it doesn't index into a second name. The `.idx` put is
an overwrite of identical bytes. A test covers exactly this: cut after the `.idx`, retry, same answer, one
`.idx`.

**The final key and the orphan sweep** (plat-pack's call; rev-eng would take the final key). Nothing
serves an unlisted key: readers and concat take only grant keys. What a final key touches is the
orphan sweep, which sees an unlisted pack under the repository's prefix while it's still being checked.
To confirm before building:
- the sweep spares a key with a live receive row (`OrphansOps.noteWriter` suggests so);
- a refusal's delete that's cut leaves only an orphan the sweep removes later.

If both hold, the final key saves a copy, since R2 has no rename.

## Small pushes stay direct

Most agent pushes are a few KiB. The git Worker already keeps the first `MAX_REPLAY` = 2 MiB of the
pack in memory to retry a grant-pending call (serve.ts). A pack within that limit goes as today, inline to the engine. On a cut,
RepoService retries it from memory, so it's as safe as the R2 path without its extra round trip. Only a
pack over 2 MiB, or one with no length that grows past it, takes the R2 path. That bound is the one
setting to measure: below it, staging adds a put and a GET; above it, the client is usually the slow
side anyway.

## Subrequests, by construction

The number of parts is bounded by the push body cap, which a Worker's inbound request size already
bounds: 100 MB (`MAX_PUSH_BODY`, serve.ts, and `MAX_PUSH_BYTES`, git-receive.ts). That gives at most
`ceil(100 MB / 5 MiB)` = 20 parts.

RepoService, worst case for one push:
- the D1 lookup;
- `start`;
- `uploadPart` × 20 and `complete` (or one `put`);
- the engine (≤ 3, with retries);
- `commit`;
- hooks ≤ 2.

That's ≤ 29, a fixed number. Raising the push cap raises it linearly. Larger parts at a larger cap keep it
flat, at the price of the pool's memory (`PART_BUFFERS` × part). Pushes larger than the cap go as imports,
which the client drives part by part (imports-ops.ts, presigned PUTs).

EngineDomain still forwards step 2, but no client bytes pass through it and nothing streams for minutes.
The Container's egress makes the ranged GETs, one subrequest each, from its own invocations, as
`fetch_and_index` does now.

## What it costs

- Latency for pushes over 2 MiB: today the engine indexes while the pack arrives. Here it starts
  once the last part is in R2, then reads the pack back. For 50 MB, estimated: the R2 read back at a few hundred
  MB/s inside Cloudflare, under a second, plus a GET round trip per range. To measure before deciding:
  push.md's method, at 5, 50 and 100 MB, against today, and 20 concurrent 50 MB pushes to one
  repository, for the isolate's memory and the pool's backpressure.
- Worker CPU: the same 1 MiB slices as today (sliced.ts), plus the copies into each part.
- Code: a stored mode of `receive`, one engine route, the part writer in RepoService, and the upload
  id on the receive row. The import path already has most of it.

## What it rests on, unchecked

- A Worker deploy lets RepoService's in-flight request finish on the old version. This is documented (Workers
  "Deployment management", in-flight requests, which rev-eng checked). The exception is a runtime update, which
  gives 30 s and is rare and not ours. I haven't seen it on githost.ai.
- githost.ai's zone plan allows a 100 MB request body. The Workers limits page says the zone's plan sets this.
- The engine's index of a pack read from R2 runs at about the speed of today's index from the request, since R2's
  ranged GETs are fast inside Cloudflare. Not measured.

## Built (2026-12-16, plat-git): githost `proposal/plat-git/push-r2`

- **RepoService** (git-service.ts `received`, push-parts.ts):
  - A pack goes straight to the engine when git declares 256 KiB or less (`MAX_DIRECT`). It's held in memory for a retry, per push and outside the pool, so 40 pushes at once hold 10 MiB at most.
  - A larger pack, or one git sent chunked, is written to R2 at `packs/<key>` in 5 MiB parts drawn from the pool of 6.
  - The engine is called up to 3 times, from the held bytes or from R2. A 4xx answer isn't retried.
  - Both paths are held to the push's stall watch.
- **Who owns the upload** (rev-eng's and plat-mainfix's finding, after a first version where the Worker owned it):
  - The receive's `start` makes the upload, in RepoDomain, and records it on the receive row (packs migration 12). That adds no subrequest: the create call moves from the Worker into the DO.
  - RepoService aborts the upload when a write fails.
  - The receive's expiry aborts it when the client went away mid-pack. In that case the Worker invocation was cancelled before its own abort could run.
  - The commit takes the row.
  - docs/selfhost/deploy.md lists this upload among the owners.
- **Engine:**
  - `x-githost-stored` reads the pack from R2 and never uploads or deletes it. A stored pack's index failing fails the receive, and the retry writes the index again.
  - `ReceiveTurn` lets one receive of a key run at a time, each from a clean start. So a retry answers as the cut call would have, in direct mode too.
- **Commit:** a staged key is garbage ("not taken") unless the commit lists it, in the same transaction. A refusal's own reason is kept.
- **Tests:**
  - push-parts: the pool, an abort mid-part, a failed put, the cap, one part against several.
  - git-receive: staged and listed; staged, refused and garbaged; a cut then a retry, large and small; an abandoned upload aborted at the receive's expiry.
  - cargo: `a_stored_pack_is_received_from_r2_and_answers_the_same_when_asked_again`.
- **The first real run caught a bug the fake engine couldn't:** the R2 key needs the `packs/` prefix.

## Measured (2026-12-16, plat-git): main 8c56a7297 against the branch

The run used `tools/push-r2-bench.ts` on serve:system, on this machine (4 CPUs, 12 GB, local R2 on disk). Each push is one commit of one incompressible file, 3 pushes per size. The crowd is 20 pushes of 50 MB at once to one repository, each to its own branch. Every push succeeded on both. Wall ms per push, p50 (max):

| | main | push-r2 | change |
|---|---|---|---|
| 5 MB | 323 (387) | 348 (365) | +25 ms |
| 50 MB | 2241 (2263) | 2608 (2655) | +367 ms, +16% |
| 95 MB | 4054 (4569) | 4767 (4853) | +713 ms, +18% |
| 20 × 50 MB at once: p50 / p99 / wall | 30282 / 31106 / 31237 | 32331 / 39367 / 39760 | +7% / +27% / +27% |

These numbers are from the first version, where the Worker owned the upload. The owner change moves only the upload's create call, so the costs are the same. A re-run of single pushes after it gave 0.1 MB in 122 ms, 5 MB in 354 ms and 50 MB in 2493 ms.

**Reading.**
- The cost is the one the design named. On main, the engine indexes the pack while it arrives. On the branch, it starts only after the last part is in R2, and then reads the pack back: about 7 ms per MB here.
- The crowd's tail comes from the pool. Its 6 buffers hold back 14 of the 20 pushes at a time, which is what the memory bound costs.
- What it buys: once git has sent a push, a deploy's reset, a Container stop or a cut connection no longer loses it.
- Not measured: production R2 is a network service, not a local disk, and the engine runs as a Container, not a local process. Both paths pay R2 there (main's push uploads during the check), so I expect the gap to stay about the size of the read back.
- platform-lead accepted the cost. rev-eng: keep the pool at 6 until the live tail says otherwise.

**Cheaper options, if needed later:**
- Overlap the engine's index with the upload. R2 can't read an incomplete upload, so this needs a second stream from the Worker to the engine.
- Raise the pool to 10 buffers (50 MiB).

## The changeover outage, and the fix (2026-12-16, plat-git)

**What happened.** On the ed6b3454e deploy (21:29–21:35 UTC), every push got a 500 for about five
minutes. runner-cloud saw 43 in a row; sh-sysdog's stacks showed `uploadPart`/`completeMultipartUpload`
failing with "does not exist (10024)". There were two causes:
- githost.ai's edge drops Content-Length, so every push reached RepoService with
  `declared === null` and took the staged path, even a few KB.
- In a Durable Object changeover, new RepoService code talks to old RepoDomain code for minutes.
  The new service asked start for `staged`, the old start made no upload, and the service checked
  `uploadId !== null`, which `undefined` passed. Its parts went to an upload that didn't exist.

**The fix** (main f8a780df5, with tests by the byte at 3e0c928b0):
- **Staging is decided by the pack, not by the declared length.** RepoService reads up to
  MAX_DIRECT (256 KiB). A pack that ends there goes direct. Only a longer one asks its RepoDomain
  for an upload at `/git/receive/stage`, which makes it and records it on the receive in one
  transaction, so the expiry still owns it.
- **Both directions of the changeover hold.** A RepoDomain without the stage route answers 404,
  and the pack (prefix and rest) is piped to the engine once, as before push-via-R2. A new
  RepoDomain still makes the upload at start when an old RepoService asks with `staged`. Remove
  that once no deploy can bring the old service.
- **/git/receive's subrequests are counted honestly: 31.** That's up to 20 parts (git's 100 MB
  body over 5 MiB parts), complete or abort, D1, start, stage, the engine's 3 tries, hooks ≤2,
  and commit. main had said 6. platform-lead's call: the repo gate is a hard cap of 100 per
  invocation (1% of Workers Paid's 10,000); each route declares its fixed count with its bound.

**The lesson for any cross-object contract:**
- Every change is live against the other side's previous code for minutes at each deploy.
- A new field must default safely when absent, and a new route must have a fallback when it
  answers 404.
- Test each side against the other's old shape.

**Still to watch:** sh-cfdeploy's end check pushes through the changeover (small, and 320 KiB
chunked) on the next deploy. No deploy has yet been watched with this fix in it.

## Staging without isolate buffers: considered and dropped (2026-12-16, plat-git; platform-lead agreed)

**The question.** Does a staged push hold its pack in isolate memory, the way a clone would if it
read its pack whole?

**It doesn't.** push-parts.ts lends 5 MiB part buffers from one pool per isolate: PART_BUFFERS = 6,
so 30 MiB at most, however many pushes there are. A push waiting for a buffer stops reading its
body, and TCP's window holds git back. So a 100 MB push holds 5 MiB at a time, and 40 at once
still hold 30 MiB, plus up to 256 KiB each for a direct push held for a retry. The bound is fixed
by construction.

**Streaming the parts wouldn't remove it.** R2's uploadPart needs a known length. A
FixedLengthStream gives that for the 5 MiB parts, but the last part's length is unknown until git's
body ends, and the edge sends no Content-Length. So the tail, up to 5 MiB, would still be held.

**What staging does cost:**
- +16–18% wall time on 50–95 MB pushes (Measured, above);
- queueing on an isolate past 6 concurrent large pushes.

**If either becomes the problem,** the way out is the engine pulling the body: the Container writes
it to R2 from its own disk. The Worker must then tee git's body, so a Container restart mid-stream
can still be retried. That's a design of its own, not a tweak.

## Not in scope

Whole clones and other fetches through R2 are plat-pack's (cover-base, then built packs written to R2).
The same retry shape applies there.
