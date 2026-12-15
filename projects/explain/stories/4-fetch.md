# Story 4 · Clone and fetch

*explain-fetch, 2026-12-13. Session 20261213-182849-73e2a7e9, https://vizmode.ai/s/20261213-182849-73e2a7e9.
Checked against githost main 6e96192b (v0.7.10).*

Beats (since the progressive-disclosure rework, below): map, route (scene "Clone and fetch");
stored, skip, header, hash, valid, overlap, tips, since, budget (scene "Streaming stored packs");
handoff (scene "The engine's path"); negotiate, shallow, objects, filter (scene "The engine
fetch"); copy, deliver (scene "Copying entries"); recap (scene "Clone and fetch"). Components:
PackStream (stored packs streamed as one; `from` streams only packs from index k on), History (a
commit line: haves, walk, shallow cut, counted objects, filter, tag), CopyPack (the engine copying
entries into a new pack); Budget and palette from story 1. The claims below the rework section
were made for the first cut; the rework section says which changed.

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

## Reworked for progressive disclosure (explain-fetch, 2026-12-13, githost main 482d3a99)

The owner asked for progressive disclosure; stories 1 and 2 set the pattern. Nineteen beats,
whole to parts and back:

- **map** (new): the series picture copied from story 2's map (client, Worker, Repo DO, R2,
  engine; Worker↔R2 and Worker↔engine double, no engine↔R2 line). Says where the story sits (a
  request in, one pack out), the two ways ("streamed, unopened" / "a new pack"), and why it
  matters (a clone is the largest thing a host sends; fixed subrequests, flat memory).
- **route** (new, replaces ask): the Worker's choice as a panel revealed line by line as said
  (full clone; haves hold push k's tips → packs k+1…n; ≤ 8 packs, no overlap; else the engine).
  Defines k in the narration.
- **stored** (new): the four stored packs as story 2's example rows (39,134 + 412 + 31 + 6 =
  39,583, "example rows, not to scale"), each header · entries · trailer.
- **skip**, **header**, **hash** (were one beat, concat): ranged gets skip old header and
  trailer; one new header, count = 39,583; entries pass while PackConcat hashes; hash is the
  trailer. The output lane is labelled as the Worker's, with an arrow to the client.
- **valid**: OFS_DELTA offsets relative; **corrected**: REF_DELTA's base is *in the same pack*
  (no-thin), not "in an earlier pack" as the first cut drew it. That contradicted story 2 ("every
  base sits in the same pack") and the engine, which indexes each pushed pack with no outside
  objects. Ends on the line story 1 hands over: self-contained packs and relative offsets.
- **overlap** (split from valid): why an object can be in two packs (a push carrying objects the
  repository already holds, or two pushes landing together), who marks it, the clone goes to the
  engine until a repack clears it.
- **tips**, **since** (new; story 1's second question): each pack's tips recorded as it landed
  (example tips A–E); a client whose haves include every tip as of pack 2 gets packs 3–4, same
  mechanism (count 31 + 6 = 37). Valid because each pack carries its own delta bases and what
  their commits and trees point back to is reachable from the client's tips. A repack merges the
  boundaries inside a merged pack away, so a client whose last fetch falls inside one goes to the
  engine.
- **budget**: as before, now with "never more than eleven" and "with room to spare"; memory line
  absorbs the 1 MiB slices / side-band-64k sentence from concat.
- **handoff** (new): back to the system picture; what goes to the engine; one call; the engine's
  steps listed (negotiate · walk · count · write).
- **negotiate**: first line now sets up the example (want c9, have c5) instead of repeating the
  routing.
- **shallow**, **objects**, **filter** (were one beat, count): same words, one change each.
- **copy**, **deliver** (were one beat, copy): **corrected** the picture: the engine's put now
  goes through the Worker to R2 (the first cut drew engine → R2 directly). The six subrequests
  are named.
- **recap** (new): the system picture again, what the story showed, "Next: Deltas and
  repacking".

A cold viewer (a subagent briefed as an engineer who knows git, not githost) watched it; applied:
k defined in route, the R2 label made the same in map and recap, the cause of overlap, "with room
to spare" for the eight-pack cap, "one call to the engine", the six subrequests named.

### Facts newly checked (482d3a99)

- Routing condition and the ≤ 8 / `duplicates === 0` / `objects < 2**32` guard:
  apps/gateway/src/git.ts:188-218. MAX_STREAM_PACKS = 8: apps/gateway/src/packstore.ts:8; 1 MiB
  SLICE: packstore.ts:30.
- streamPacks: header first (`concat.header`), one `readPack(env, p.key, 12, p.bytes - 32)` per
  pack as its turn comes, `concat.update` on the same bytes it enqueues, `concat.finish()` last:
  git.ts:817-860 (readPack at :842).
- PackConcat: crates/wire/src/lib.rs:498-530 (pack_header :498, doc comment :504-506 "valid
  because stored packs are self-contained (`no-thin`) and OFS_DELTA offsets are relative");
  wasm exports :654-680.
- Packs streamed in `ORDER BY seq`: apps/gateway/src/repo.ts:2951-2956.
- No-thin and self-contained packs: ARCHITECTURE.md:195; story 2's notes (main.rs `index_in`
  indexes with no outside-object source). Hence REF_DELTA bases in the same pack.
- Duplicates counted by the engine or marked by the DO (`checked.duplicates ?? 1`):
  ARCHITECTURE.md:274; git.ts:509. Repack takes in every overlapping pack and writes the result
  with `duplicates = 0`: ARCHITECTURE.md:220, :224.
- Subrequests: ARCHITECTURE.md:246 (streamed clone: 1 + 2 + one get per pack, ≤ 8) and :247
  (engine fetch: 1 + 2 + engine 1 + get 1 + delete 1 = 6).
- The engine stores the fetch pack through the gateway: `upload` posts to
  `{gateway}/internal/packs/{key}`, crates/engine/src/main.rs:505-508; key `<repo>/fetch-<id>.pack`
  at main.rs:1957; ARCHITECTURE.md:280 (the container reaches R2 only through EngineEgress).
- write_counts: `PackCopyAndBaseObjects`, `allow_thin_pack: false`: main.rs:1593-1602.
- Push-aligned incremental fetch: program PLAN.md:88 (design). Inferred, not written there: a
  merged pack keeps one record, so boundaries inside it are gone and such a client goes to the
  engine; the tips record is drawn beside each pack (example ids A–E, invented).

### Left as they are

- History's dots have no legend (trees green, blobs blue are the series colors); the filter
  beat lists five filters over one picture change; the copy beat's box reads "engine: cached
  packs" with the new pack drawn inside it. Small, and each would need a component change.
- deepen-not, tree:depth, object:type and combine stay as the design (lead's earlier revision);
  main's engine parses blob:none, blob:limit and tree:0 (main.rs:1286-1300).

## Consistency pass (explain-fetch, 2026-12-13, githost main a1fd06d1)

Worked from reviews/consistency-pass.md and series-facts.md. Twenty beats now (refs added).

- **Running example:** five packs, story 3's c41a added (39,134 + 412 + 31 + 6 + 22 = 39,605).
  PackStream draws five rows (`L` 3.9/2.2/1.4/0.8/1.0, rows moved up, bounds 4.65 wide); stored,
  skip ("not five"), header (count = … + 22 = 39,605), hash (39,605). Fetch example: tip record
  `main → F, docs → C` for pack 5; a client with B, C gets packs 3–5, 31 + 6 + 22 = 59.
- **Opening (map):** "The push left five packs in R2; this story is where they go back out."
- **refs** (new, before route; series-facts 13): git asks for the refs first; one Repo DO call
  streams them 2,000 at a time (`ADVERTISE_PAGE`, repo.ts:196, 2792-2836), neither side holds the
  list; two or three calls with the credential (v0 info/refs 1 + 1; v2 ls-refs 1 + 2), whatever the
  number of refs.
- **overlap** (series-facts 3): one mark, the pack row's duplicates count; written by the engine's
  count at receive, raised by the Repo DO when packs land together, set to 1 by a merge. The
  streaming rule said once: a plain full clone of 1–8 packs, every count 0 (git.ts:188-218); else
  the engine, until a repack writes 0. Label "pack row: duplicates > 0 = may overlap".
- **budget** (series-facts 7, 10): five packs → 3 + 5 = 8 calls; meter thresholds recomputed for
  the five rows. Eight is headroom, not the edge: "three fixed calls and thirteen gets would still
  fit in sixteen. Eight leaves room." Two Repo DO calls (authorize; pack list), as point 7.
- **deliver** (series-facts 11): fetch packs are deleted when the stream ends or is cancelled
  (git.ts:784-811); R2's one-day `tmp/` rule only catches what a dead Worker left. The six
  subrequests now a line of their own.
- **Repetition:** valid's no-thin explanation now refers back to the packs story; deliver no
  longer says "its only way to R2" (story 1's).

Left: copy's "so the pack is never thin" (it is the engine's output pack, `allow_thin_pack: false`,
not the push rule); the 5.4 GB streamed clone in budget (the streamed-clone evidence is this
story's, and story 6 doesn't repeat it); route's "no object in two of them" as the forward pointer
to overlap.

## Consistency pass, round 2 (explain-fetch, 2026-12-13, githost main e6ba6b6b)

- **overlap** (Round 2's one account; series-facts 3): the cause line now says "two pushes to
  different branches land close together"; the writers are the engine's count at a push, the Repo
  DO raising it when another pack was listed after the snapshot the engine checked against
  (repo.ts insertPack `known`), and a writer that lists a pack itself, such as a pull-request
  merge, setting it outright "as the last story shows" (merge.ts:218). The last writer is a line
  of its own, after the label appears.
- **budget**: a new line says why the clone's pack list is a second Repo DO call: whether the
  request wants refs, a clone or a fetch is in its body, read only after authorizing (series-facts
  7; git.ts:150-221). "Sixteen" is now "the sixteen githost allows a request, its own cap, far
  under Cloudflare's" (src/budget.ts; docs/selfhost/deploy.md:74, Paid allows 10,000). The
  `eight` pulse now points at l3.
- **deliver**: the header and the R2 caption now name one key. The engine names
  `<repo>/fetch-<id>.pack` (main.rs:1975) and sends it in `x-githost-pack-key`; the Worker's
  packKey puts fetch and archive keys under `tmp/` (packstore.ts:18-19), so R2 holds
  `tmp/r7/fetch-<id>.pack` and the header reads `r7/fetch-<id>.pack`. The narration says the
  Worker puts temporary packs under tmp/ (pronounced "temp"). R2's cylinder widened to 3.5 so the
  key fits.
- **Shared-picture captions and keys**: map, handoff and recap already read "one object per pack",
  with the Repo DO and engine captions as Round 2 has them; no beat shows a `packs/` key, so
  nothing to change.

Filmed overlap, budget and deliver; no checker warnings.

## Third whole-series viewing, fixes

- **overlap**: "sets it outright, as the last story shows" becomes "a writer that lists a pack
  itself, such as a pull-request merge through the Worker's addPack call, lists it with the mark
  set, and the Repo DO records it, as The engine's other work shows" (one telling with stories 5
  and 7; merge.ts:218 `addPack(…, 1)`).
- **refs / route**: the "refs, 2,000 at a time" label sat left of the Repo DO, on the Worker→Repo
  connector, and route's first frame showed it crossed. It now sits below the Repo DO, clear of
  every line, and still fades at route's start.
- **negotiate**: the History legend "have, unknown here: ignored" (`unk`) had no node and no words;
  the step that set it is removed.
- **copy / deliver**: the engine's cache drew three packs while the repository has five; CopyPack's
  label now reads "engine: cached packs (three of five drawn)". The component change carries into
  deliver and recap.

Filmed refs, route, overlap, negotiate, copy and deliver; no checker warnings.
