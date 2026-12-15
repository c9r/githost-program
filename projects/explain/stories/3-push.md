# Story 3 · Push

*explain-lead, 2026-12-13. Session 20261213-182401-6918d6f3, https://vizmode.ai/s/20261213-182401-6918d6f3.
First cut checked against githost main 6e96192b (v0.7.10); reworked for progressive disclosure and
re-checked against main 482d3a99; reworked after a cold viewing and re-checked against main 53cf44b6
the same day.*

Beats (15): `map` (takes up Packs' lookups; the series picture; where a push sits, what the story
shows; why it matters: the pack-list rule every writer keeps, and a push keeps for a client) ·
`outline` (the four steps as a checklist) · `request` (one POST: commands, flush, one pack; no-thin) ·
`authorize` (the credential check, drawn as the Account DO box; the Repo DO call returning the live
pack list, and why the push can ask for it up front; the R2 key; subrequests 1, 2) · `pipe` (body to the engine untouched, why, the wire
crate; 3) · `tee` (the engine box opens: staging, four live packs, stream to R2 through the Worker,
the engine's put as its own request with its own meter, no JS on those bytes, written and hashed
once) · `large` (the two conditions for streaming, why a large push usually misses them, the staged
file uploaded in parts during the check; either way the engine answers once the pack is in R2) ·
`check` (references by binary search, never older history, duplicates and tips, the engine's
answer) · `drop` (what the engine itself drops and deletes: a failed pack, an all-duplicates pack)
· `names` (the engine answers; ref names and branch-to-commit checked after the pack is in R2) ·
`cas` (one transaction, each ref compared on its own, the pack row with object and duplicate
counts and the ref tips, report-status, four subrequests, events through the outbox to the events
queue, which search hears from) · `race` (two pushes, the winner's row kept on screen, stale info,
the Worker deletes the loser's pack on the loser's meter; to different branches, the second's row
marked may-overlap) ·
`atomic` (several refs: without --atomic each stands alone and a moved ref keeps the pack; with it,
one refusal refuses all) · `adopt` (nobody tells the engine; story 1's lifecycle: while the engine is awake
the next request finds the staged pack; adoption, five live packs; sweep; if it sleeps first, the
staged copy goes and the pack, already in R2, is fetched back) · `end` (recap checklist of six,
"Next: Clone and fetch").

## Changes after the cold viewing (2026-12-13)

- `tee` no longer promises "in R2 by the time it is checked" for every push. It says so for a
  streamed push, and the new `large` beat says which case is typical: git declares a length only
  for a body under its 1 MiB `http.postBuffer`, so a larger push arrives chunked and streams only
  if the edge in front of the Worker buffered it whole; a pack over 64 MiB never does. The
  fallback is drawn: the R2 strip empties and refills from the staged file during the check, with
  a flow per part. Either way the engine answers only once the pack is in R2.
- The engine's put is drawn as its own request: a second Budget meter ("the engine's put: its own
  request", 1 / 16) under the push's ("the push request's subrequests"). `tee` says the Worker
  hands the body to R2 as a stream, with no JavaScript on those bytes, and what "hashed once" buys
  (object ids and the pack checksum from the indexing pass; the pack is never read back).
- Continuity: the key is `r7/1797…-c41a….pack`, now `packs/r7/…-c41a….pack` (story 2's `5f0c` was its large base pack).
  EngineDisk now holds four live packs (stories 1 and 2) and the adopted pack becomes the fifth;
  its frame is 3.5 tall with five rows, placed at scale 0.72. EngineDisk gained a `lost` prop for
  the lost-disk picture.
- The Account DO is drawn on first mention (gray box "Account DO · credential check", arrow from
  the Worker, the first subrequest ticks as the call is said), and removed in `pipe`.
- `map`: "every pack in R2 either came in this way or was merged by a repack from packs that did"
  (repack output doesn't come through a push). The "this story" note is larger (0.36, top left).
- Transaction rules settled against the code: each ref is compared on its own inside one
  transaction, and without --atomic a stale ref is refused while the others move; with --atomic
  one refusal refuses all (`atomic` beat, drawn with a hypothetical `dev` ref on the loser's push).
  The pack row is written only for a stored pack and only if a ref moved; an all-duplicates pack is
  never stored, so it has no row while its refs still move (`drop`).
- Who deletes a dead pack: the engine, when the pack fails (index or check) or holds only
  duplicates (`drop`); the Worker (`settle`), when the pack was stored but no ref moved (`race`,
  `atomic`). Both delete only the R2 object; the engine's staged copy of a Worker-refused pack ages
  out by sweep.
- Ref names are checked by the Worker after the engine answers, so after the pack is in R2; said
  in `names`. A refused ref is refused alone unless the push is atomic.
- The outbox line now says what it is: events are written in the same transaction, and the Repo
  DO's outbox sends them to a queue afterwards, on its own budget.
- The pack row in `cas` reads `packs + …c41a….pack · 22 obj · 0 dup`.
- `race` keeps the winner's pack row; the panel moves up and the meter moves to the bottom left;
  the meter's title becomes "the loser's request's subrequests" before it ticks to 5.
- `adopt`: the stale meter is gone; it says every request for a repository reaches the same
  engine, one container with its own disk; the disk empties and refills from R2 on "a lost disk
  loses nothing".
- `check` no longer flashes red on our (passing) pack; failure and duplicates moved to `drop`,
  drawn on a second staged strip and a ghost R2 strip.
- `end`: the checklist has six rows (the race, the adoption), each ticked as the recap says it;
  "Next: Clone and fetch" moved to the bottom left.
- Motion added per clause in `request` (the pack strip fills, larger, at scale 1.35), `pipe`
  (chunk flows; the Worker's caption becomes "body: native stream, no JS"), `tee`, `check` (the
  reference arrows draw as "point to" is said), `cas` (each row appears as it is said).

Every changed beat was filmed.

## Consistency pass (2026-12-13, against githost main a1fd06d1)

Worked from reviews/consistency-pass.md and series-facts.md (points 1, 2, 15).

- `map` opens on story 2's handoff: "Packs and their indexes ended on its lookups … A push, end to
  end, is where those lookups do their work." The false "a push is the one request that brings new
  objects in" is gone, and so is "every pack in R2 came in this way or by a repack". Why it matters
  is now the invariant for every writer: "a ref never points at an object that no listed pack
  holds"; merges and repacks write packs too, later; a push is how a client's objects come in and
  where the rule is kept for them.
- `cas` states the push's own case as the push's: "A push lists its pack only together with a ref
  it moved", then "every writer keeps that rule, and this is how a push keeps it". `end` says "the
  push's pack becomes live with them".
- `adopt` rests on story 1's lifecycle line ("As Why git is hard set out, each repository has its
  own engine, which sleeps after two idle minutes, and its disk is a cache"). "Every request
  reaches the same engine … no download" now holds only "while it is awake". The lost-disk line
  became the sleep case: the staged copy goes with the disk, the pack doesn't, because the engine
  answered only once it was in R2; the next list names it and the engine fetches and indexes it.
  `end` says the engine adopts it "still awake".
- Running example: `adopt` says "five live packs now, the four from Packs and their indexes and
  c41a" (story 2's 39,583 objects + 22 = 39,605, not said aloud).
- Trimmed what story 2 owns: `request`'s no-thin is one clause referring back ("every delta's base
  with them, as Packs and their indexes showed"); `check` drops "every live pack passed this same
  check when it arrived" and keeps "it never walks older history".
- Kept: the Account DO box (`authorize`) and the outbox line (`cas`), which story 3 needs.

Filmed: map, request, check, cas, adopt, end. No checker warnings.

Sources added: ENGINE_IDLE_MS, 2 minutes by default, container.ts:43, plans/plans-config.ts:173-176;
the disk under /data is disposable, crates/engine/Dockerfile:15-16; a key with no marker is fetched
and indexed on the next call, `ensure_packs`, main.rs:599-614; the engine answers only after the
pack is in R2, main.rs:1150-1179. The outbox's events queue is now sharded by tenant
(a1fd06d1); "sends them on to a queue" still holds. git.ts and main.rs are unchanged since 53cf44b6.

## Consistency pass, round 2 (2026-12-13, against githost main e6ba6b6b)

Worked from reviews/consistency-pass.md "Round 2" and series-facts.md points 3, 7, 9.

- `authorize`: "one subrequest of sixteen: githost's own cap on a Worker request, far under
  Cloudflare's". A new line says why the authorize call also returns the pack list: "A push always
  needs that list, and the Worker knows it is a push before it reads the body, so it asks up front.
  The push's second Repo DO call is the ref update, at the end." The Worker's key caption is
  `key packs/r7/…-c41a….pack`.
- `tee`: the engine's put has "its own sixteen subrequests under githost's cap"; R2's key caption is
  `packs/r7/…-c41a….pack`.
- `large`: a new line, "However it arrives, a push has a ceiling: Cloudflare admits a request body
  of at most 100 megabytes on its Free and Pro plans, and more on larger zone plans"; the
  conditions panel gains "any push: body ≤ 100 MB on Free and Pro (larger zone plans admit more)".
- `cas`: the pack row is `pack list + packs/r7/…-c41a….pack`, `22 obj · 0 dup`, and gains
  `tips: main 7f3e…` as the line says "and the ref tips as they stand after it, which Clone and
  fetch reads" (the design's tips record, program PLAN.md:88; story 4's `tips` beat uses it). The
  rows' gaps are tighter so the two-line row clears the Worker in `race` and `atomic`. The outbox
  line now ends "sends them on to the events queue … ; it is how search hears of a push, in The
  engine's other work."
- `race`: a new closing line, "Had they pushed different branches, both would move. But the second
  was checked against a pack list without the first's pack, so the Repo DO marks its row with at
  least one duplicate: the two packs may hold the same objects", with a yellow note (`overlap`)
  that `atomic` removes at its start. Moved out of "Left out on purpose".
- `map`, `end`: R2's caption is "one object per pack".
- Left: the word "overlap" itself and the streaming rule stay story 4's; story 3 says only "may
  hold the same objects". The Budget meter's "/ 16" stays as drawn.

Filmed: map, authorize, tee, large, cas, race, atomic, end. No checker warnings.

Sources added: `MAX_REQUEST_BODY` = 100,000,000, "Incoming Worker request bodies (Free and Pro
zone plans)", enforced at the edge in production: apps/gateway/src/limits.ts:1-7; series-facts 9.
The authorizing call carries `pushStart` (`auth.also?.push`), git.ts:341-346; why, series-facts 7.
Sixteen is githost's (`budget.ts`, ARCHITECTURE.md:243-245; ceilings.ts `EngineEgress: 16`).
`insertPack` raises `duplicates` to at least 1 when a pack not in `known` (the engine's snapshot,
`state.packs`, git.ts:511) is listed: repo.ts:2846-2886. Tips per pack are the design (PLAN.md:88);
the code on main records no tips with a pack, and the engine's answer carries them (git.ts:258,
523).

## Claims and sources (main 53cf44b6)

- A push is one POST: command list (old, new, ref), flush, one pack: git's protocol; the engine
  reads it (`read_commands`; `x-githost-parse: 1`, apps/gateway/src/git.ts:366).
- githost advertises no-thin and atomic: git.ts:51-55 (`RECEIVE_CAPS`); ARCHITECTURE.md:195.
- The credential check is one call to the caller's Account DO (`verify`), beside the Repo DO's
  `access`, which for receive-pack also returns the live pack list: ARCHITECTURE.md:163, 189;
  git.ts:339-349 (`auth.also?.push`).
- The key is named before the engine call: git.ts:355.
- The body goes to the engine untouched, list and key in headers: git.ts:358-382; why:
  git.ts:314-316. A declared length is enforced by the runtime; only a chunked body gets the JS
  counting cap, in strict mode: git.ts:329-336.
- Staging: `<repo>/staging/<key>`, read by no fetch: crates/engine/src/main.rs:377-382, 976-977.
- Streaming needs a declared length and a pack ≤ PART (64 MiB): main.rs:979-982, 500-502; the tee
  and the channel-fed put: main.rs:983-1006, 1242-1279. Otherwise the staged file is uploaded during
  the check: main.rs:1024-1033; in one put or 64 MiB multipart parts, one request each:
  main.rs:506-573. The upload is joined before the engine answers: main.rs:1147-1179.
- "Written once and hashed once, while it arrives": main.rs:974-975 (indexing straight from the
  request).
- git sends a body larger than `http.postBuffer` (default 1 MiB) with `Transfer-Encoding: chunked`:
  `man git-config`, http.postBuffer. Whether a chunked push reaches the Worker with a length
  depends on the edge's body buffering: docs/selfhost/deploy.md:78-89 (the local front buffers and
  adds a `Content-Length`).
- The engine's R2 calls are requests to `/internal/packs`, one R2 call each, at most PART bytes:
  apps/gateway/src/internal.ts:26-37; in production through `EngineEgress`, its own invocation with
  a ceiling of 16: apps/gateway/src/container.ts:7-9, 246-255; ceilings.ts:25; ARCHITECTURE.md:256,
  280. The put hands `req.body` to `env.PACKS.put` (no JS per chunk): internal.ts:98-102.
- Check: references looked up in the new .idx, then each live .idx (binary search); never older
  history: main.rs:945-948, 1055-1064; duplicates are the new pack's objects found in live
  indexes: main.rs:1065-1068; tips with their kind: main.rs:1076-1107.
- The engine drops and deletes: a pack that fails indexing (main.rs:1007-1017) or the check
  (main.rs:1204-1208), and a pack with no new object (`duplicates < num_objects` fails,
  main.rs:1169, 1193-1203), via `discard_upload` / `delete_object` (main.rs:1212-1226). git prints
  `unpack <error>`: git.ts:451-455. An all-duplicates pack returns `stored: false`, so `pack` is
  undefined and the refs still go to the CAS: git.ts:503-514.
- Ref names and branch-to-commit are checked after the engine answers: git.ts:534-544; a refused
  ref is refused alone (`results`), unless atomic: git.ts:585-595.
- One Repo DO call, `push` → `updateNow`: one `transactionSync`, each ref compared on its own
  (repo.ts:3170-3191, stale info at 3178-3181); with atomic and any refusal, nothing applies
  (repo.ts:3202-3210); otherwise the matching ones apply. The pack row (key, objects, bytes,
  duplicates) is inserted in the same transaction only if a stored pack came and at least one
  update applied (repo.ts:3211-3223).
- The Worker deletes a stored pack no ref (or review) kept: `settle`, git.ts:515-521, called at
  575, 587, 601, 637, 756. Subrequests: Account 1 + Repo 2 + engine 1 = 4, + 1 R2 delete if
  refused: ARCHITECTURE.md:248.
- Events are written in the transaction and sent by the Repo DO's outbox to the `events` queue:
  repo.ts:440-448.
- Nobody tells the engine; a later list naming the key adopts the staged pack: main.rs:377-415,
  596-609; unnamed stages are swept after an hour by a later receive: main.rs:417-445, 952.
- Every request for a repository reaches the same engine: one Engine DO and container per
  repository (`getByName(repo)`): container.ts:1-5; ARCHITECTURE.md:280, 292. Its disk lasts only
  while the container is awake (2 idle minutes, container.ts:43): series-facts point 1. The disk can be
  rebuilt from R2 at any time; a key with no marker is fetched and indexed: ARCHITECTURE.md:280;
  main.rs:476-483, 599-609.

## Illustrative, and marked so

- The ids (a1c0…, 7f3e…, 9b2d…, 3e8a…), the key's `c41a`, and the engine's answer ("(example)":
  22 objects, 0 duplicates) are made up. The `dev` ref in `atomic` is hypothetical, and said so
  ("Had the loser also created a branch").
- Four live packs before the push, five after, as in stories 1 and 2.

## Left out on purpose

Branch protection (protect.rs), push hooks, overlap lines, provenance trailers, plans and storage
admission, the per-class object cap (`PushTooLarge`), imports over 100 MB, refs/for review pushes
(they also keep a pack, git.ts:680-694), a failed streamed put retried from the staged file
(main.rs:1157-1164). Each is true and a detour from the one idea.


## Keys and tips (explain-lead, after round 2)

cas's pack-list row reads `r7/…-c41a….pack`, the pack list's key; R2's caption keeps
`packs/r7/…-c41a….pack`, the object. The tips in the row are said as the design ("by design"),
since main doesn't record them with a pack (program PLAN.md:88).

## Third whole-series viewing, fixes

- `end`: "So a push is four steps" while the checklist shows six. Now "So a push is four steps,
  then a race it can lose and what happens afterwards, all built so that nothing points to a pack
  until it has been checked": four steps plus the race and adoption, the checklist's six. Filmed.
- `cas`: the outbox line ("sends them on to the events queue … how search hears of a push") is true
  as it stands (repo.ts outbox → `githost-events`; events/queue.ts router → `githost-search` for a
  push that moves the default branch), so it stays; story 7's search beat now names the router.
