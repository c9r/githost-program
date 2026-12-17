# A clone's bytes go through R2, never through a Durable Object

plat-git, 2026-12-16. The owner is plat-git. The engine half is eng-flight's, and the RepoService/planFetch half is plat-d1's. rev-eng reviews. This builds on eng-flight's and plat-d1's inputs and on rev-eng's five constraints, all from 2026-12-16 and all as messages.

## Why

runner-cloud's deploy-cut proof, case (a), was a Workers-only deploy with the engine image kept. At the DO changeover (20:34:54–55, about 294 s after the upload), every engine-built clone in flight was cut: "the pack was cut short (Container port connection closed unexpectedly)". The container lived on. What closed was the old EngineDomain instance's connection to it, which the response was flowing through. A 50 MB push across the same moment survived.

`/busy` and stale-idle can't help: they keep the container alive, but the cut is in the DO. So the rule is that **a DO never carries a response body.** The DO coordinates; R2 carries the bytes. The Worker already streams stored packs and covers from R2 this way, and a clone's pack joins them.

## Shape

1. **The head.** The Worker sends its fetch call through RepoService and EngineDomain to the engine's upload-pack, as today. The engine admits it (flight::begin, or busy/too-large as today, before any byte) and answers at once with:
   - the protocol head: acks, shallow-info, and the `packfile` line, which upload_pack knows before the pack is built;
   - `x-githost-flight: <hash>` and the part plan.

   The response ends there, so it is short and bounded (≤ 64 KiB). The Worker reads it whole before it writes anything to git, so **if the head call is cut, the Worker retries it** (up to 2 times): nothing has reached the client yet. The engine's answer for a flight it already has is the same answer with the same key, so a retry joins the build rather than starting another.
2. **The build** writes the pack to the flight file, as single-flight does today. A part writer in the engine tails the file, the way a reader does, and stores each part as its own complete object once that part's bytes are in the file. The part is streamed from the file by range, with its length known, so it needs no buffer. Multipart is no use here: an upload can't be read until it completes. The build never waits on R2, and its permit is released when the build ends.
3. **The follow.** The Worker writes the head to git, then for each part n:
   - it waits until the follow stream (below) says n is stored;
   - it GETs the part from R2;
   - it checks the part's length against the plan;
   - it frames the part into side-band 1, with the framer the stored-pack path already uses.

   While it waits, it sends git a keepalive on band 2 every 5 s (`0005\x02`, or the latest progress line the follow stream carried), so neither git nor anything in between gives up while a big repository counts objects.
4. **The end.** The last part carries the pack's total length and its trailer in its R2 metadata. The Worker checks that the bytes it relayed add up to the total, then sends `0000`.

   A part that is short, missing or failed, a wait past the cap, or a flight the engine no longer knows all end the same way: git's band-3 error, "githost: the pack was cut short (…); fetch again" (protocol.ts `cutShort`, already there). **Never a silently short pack.**

## The wait, and its bound (rev-eng 1)

This section was revised the same day. plat-d1 found the binding limit, citing the Service bindings docs, Limits: "A single request has a maximum of 32 Worker invocations, and each call to a Service binding counts towards this limit." My first version made one RepoService call per wait, up to about 77 in one request, and a large clone would have died at about the 30th wait. So the wait is **one streamed control call**, not a call per part.

- The git Worker opens `follow(hash, from)` once, through RepoService → EngineDomain → the engine's `GET /flight/<hash>?follow&from=n`.
- The engine streams small NDJSON events from its own flight registry, not from DO memory:
  - `{stored: n}`;
  - `{progress: "…"}`;
  - `{done, total}`;
  - `{failed}`;
  - a keepalive every 5 s.

  The stream carries part numbers, a few hundred bytes a minute. Bytes git reads never go through it.
- **A cut** (DO reset, deploy, container stop): the Worker reopens it from the next part it hasn't seen stored, at most **FOLLOW_REOPENS = 4** times. Nothing is lost, because the registry says what's stored. The bytes already sent to git stand.
- **The last resort**, before the band-3 error: when the engine no longer knows the flight, the Worker HEADs part n in R2 itself. It does that at most **8** times, a few seconds apart. That covers a flight whose build finished just before the engine restarted.
- **FOLLOW_CAP = 10 min** for one build, which matches the follower's grant TTL. Past it, the band-3 error. (rev-eng: say so if a 1.3 GB clone has been seen to build longer.)
- **The DO carries a long stream again**, but a control stream, reopened from a known position, never a body git is reading. The principle holds: a reset costs a reopen, never a clone.

Worst case, per Worker request that streams a clone:

| | invocations (≤ 32) | subrequests |
|---|---|---|
| head: 1 + 2 retries | 3 | 3 |
| follow: 1 + 4 reopens | 5 | 5 |
| R2 GETs: one per part, ≤ P_MAX = 40 | (none) | 40 |
| last-resort R2 HEADs | (none) | 8 |
| **in all** | **8** | **56** |

A DO stub call from RepoService may count as one more invocation in the chain. If it does, the invocations are 16, still within 32; plat-d1 is checking. These go into `tests/api/budget.ts` as the follow's own entry, beside planFetch's concat path, which is unchanged. Both limits get a line there: invocations against 32, and subrequests.

## Parts (rev-eng 2, platform-lead's first byte)

- **Part 0 is small: 1 MiB.** The first pack byte reaches git once 1 MiB is built and stored, not a 40 MiB part. Before that, git has the head and keepalives.
- **The rest:** P − 1 = 31 parts of `max(8 MiB, ceil((estimate − 1 MiB) ÷ 31))`. The estimate is the flight's `Plan.bytes`, which plat-d1's plan already sends.
- **A pack bigger than its estimate:** once the planned parts are used, the part size doubles for each further part. That's a few more parts in the worst case, not an unbounded number: an estimate 16× low adds 4 parts. Part count is capped at **P_MAX = 40**, and **every part at 64 MiB**, the engine's gateway `PART` (see Settled, 1). So a followed pack is at most 2.5 GiB. The table above already counts P_MAX.
- **A pack smaller than part 0:** the commonest case, an agent's fetch with haves. The follow's first event carries its bytes **inline** (≤ 1 MiB) when the build ended within part 0, so a small fetch costs 2 calls and no R2 at all. The DO carries those bytes, but only in an event the Worker can have again by reopening: it writes them to git only once the event is whole, and the engine keeps them until the flight lingers out.

## Keys, grants and I3 (rev-eng 3)

- **Layout:** `flights/<repo>/<hash>/<n>`. The top-level `flights/` prefix is what lets one R2 lifecycle rule cover every flight. I chose it over `<repo>/flights/…` for that reason: a lifecycle prefix can't sit under a variable segment.
- **The hash** is eng-flight's single-flight key: repository, view packs, wants, and the capabilities that change the bytes (thin-pack, ofs-delta, include-tag, filter). A one-reader build uses its own unique id instead.
- **Who serves the bytes checks the key.** The Worker reads parts with the `env.packs` binding, never through the engine's gateway. It reads only `flights/<this request's repo>/<the hash the head answered>/`: the repository comes from the request's own verified grant, and the hash from the head that same grant fetched. Another repository's request has a different `<repo>` segment, so it can't name these keys even if it derives the hash.
- **The engine's writes:** reader egress (reader-egress.ts `readerMay`) adds PUT for `flights/<grant's repo>/` only, and never under `packs/`. A reader still writes nothing a repository lists.

## Garbage (rev-eng 5)

- **The owner** is the engine. After a flight ends, its parts linger for FOLLOW_CAP, since a follower may still be reading them. They're deleted when that linger passes, or when the repository's newer flight settles (flight.rs `settle`), whichever is later. The local flight file goes as soon as every part is stored.
- **The backstop:** an R2 lifecycle rule on `flights/` deletes objects after 1 day. It goes in deploy.md's owner list as a backstop, as with multipart uploads.
- **A failed build** writes a `failed` marker part, so followers stop at once instead of timing out.
- **The orphan sweep skips `flights/` on purpose.** orphans-ops.ts `isPackOf` already matches only `<repo>/<id>.pack`, and a flight is under neither the repository's prefix nor `packs/`. A flight is never named by a Repo row, so the sweep would only re-learn what the lifecycle rule already handles. A test should say so.
- **A deleted repository's purge** also removes `flights/<repo>/`, one list-and-delete in the engine's bounded paging. Otherwise the lifecycle rule handles it within a day.

## One path for every engine-built pack

eng-flight and platform-lead agree, and so do I. A build that isn't shared (haves, shallow, filter, judged) is a flight with one reader, under its own unique id. The inline small-pack case keeps those cheap. The direct stream, from the engine through the DO to the Worker, goes away, and with it the cut.

## What a reset still cuts

- **The container stopping mid-build:** the parts already stored stay. The next wait finds the flight unknown and no `done` part, and ends with the band-3 error, as today. `/busy` and stale-idle make that rare. Resuming from the stored parts is possible later (a new build's bytes are the same only if the pack is deterministic, which gix's isn't promised to be), but it isn't in scope.
- **The Worker itself:** a Worker in flight keeps its version across a deploy (documented), and nothing else holds the response.

## Settled with rev-eng (2026-12-16)

rev-eng agreed with the revised design and asked for five things before building. Here is how each is settled.

1. **Part size has a ceiling: 64 MiB,** the engine's gateway `PART` (main.rs, "Most bytes one request to the gateway carries"). A Worker request body has its own cap. So a followed pack is at most **P_MAX × 64 MiB = 2.5 GiB**.
   - **At the head:** an estimate past that refuses with git's ERR, "githost: this repository's pack is larger than githost can send in one clone (2.5 GiB); …".
   - **At the 40th part:** if the pack outgrows the limit anyway, the engine writes the failed marker with that reason, and the Worker ends with band 3 and the same words.
   - The program's repository is 1.3 GB today. **The lever is P_MAX:** each part is one R2 GET, so 100 parts (6.4 GiB) is still a fixed 116 subrequests. Raise it when a repository needs it; the design doesn't change.
2. **Nothing reaches git while the head waits for admission.** flight::begin can hold the head for up to WAIT_CAP = 120 s, and in v2 nothing, not even band 2, may come before the `packfile` section.
   - **The Worker returns its Response at once:** 200, `application/x-git-upload-pack-result`, with a body that stays empty until the head arrives. So no edge timeout waits on response headers.
   - **A refusal after that** (busy, too large, the gate) is git's `ERR` pkt-line in the body, which v2 allows before any section. The internal statuses that drive reader spill and last-choice routing (503 `reader-busy`, 507) are RepoService's and the Worker's own, and don't change.
   - **Unchecked:** whether anything at the edge closes a response body idle for 120 s. That can't be seen locally. runner-cloud's proof should hold a head for 110 s on githost.ai, and a vitest test holds one 110 s in fake time.
3. **The Worker streams each part, never buffers it.**
   - It checks a part's length from the GET's `size` before relaying it, and counts relayed bytes against that size as it goes.
   - It **prefetches** part n+1: the GET starts as soon as the follow says n+1 is stored, while n relays. The unread body waits under backpressure, so the memory is two streams, not two parts.
4. **FOLLOW_CAP counts from the head's answer,** not from the request's start, so the gate's wait doesn't eat into it. rev-eng's cold whole clone of program was 426 s before stored-fill. With stored-fill, the fill is about 6 s. Re-measure after the deploy that carries stored-fill, before choosing to keep 10 min.
5. **Who shares a flight:** only a request whose bytes depend on nothing but (repository, view packs, wants, the byte-changing capabilities). Each of these takes a unique id and is followed by its one request alone:
   - a judged grant (path-restricted, pathgrant.rs);
   - a borrowed grant (a fork reading its network's packs under another repository's grant);
   - a fetch with haves;
   - a shallow or deepen request;
   - a filter.

   These are eng-flight's rules already. A shared flight's bytes are read under another request's grant, so I3 holds only if every joiner could have built the same bytes itself. **Reader egress PUT** checks the key's shape, not just the prefix: `flights/<grant's repo>/<hash>/<n>`, with `<hash>` 64 hex characters, and `<n>` either an integer below P_MAX or `failed`.

## Assumptions not checked

- Each service-binding call counts toward the caller's subrequests, and the chain allows 32 invocations (docs, found by plat-d1). Unchecked: whether a DO stub call counts as an invocation too. The table allows for it.
- A Container's PUT through the gateway can stream a part from a file with its length known, without buffering it.
- R2 reads after writes are strongly consistent, so a part reported stored can be read at once. That's documented.
- Building 1.3 GB takes under 10 min. Today's largest clone measured is the bound to check.

## Order

1. **eng-flight:**
   - the part writer tailing the flight;
   - the head-only answer;
   - `/flight/<hash>` with the wait;
   - the failed marker;
   - the linger delete;
   - reader egress PUT under `flights/<repo>/`.
2. **plat-d1:**
   - RepoService `wait`;
   - planFetch's follow, with its entry in budget.ts;
   - purge of `flights/<repo>/`.
3. **plat-git:**
   - the git Worker's follow loop: keepalives, length checks, band 3, and the retries of head and wait;
   - the lifecycle rule in the deploy;
   - deploy.md;
   - a test that cuts the DO mid-follow and sees the clone complete.

## Built (2026-12-16 night, plat-git): the RepoService half

- **`proposal/plat-git/clone-follow`**, passed by rev-eng and queued in land.ts:
  - **apps/repo/src/git/follow.ts:** the follow loop. One streamed follow call, opened again from the first part not seen stored after a cut or 20 s of silence. Part GETs are prefetched and streamed, each length is checked against the plan, and the total and trailer are checked at the end. Once the engine forgets a flight, the next part's own GET is the look.
  - **git-service.ts:**
    - `answerAfter` sends an empty progress line before the build, so git's Worker answers git at once.
    - A build that fails after that is an error line, which git sees as ERR.
    - `build` retries a cut head with the held request. The spill and the retries together are at most HEAD_CALLS.
  - **The DO side:** `POST /flight/follow` on EngineDomain and EngineReader, and `UploadPackHead.follow` → `x-githost-follow`.
  - **git-table:** `/git/fetch` is `2 + FOLLOW_SUBREQUESTS` (plat-d1's `@githost/engine/flights`).
- **`proposal/plat-git/follow-bound`**, after it:
  - every part GET is counted, and a broken flight ends at PARTS_MAX + PART_LOOKS (rev-eng's nit, platform-lead's call);
  - a short part that isn't the last ends the follow at once;
  - the DO fix below.
- **End to end, merged with eng-flight/3 on serve:system, real git:**
  - **The first run failed every engine-built clone.** The DO's follow route passed the framed body's remainder to `new Response()`, and workerd refuses a stream that has already been read from. **Unit tests couldn't see it:** only the runtime does. The fix reads the ask by hand.
  - The failure itself showed the after-`packfile` path working with real git: band 3 "cut short … fetch again", git exit 128.
  - **After the fix**, every clone is byte-identical and `fsck --strict` clean:

    | clone | path | time |
    |---|---|---|
    | 0.1 MB full | stored packs | 130 ms |
    | 0.1 MB depth 1 | flight, inline | 120 ms |
    | 20 MB full | stored packs | 424 ms |
    | 20 MB depth 1 | flight, R2 parts | 715 ms |

- **Still to do:**
  - real git seeing ERR before `packfile`;
  - a DO cut mid-follow on githost.ai (runner-cloud's proof);
  - plat-pack's fallback for a waiting clone, on top of clone-follow;
  - plat-d1's reader admission held until the flight ends;
  - eng-flight cancelling an unopened flight after about 30 s.
