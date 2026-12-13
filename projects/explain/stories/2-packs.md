# Story 2: Packs and their indexes

*explain-packs, 2026-12-13. Checked against githost main 6e96192b (CHANGELOG v0.7.10), gix-pack 0.78.0
(Cargo.lock), and git's gitformat-pack(5) (git/git master, Documentation/gitformat-pack.adoc).*

Session: 20261213-182652-f1d4f883 (https://vizmode.ai/s/20261213-182652-f1d4f883), series
"Inside githost's git engine", 2 of 7. Poster: the lookup beat's end.

Beats: `pack` (header, trailer) · `entry` (entry header, zlib, no stored length) · `delta`
(OFS_DELTA, REF_DELTA, no-thin) · `idx` (the file's layout) · `lookup` (fanout + binary search,
real data) · `where` (R2, the engine's disk, the Repo DO's packs table) · `exists` (push's
existence check and duplicates; points at story 3).

Components of this story: `Pack` (the pack as a strip with a byte lens, `lens` 0 header, 1 trailer,
2 first entry, 3 a delta), `Idx` (the .idx layout, fanout drawn from data `fan`, the lookup driven
by `look` 0..10), `Check` (push existence check, `t` 0..5, `dup`). Reuses `ObjectCloud` and
`palette` from story 1.

## The real pack

All bytes and numbers in beats 1–5 come from the main pack of the githost clone beside the program
repository, `.git/objects/pack/pack-c40e6223dc740e97dec7d91e297ed17ee2efa72e.{pack,idx}`, as git
wrote it there (not a pack from githost's R2; the format is the same). Reproduce with `xxd` and
`git verify-pack -v` on that file; the lookup with a 20-line Python script over the .idx (fanout at
byte 8, ids at 1032, CRCs, then offsets).

| claim | source |
|---|---|
| pack is 160,132,024 bytes ("160 MB"), .idx 1,080,836 bytes ("about a megabyte") | `ls -l` |
| header `50 41 43 4B` `00 00 00 02` `00 00 96 A3`: "PACK", version 2, 38,563 objects, big-endian | `xxd`; gitformat-pack "pack-*.pack files" |
| trailer = SHA-1 of everything before it; last 20 bytes are `c40e6223…a72e`, the file's name | `xxd -s -20`; gitformat-pack ("The trailer records a pack checksum of all of the above") |
| git names the file by it; gix writes `pack-<checksum>.{pack,idx}` | file name; `index_in` doc comment, crates/engine/src/main.rs |
| first entry at offset 12: `9C 31` = more bit, type 001 commit, size 12 + 49×16 = 796; 499 bytes in pack | `git verify-pack -v` first line (`commit 796 499 12`); gitformat-pack "packed object header" |
| compressed length is not stored; next entry begins where the zlib stream ends | gitformat-pack: header holds only type and uncompressed size, then deflated data |
| 28,311 of 38,563 entries are deltas (10,252 whole) | `git verify-pack -v` (lines with a base; "non delta: 10252 objects") |
| entry at 1,943,122: `E0 03` = type 6 OFS_DELTA, delta size 0 + 3×16 = 48; `80 5A` = (0+1)×128 + 90 = 218 back; base at 1,942,904 = blob af3d225a (295 bytes, 218 in pack) | `xxd`; verify-pack lines for e555eb45…/adf50c36… and af3d225a; gitformat-pack "offset encoding" |
| chains up to fifty deep in this pack | verify-pack "chain length = 50: 67 objects" |
| REF_DELTA (type 7) names its base by its 20-byte id | gitformat-pack "Deltified representation" |
| githost takes no thin packs, so every base is in the same pack and each pack indexes alone | ARCHITECTURE.md "Push" (advertised `no-thin`, "every pack is self-contained"); `index_in` passes no object source for outside bases (`None::<gix::objs::find::Never>`) |
| .idx v2: magic, version, 256-entry fanout, sorted ids, CRC32s, 4-byte offsets (8-byte table only past 2 GiB), pack checksum + idx checksum | gitformat-pack "Version 2 pack-*.idx"; gix writes V2 by default (gix-pack 0.78.0 `index::Version` `#[default] V2`) |
| 28 bytes an object plus a kilobyte of fanout | 8 + 1024 + 28 × 38,563 + 40 = 1,080,836 ✓ |
| fanout[N] = ids whose first byte ≤ N | gitformat-pack ("less than or equal to N") |
| fanout[AE] = 26,374, fanout[AF] = 26,516: 142 ids start with AF | the .idx |
| seven comparisons, probes 26,445 · 26,409 · 26,391 · 26,400 · 26,405 · 26,407 · 26,406; offsets[26,406] = 1,942,904 | the script, which follows gix's `lookup` (gix-pack 0.78.0 src/index/access.rs: fanout bounds, then midpoint binary search) |

## githost

| claim | source |
|---|---|
| a pack is one R2 object, `packs/<key>`, key `<repo>/<id>.pack` (id is `<ms>-<uuid>`) | apps/gateway/src/packstore.ts header, `packKey`, `validPackKey`; key built in git.ts:350, imports.ts, repo.ts |
| written through the Worker's `/internal/packs` routes | packstore.ts header; main.rs `upload`/`upload_to`; ARCHITECTURE.md "Pack storage" |
| written once, never rewritten (holds because every key is new; nothing enforces it) | every pack key is new (time + UUID); repack writes a new pack and deletes old ones (ARCHITECTURE.md "Repack"); "The engine holds no authority" (ARCHITECTURE.md "Engine interface") |
| no index is stored in R2 | every `upload` call site uploads a pack's data path or an archive (main.rs, api.rs, forks.rs, code.rs); the gateway never names an .idx |
| the engine builds the .idx with gix `Bundle::write_to_directory`, reading the pack once | main.rs `index_in`; receive comment "the pack is written once and hashed once, while it arrives" |
| it resolves deltas as a tree, each base decoded once for all its children, and hashes every object | plat-git's review; an id is the SHA-1 of the whole object, so every delta must be resolved (the engine's own traversals use `Algorithm::DeltaTreeLookup`, main.rs `references`) |
| cache layout `<state>/engine/<repo>/objects/pack`, `keys/`, `staging/` | ARCHITECTURE.md "Engine interface"; main.rs `objects_dir`, `marker` (`keys/` + key with `/`→`_`), `staging` |
| a marker per held pack; without one: adopt a push's staged copy, else link a fork owner's, else fetch from R2 and index; disk can be lost | main.rs `ensure_packs` (~505–520: `adopt_staged`, `forks::link_from_owner`, `fetch_and_index` + `record`) |
| Repo DO `packs(seq, key, objects, bytes, duplicates, agent, at)`, in push order | apps/gateway/src/repo/schema.ts; ARCHITECTURE.md "Durable Objects"; repo.ts `SELECT … FROM packs ORDER BY seq` |
| a pack is live only once the list names it | main.rs `staging` doc ("the Repo DO's pack list is the only record"); ARCHITECTURE.md "Push" step 4 |
| the gateway passes the list to the engine | git.ts `x-githost-packs: state.packs.join(",")` |
| a push's pack is indexed as it arrives, into staging | main.rs `receive` (`index_in(&stage…)`, tee to R2) |
| every object the new pack's commits, trees and tags point to must exist (submodule commits skipped), new pack's index first, then each live index | main.rs `references()` (~700–718: commit tree+parents, tree entries except `mode.is_commit()`, tag target); `receive`: `idx.lookup(id).is_none() && !in_live(id)`, `live_indexes` |
| binary searches, no walk of older history; every live pack passed the same check | comment "Existence is answered by the pack indexes themselves (binary search)"; ARCHITECTURE.md "Push" step 2 ("Every accepted pack passed this check, so the check never walks older history") |
| duplicates = new pack's objects found in live indexes, recorded in the packs table | main.rs `duplicates = idx.iter().filter(|e| in_live(&e.oid)).count()`; schema.ts |
| duplicates later decide when to repack | packstore.ts `repackPlan` (due when an unfrozen pack has `duplicates > 0`) |

## Illustrative, and marked so on screen

- The packs table rows in `where` (keys, counts) are labelled "example rows".
- The push in `exists` (ten entries, five references, two duplicates, three live packs) is labelled
  "(example)". Which index answers each reference is made up.
- The pack strip is not to scale: 60 cells stand for 38,563 entries; kinds and the delta share
  follow the real pack roughly (commits first; trees 56%, blobs 35%, commits 9%; most deltas).

## Review

- plat-git read the story, 2026-12-13: nothing untrue. Its qualifications are applied in `where`
  (delta tree; staged/fork copies before R2) and `exists` (tags' targets; submodule commits skipped).

## Open

- The story says the main pack of "a clone of githost, as git wrote it". A pack githost writes
  (gix, repack) has the same format but different ordering and delta choices.

Title changed to "Packs and their indexes" (no number) on 2026-12-13, per lead; the closing text reads "Next: Push", and the opening line says "The last story" instead of "Story one".
