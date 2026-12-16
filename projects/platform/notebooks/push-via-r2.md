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

## Not in scope

Whole clones and other fetches through R2 are plat-pack's (cover-base, then built packs written to R2).
The same retry shape applies there.
