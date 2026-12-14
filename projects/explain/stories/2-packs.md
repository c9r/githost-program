# Story 2: Packs and their indexes

*explain-packs, 2026-12-13; revised after two cold viewings the same day. Checked against githost main
eec6eac8 (and again at 482d3a99 for the second revision: crates/engine, apps/gateway/src/git.ts,
packstore.ts and ARCHITECTURE.md are unchanged between them), gix-pack 0.78.0 (the vendored crate in the cargo cache), and git's gitformat-pack(5)
(`man gitformat-pack`).*

Session: 20261213-182652-f1d4f883 (https://vizmode.ai/s/20261213-182652-f1d4f883), series
"Inside githost's git engine", 2 of 7. Poster: the lookup beat's end.

Beats (13): `map` (the system, a .pack and its .idx named) · `pack` (R2 holds a few packs; one
opened: header, trailer, kind colors) · `entry` (entry header, type codes, size arithmetic, zlib,
the commit names its tree) · `delta` (OFS_DELTA, its offset encoding, its instructions inflated:
copy and insert) · `thin` (REF_DELTA, thin packs, no-thin, each pack indexes alone) · `idx` (the
.idx to scale, then its layout) · `lookup` (the commit's tree found: two fanout reads, binary
search, offset back to the strip) · `where` (R2, the engine builds the index, deltas resolved as a
tree) · `list` (the Repo DO's packs table, the key's parts) · `disk` (the engine's disk, R2 key vs
checksum name, a failed check deletes the streamed pack, the keys/ marker) · `check` (a push's references and new tips) · `dups` (duplicates, why they
happen, the column) · `exists` (recap on the system picture, "Next: Push").

Components: `Pack` (strip + byte lens: `lens` 0 header, 1 trailer, 2 first entry, 3 the delta, 4
its instructions; `step` reveals a view's bit fields, then its sub-note, then its formula, one at a
time; `types` the type codes; `side` the inflated commit; `found` the looked-up tree and the line from the
offset; `idx` the .idx to scale), `Thin` (`nothin` the no-thin caption, apart from the thin pack), `Idx` (fanout drawn from data `fan`; `fan` shows the
staircase; `look` 0..12 the lookup: 1 first byte, 2 fanout[E9], 3 fanout[EA], 4 the 153-id range,
5..11 the probes, 12 the offset), `DeltaTree`, `Check` (`t` 0..6 references then the tip;
`dup` 0..1 duplicates). `ObjectCloud` and `palette` from story 1.

## The real pack

Every byte and number in `pack` through `lookup` comes from the main pack of the githost clone
beside the program repository, `.git/objects/pack/pack-ef783e9ce6c23436cb03425d96353d2a07d22876.
{pack,idx}`, as git wrote it there. It is not a pack from githost's R2; the narration says so ("as
git packs it in a local clone") and that githost's packs have the same format. The pack the first
cut used (pack-c40e6223…) is gone from disk, and the new lookup needed fresh data from a pack, so
every number moved to this one. Reproduce with `xxd`, `git verify-pack -v`, `git cat-file -p`, and
a short Python script over the .idx (fanout at byte 8, ids at 1032, then CRCs, then offsets) that
follows gix's `lookup` (gix-pack 0.78.0 src/index/access.rs ~283-300: bounds `fan[b-1]`,
`fan[b]`, then midpoint binary search).

| claim | source |
|---|---|
| pack 173,602,332 bytes ("173 megabytes"), .idx 1,109,396 ("about one megabyte", "1.1 MB") | `ls -l` |
| header `50 41 43 4B` `00 00 00 02` `00 00 9A 9F`: PACK, version 2, 39,583 objects | `xxd`; gitformat-pack "pack-*.pack files" |
| trailer `ef783e9c…2876` = SHA-1 of all before it, and the file's name | `xxd -s -20`; gitformat-pack |
| first entry at byte 12: `96 19` = more bit, type 001 commit, size bits 0110 = 6; next byte 0011001 = 25, placed above the first 4 bits: 6 + 25 × 16 = 406; 257 bytes of zlib | verify-pack first line (`cc6dbc9a commit 406 257 12`); gitformat-pack "Size encoding" |
| type codes 1 commit, 2 tree, 3 blob, 4 tag, 6 OFS_DELTA, 7 REF_DELTA | gitformat-pack "Object types" |
| the commit inflates to `tree ea200121deb9317f…` / `parent 3c327ad092d3…` | `git cat-file -p cc6dbc9a` |
| 28,545 of 39,583 entries are deltas (11,038 whole); chains up to 50 | verify-pack ("non delta: 11038", "chain length = 50: 150 objects") |
| entry at 2,113,919: `EE 01` type 6, delta size 14 + 1 × 16 = 30; offset bytes `84 06` = (4 + 1) × 128 + 6 = 646 back; base at 2,113,273 = blob aa1fa80e, whole, 1,068 bytes | `xxd`; verify-pack lines for 1f158bac and aa1fa80e; gitformat-pack "offset encoding" (adds 2^7 for a two-byte offset: the "+1 per extra byte") |
| the 30 bytes inflated: `AC 08` base size 1,068, `B4 08` result 1,076, `90 20` copy 0+32, `13` insert 19 ("the githost authors"), `B1 2B 01 04` copy 43+1,025 | zlib-inflated entry, decoded per gitformat-pack "Deltified representation" |
| the result is githost's LICENSE (1f158bac); the base is `apps/web/src/components/octicons.LICENSE`, an MIT license that differs only in its copyright line | `git ls-tree -r HEAD`; the instructions copy everything but bytes 32-43 |
| REF_DELTA names its base by its 20-byte id; the example names aa1fa80e, the real base of the OFS_DELTA above (as a REF_DELTA would name it) | gitformat-pack "Deltified representation"; `git rev-parse aa1fa80e` |
| githost advertises no-thin, so every base is in the same pack and each pack indexes alone | apps/gateway/src/git.ts:54; ARCHITECTURE.md "Push"; main.rs `index_in` passes no outside-object source (`None::<gix::objs::find::Never>`, main.rs:458-475) |
| githost never sends a thin pack on fetch either: upload-pack does not advertise `thin-pack`; the engine writes fetch packs with `allow_thin_pack: false`, a delta whose base isn't sent going out as its base object; the Worker-streamed clone concatenates stored packs, which are self-contained | git.ts:36-50 (`UPLOAD_CAPS`); main.rs `write_counts` (:1586-1602); ARCHITECTURE.md "Fetch (upload-pack)" (:274, streamed path: "valid because stored packs are self-contained") |
| .idx v2 layout; 28 bytes an object plus the fanout: 8 + 1024 + 28 × 39,583 + 40 = 1,109,396; ids 791,660 ("792 KB"), CRC32s and offsets 158,332 each ("158 KB") | gitformat-pack "Version 2 pack-*.idx"; the file size |
| fanout[N] = number of ids whose first byte ≤ N | gitformat-pack |
| CRC32s exist so compressed data can be copied from pack to pack without undetected corruption | gitformat-pack, the v2 idx table list |
| lookup of ea200121: fanout[E9] = 36,176, fanout[EA] = 36,329, 153 ids; probes 36,252 · 36,214 · 36,195 · 36,185 · 36,190 · 36,193 · 36,194; offsets[36,194] = 12,774,514 | the .idx, the script |
| at 12,774,514 the tree is itself an OFS_DELTA (`EA 03 2D`: 58-byte delta, base 45 bytes back, at 12,774,469) | `xxd`; verify-pack line for ea200121 |

## githost

| claim | source |
|---|---|
| a pack is one R2 object, `packs/<key>`, key `<repo key>/<ms>-<uuid>.pack`, repo key `r<id>` | packstore.ts `packKey` (:18), `validPackKey` (:25); git.ts:355; accounts/names.ts:114 |
| written once through the Worker, never changed; a repack writes a new pack and retires the merged ones (pack list swapped, old objects to `pack_garbage`, deleted from R2 after 15 minutes) | packstore.ts header; ARCHITECTURE.md "Pack storage", "Repack" (:224) |
| the key: the repository's storage key (`r7` in the example), the push's arrival time in ms, a random UUID | git.ts:355 (`${repo.key}/${Date.now()}-${crypto.randomUUID()}.pack`); accounts/names.ts:114 |
| a pack streamed to R2 before its check is deleted when the check fails (and when every object was already stored) | main.rs `receive` :1186-1201 (`discard_upload`), `discard_upload` :1205-1211, `delete_object` :1215 |
| no index is stored in R2; the engine builds it reading the pack once | main.rs `index_in` (:458) |
| an id is the hash of the whole object, so every delta is rebuilt; bases resolved as a tree, each decoded once for its children | plat-git's review; main.rs `references` (:800-858, `DeltaTreeLookup`) for the engine's own traversals |
| on disk the pack and index are named `pack-<checksum>.{pack,idx}` | main.rs `index_in` doc (:457) |
| the Worker names a pack when the push starts, before its checksum exists, and the engine streams the pack to R2 under that key as it arrives | git.ts:355 (key built before the engine call); main.rs `receive` (:975-1000: the put runs while `index_in` reads, when the body declares its length and the pack fits one put; otherwise the staged file is uploaded during the check, under the same key) |
| a marker per held pack under `keys/`, named by the R2 key (`/` → `_`, so `r7_1797200000000-5f0c….pack`: the name ends in .pack because the key does) and holding the checksum; the disk listing shows its contents on the line below | main.rs `marker` (:448), `record` (:582, writes `data_hash`), `adopt_staged` (:386, writes the pack file's checksum name) |
| a key with no marker is fetched from R2 and indexed; the disk can be lost | main.rs `ensure_packs` (:592), `fetch_and_index` (:477); ARCHITECTURE.md "Engine interface" |
| Repo DO `packs(seq, key, objects, bytes, duplicates, agent, at)`, in push order; a pack is live only once the list names it; the Worker sends the list to the engine | repo/schema.ts:74-82; main.rs `staging` doc (:377-379); git.ts `x-githost-packs` |
| a push's pack is indexed as it arrives into staging, which no fetch reads | main.rs `receive` (`index_in(&stage…)`), `staging` (:380); ARCHITECTURE.md "Push" step 2 |
| every object the new pack's commits, trees and tags point to must exist, new pack's index first, then each live index; submodule commits skipped | main.rs `references` (:805-845, `!e.mode.is_commit()` at :836), `receive` :1050-1057 |
| every new tip must exist too | main.rs `receive` :1072-1080 (`missing object` at :1077); ARCHITECTURE.md "Push" step 2 ("and so must every new tip") |
| never a walk of older history: every live pack passed the same check | main.rs `receive` doc (:938-941) |
| duplicates = the new pack's own objects found in the live indexes (not the reference lookups) | main.rs:1058-1061 |
| a push can carry them: the client leaves out only what it knows the server has (reachable from advertised refs it has) | git's push negotiation (the client excludes objects reachable from the server's refs it holds locally) |
| a pack made only of duplicates is not stored | main.rs:1162 (`duplicates < o.index.num_objects`); ARCHITECTURE.md "Push" step 2 |
| duplicates go in the packs table and decide when to repack | schema.ts; packstore.ts `repackPlan` (due when an unfrozen pack has `duplicates > 0`) |

## Illustrative, and marked so on screen

- The pack strip is not to scale: 60 cells for 39,583 entries, kinds in the real pack's order by
  entry (5 cells of commits, then trees, then blobs, then mixed; commits are never deltas here,
  trees and blobs about 79% deltas). The delta example sits at cell 13 and the looked-up tree at
  cell 23, their entries' places by count.
- The copy/insert bars in the delta's lens are not to scale (said on screen).
- REF_DELTA and the thin pack in `thin` are "(example)": this pack has no REF_DELTAs. The base id
  shown is real (aa1fa80e, the delta's base from `delta`); the first cut's 5d2e90c1 was invented.
- The disk listing and the R2 key `packs/r7/1797200000000-5f0c….pack` are an example of the naming
  (said on screen); githost does not hold this local pack. The R2 cylinder's caption shortens the
  key to `packs/r7/1797…-5f0c….pack` so it fits.
- The packs table rows ("example rows: githost's 39,583 objects as four packs", as story 1's
  example) add up to the real pack: 39,134 + 412 + 31 + 6 = 39,583, and 170 MB + 2.5 MB + 470 KB +
  9 KB ≈ 173 MB; the split is made up. The Check component's live-index counts match the rows.
- The .idx's magnified layout is not to scale (said on screen and aloud): at scale the fanout would
  be a hundredth of a unit beside the ids. and the push in
  `check`/`dups` ("(example)": ten entries, five references, four live packs, two duplicates) are
  made up; which index answers each reference is made up.

## Left out on purpose

- In `disk`, a key with no marker is "fetched from R2 and indexed". The engine first adopts a
  push's staged copy, or links a fork owner's (`ensure_packs`); those are shortcuts to the same
  state and three unintroduced ideas in one sentence, so the narration leaves them out.
- The non-streamed upload path (no declared length, or over 64 MiB): the key still precedes the
  checksum, which is the point made.

## Revision after the cold viewing (2026-12-13)

- `lookup` now finds an id the viewer saw named but has no place for (the first commit's tree,
  shown inflated in `entry`), explains both fanout reads, and draws a line from the found offset
  back to the entry in the strip. The old target was the OFS_DELTA's base, which needs no lookup.
- `map` moves with its words: a .pack and its .idx appear beside the system, pulse as each is
  named, and a push and a fetch flow to the engine.
- `pack` says the opened pack is from a local clone in the same format, and shows four packs for a
  repository in R2, as story 1's example.
- `entry` adds a color legend, the type codes, the size arithmetic (the second byte's bits above
  the first's four), and the inflated commit; "byte 12" no longer collides with the size (6 + 25 ×
  16 in this pack). Panels for the header and trailer shrink to their content.
- `delta` explains the +1 in the offset encoding, says the 30 bytes are the delta's instructions
  and draws them (copy, insert, copy) as a fifth lens view.
- `thin` is a new beat with its own picture for REF_DELTA, thin packs, no-thin and self-contained
  indexing.
- `idx` draws the .idx to scale beside the pack (a 0.09-unit sliver against 14), then magnifies it;
  labels are 0.28; the narration says what the fanout counts are and what the CRC32s are for.
- `where` is split into `where`, `disk` and `list`: no code identifiers; the three-way fallback
  reduced to "fetches it from R2"; the keys/ marker explained (R2 key chosen before the checksum
  exists; the marker maps one to the other) and the example names agree; the delta-tree stretch
  has a drawing (`DeltaTree`); "ref log"; no duplicates column until it is defined.
- `exists` is split into `check` (references, then the new tip, which the code also checks), `dups`
  (the new pack's own objects against the live indexes; why a push carries them; the column
  appears), and `exists` (recap on the system picture, Next: Push). The probe dot is replaced by
  a trail of chips per reference ("new", 1, 2, 3 …) and the index being searched lights.

## Review

- plat-git read the first cut, 2026-12-13: nothing untrue; its qualifications are kept (delta tree;
  tags' targets; submodule commits skipped). The revision has not had an expert read yet.

## Second revision, after the second cold viewing (2026-12-13)

An expert viewer checked every byte; the arithmetic held. Timing and a few gaps were fixed:

- `lookup`: the fanout values, the range and the ladder appear as each is said (E9 read, EA read,
  153-id range, then the probes); before, they arrived about 25 s late. The range's right end reads
  36,328, as spoken.
- `entry`: the header's bit fields appear one by one (more, type, size, then the second byte), the
  type codes on "Types", the "sits above" note and then the formula as the arithmetic is spoken.
  Pulses are flashes throughout the story (pulses were too faint to follow).
- `delta`: the offset's two bytes appear as "4, then 6" is said; the line now says why the +1
  exists (one byte covers 0 to 127, so two-byte distances start at 128) and gives 5 × 128 + 6.
- `thin`: the no-thin caption appears when spoken; it says githost never sends thin packs on
  fetch either; the REF_DELTA's base is the real aa1fa80e.
- `idx`: "Magnified, and no longer to scale", with a "widths not to scale" caption and byte sizes
  on each section.
- `where`: a repack writes a new pack and retires the old ones.
- `list` now comes before `disk`, so the viewer has seen keys before "a key in the list with no
  marker"; it explains the key's parts (storage key r7, time, random id) and moves the full key to
  a caption that fits the cylinder.
- `disk`: a failed check deletes the pack streamed to R2; the marker is "a small file" and the
  listing shows its contents; the listing's lines are banded as they're named.
- `check`: "per object it points to"; flashes on the staged pack, its index and the live indexes.
- `pack` and `exists`: captions and flashes where the words change subject (the local clone, the
  same format in R2; each part of the recap).

## Consistency pass (2026-12-13, against githost main a1fd06d1)

- `where`, `list`, `disk` now keep the shared picture's shape: git client and Worker on the left,
  the Repo DO above and to the right, R2 on the right, the engine below and to the right, with
  Worker↔R2 and Worker↔engine double. The client is drawn again (it was missing), the Repo DO moves
  from left of the Worker to above it, and the delta tree, the packs table and the disk listing go
  in the band below (the listing now sits right of the engine). Same steps and timing as before.
- `check` and `dups`: the push is "a made-up push"; the duplicates row has no seq ("–") and a
  caption "a hypothetical push (example)", so it isn't read as a fifth pack. The series' fifth pack
  is story 3's c41a (22 objects, 0 duplicates).
- `dups` no longer repeats "a pack that fails the check is deleted from R2" (`disk` says it once).
- `disk`: "the whole disk can be lost" becomes "lost on every sleep" (series-facts point 1); story
  1 states the lifecycle, this beat shows how the markers make the refill work.

## Consistency pass, round 2 (2026-12-13)

- `exists`: the recap's R2 caption is "one object per pack", as in every shared picture (was
  "packs, written once"; the line still says it aloud).
- `list`: the Repo DO caption is "refs · pack list · ref log"; the table's keys carry their prefix
  (`packs/r7/…-5f0c….pack` and so on), and the line says "Each key is packs/, the repository's
  storage key, r7, then …".
- `dups`: the hypothetical row's key is `packs/r7/…-9b2e….pack`; the row moves left 1.4 so its
  caption still fits beside it. The line is "The engine's count goes into the push's row", so
  story 2 names only the engine's count at a push (the Repo DO's own mark and the writers that set
  it outright are later stories').
- `disk`: the marker is "named by the R2 key less its packs/ prefix": main.rs `marker` (:448)
  names it by the list's key (`r7/…`, `/` → `_`), and the R2 object is `packs/<key>` (packstore.ts
  `packKey`), so the listing's `r7_…` stays as it is and the words now match it.


## Keys (explain-lead, after round 2)

The packs table shows the pack list's keys, `r7/…-5f0c….pack`, as the code stores them; the R2
object is `packs/<key>` (packstore.ts `packKey`), said in the list beat and shown on R2's caption.
The hypothetical row in dups is `r7/…-9b2e….pack`.

## Third whole-series viewing, fixes

- `disk`: the marker drawn `r7_1797…` now matches the words: "a small file under keys/, named by
  the pack's key in the list with its slash made an underscore" (main.rs `marker`:
  `key.replace('/', "_")`, on the list's key `r7/…`). Filmed; no warnings.
