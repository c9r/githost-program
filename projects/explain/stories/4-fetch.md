# Story 4 · Clone and fetch

*explain-fetch, 2026-12-13. Session 20261213-182849-73e2a7e9, https://vizmode.ai/s/20261213-182849-73e2a7e9.
Checked against githost main 6e96192b (v0.7.10).*

Beats: ask, concat, valid, budget (scene "Two ways to answer a fetch"); negotiate, count (scene
"The engine fetch"); copy (scene "Copying entries"). Components: PackStream (stored packs streamed
as one), History (a commit line: haves, walk, shallow cut, counted objects, filter, tag),
CopyPack (the engine copying entries into a new pack); Budget and palette from story 1.

## Claims and sources

**ask: the routing decision**
- A fetch is answered with one pack: git protocol; both paths end in one pack (streamPacks,
  enginePack in apps/gateway/src/git.ts).
- The Worker routes from the request: `done`, no `have`, no `shallow`, `deepen` or `filter` may
  stream; anything else goes to the engine: git.ts uploadPack (the `if (parsed.done && …)` block,
  ~l.186). The Code panel is that block abridged (`parsed.` dropped, the `packs.length > 0` and
  `objects < 2 ** 32` conditions left out).
- Streams only with ≤ 8 packs (MAX_STREAM_PACKS, packstore.ts) and every pack `duplicates === 0`:
  git.ts ~l.198; ARCHITECTURE.md "Fetch (upload-pack)".

**concat: PackConcat**
- A pack is a 12-byte header, entries, a 20-byte SHA-1 trailer: crates/wire/src/lib.rs
  pack_header (`PACK`, version 2, count) and the PackConcat doc comment.
- One ranged R2 get per pack from byte 12 for `bytes - 32`: git.ts streamPacks
  `readPack(env, p.key, 12, p.bytes - 32)`; packstore.ts readPack (one `get` with `range`).
- A new header with the summed count first: git.ts (`objects = packs.reduce(…)`,
  `new PackConcat(objects)`), wire `PackConcat::new` returns `pack_header(objects)` and hashes it.
- Entries pass untouched while PackConcat hashes them; the hash is the trailer: wire
  `update`/`finish`; streamPacks calls `concat.update(value)` then enqueues the same bytes.
- PackConcat is Rust in crates/wire compiled to wasm: `wire_concat_new/update/finish` under
  `#[cfg(target_arch = "wasm32")]`.
- Nothing inflated; 1 MiB slices (SLICE, readAtLeast); side-band-64k framing (max 65515 =
  SIDEBAND_64K_MAX; `side-band` 995; none 0); memory flat: packstore.ts, git.ts, ARCHITECTURE.md
  "Fetch".

**valid: why concatenation is valid**
- OFS_DELTA bases are a relative offset back within the same pack; REF_DELTA by id: git pack
  format; "OFS_DELTA offsets are relative" (wire doc comment, ARCHITECTURE.md "Fetch").
- Pushes advertise `no-thin`, so every stored pack is self-contained given the packs before it:
  ARCHITECTURE.md "Push" (last paragraph). Packs stream in pack-list order, oldest first
  (repo.ts packList; repackPlan doc "oldest first").
- Invariant "the streamed path never emits an object twice"; a pack that may overlap
  (`duplicates > 0`, counted by the engine at receive or marked by the DO when a pack was recorded
  after the engine's snapshot) sends the clone to the engine, which writes each object once:
  ARCHITECTURE.md "Fetch" and "Push" step 3; engine receive() counts duplicates (main.rs ~l.912).

**budget: subrequests and memory**
- Streamed clone = Account 1 (credential) + Repo 2 (authorize; pack list) + one R2 get per pack,
  made as that pack starts streaming: ARCHITECTURE.md per-path table; the get happens inside
  readPack's first pull. Measured header 3 on a local serve (ARCHITECTURE.md, 2026-12-12).
- 4 packs → 7; at 8 packs → 11 of 16.
- "Three fixed calls plus thirteen gets would spend all sixteen": arithmetic on today's fixed 3.
  **Note:** the scale-line notebook says "4 fixed calls + 12 R2 gets = 16"; it was written at
  c80defcd, when the clone's header read 4 (break table). On main the header reads 3, so I used 3
  and 13. Either way 8 leaves headroom and can't grow with the repository.
- Repack keeps ≤ 8 packs; past 8, clones go to the engine: ARCHITECTURE.md "Repack", git.ts
  comment "past that a repack is due and the engine serves the clone".
- 5.4 GB clone of five packs streamed, the Worker holding one 1 MiB slice: scale-line notebook,
  shape (a5) (5.37 GB, 5 packs × 1.07 GB) and "Clone memory: Worker or runtime?" (Worker's own
  memory O(1 MiB); the local growth was miniflare's R2).

**negotiate: the engine's negotiation and walk**
- Engine serves incremental fetches, shallow and partial clones, and clones the stream refuses:
  git.ts (everything past the stream branch calls engineFetch).
- Stateless: one round per request, answered from the request alone (main.rs upload_pack doc:
  "Serve one stateless upload-pack round"); in git's stateless-rpc each request repeats the haves
  already known common and adds the next batch (plat-git's correction; narration changed).
- Common = haves the engine holds (`parse_oids(&parsed.haves).filter(|id| db.exists(id))`);
  unknown haves are ignored.
- v0 multi_ack_detailed: `ACK <id> common` per common; after `done`, `ACK <last>` (or NAK); v2:
  `acknowledgments`, `ACK`s, `ready` (or NAK), then `packfile`: main.rs upload_pack.
- Walk from the wants with common commits hidden (`traverse::commit::Simple…hide(hidden)`, only
  commits hidden): main.rs write_pack.

**count: shallow, counting, filters, tags**
- deepen N (generations from the wants), deepen-since (commit time ≥ t), deepen-relative (N past
  the client's shallow commits): main.rs Deepen, shallow_walk.
- `shallow`/`unshallow` lines in v0; `shallow-info` section in v2: upload_pack.
- gix-pack counting: boundary commits (and wanted trees) with TreeContents, other commits with
  TreeAdditionsComparedToAncestor, tags/blobs AsIs: write_pack, count().
- Filters blob:none, blob:limit=<n>[kmg], tree:0 (commits and tags only); explicitly wanted
  objects always kept: parse_filter, write_pack.
- include-tag adds annotated tags whose peeled target is among the counted objects:
  write_pack (`seen.contains(peeled)`), tags from `x-githost-tags`.

**copy: writing, storing, streaming**
- Entries copied from stored packs (`Mode::PackCopyAndBaseObjects`, `allow_thin_pack: false`), a
  delta whose base isn't in the set sent as its base object: main.rs write_counts.
- Pack not in the engine's response (bounded bodies): stored in R2 under
  `<repo>/fetch-<id>.pack` (under `tmp/`, packstore.ts packKey), single put or multipart; the
  response is the protocol lines plus `x-githost-pack-key`, `-pack-bytes`, `-sideband`:
  upload_pack; ARCHITECTURE.md "Fetch". The engine first writes it to its own disk (tmp file).
- The Worker sends the lines, streams with one get in side-band frames, deletes at the end or on
  cancel: git.ts enginePack.
- Engine fetch = Account 1 + Repo 2 (authorize; fetch state) + engine 1 + get 1 + delete 1 = 6:
  ARCHITECTURE.md per-path table.
- Not yet: deepen-not, other filters, push-aligned incremental fetches in the Worker:
  ARCHITECTURE.md "Fetch" "Not yet". Any fetch with haves goes to the engine (git.ts condition).

## Left out on purpose

v2 `ls-refs` (answered by the gateway itself), `allow-tip/reachable-sha1-in-want`, the v0 request
with no negotiation section (deepen-only probe), the `objects < 2^32` guard, the R2 lifecycle rule
for `fetch-` keys, CI's internal fetch path (ci/internal.ts), frozen packs (story 5).

## Unsure

- Resolved: explain-lead confirmed 3 fixed calls in uploadPack; plat-git confirmed the budget and
  the v0/v2 panels and corrected the stateless-rpc wording (applied).

## Review (2026-12-13)

plat-git and lead reviewed. Applied: the negotiate line now says each request "repeats what's
known common and adds the next haves" (plat-git); R2's caption in copy reads "deleted after
streaming" (lead). Also fixed a History bug where the tip's walk ring showed before the walk.
Final.

## Revised to explain the architecture (explain-lead, 2026-12-13)

The owner asked that the series explain the design, with no implementation status. The ask beat
now explains Worker-streamed incremental fetches that line up with a push as part of the design
(program PLAN.md, "Incremental fetches aligned to push boundaries are streamed too": each pack
records the ref tips after it landed; a client that `have`s every tip as of push k gets packs
k+1..n), and its panel shows the routing rule rather than gateway code. The count beat explains
deepen-not, tree:depth, object:type and combine with the rest. The copy beat's list of unbuilt
pieces is gone. Implementation status is tracked in platform's issues, not here.
