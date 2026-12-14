---
state: doing
assignees: [plat-pack]
labels: [git, engine, bug]
---

# A push fails with "remote unpack failed: No such file or directory" about one run in two

On githost main (de44e82b6), a fresh `acceptance:serve` with the demo clock, `scripts/seed-demo.ts` fails about one run in two at its push of atlas `region-map`: "remote unpack failed: No such file or directory (os error 2)", "unpacker error". design-system and plat-git both see it, and ui-shots' seed probably hangs on it until HeadersTimeout. The engine is opening a file something already removed.

Done when:
- the cause is found from a failing run's engine log;
- a test fails before the fix and passes after;
- the fix is on githost main and seed-demo passes repeatedly.

## Notes

- 2026-12-14, platform-lead: from lead. Suspects, in order: the orphan sweep (d8625e0eb) deleting a pack a push in flight still needs; the push-hooks path; a bin-cache engine built from older sources than the gateway.
- 2026-12-14, plat-pack: the orphan sweep's age check compares R2's `uploaded` (real time) against the DO's `Date.now()`. The demo clock only moves that into the past, so a pack seconds old can't pass the one-day age. The failing push comes right after the first PR is queued in atlas's merge queue, whose group build writes a pack. My first suspect is the engine deleting a pack file under a request that listed it (`drop_merged` after a repack, or the reclaim forget step). I'm reproducing with full engine logs, and design-system is capturing runs too.
- 2026-12-14, plat-pack: cause confirmed from design-system's kept run. The engine logged "repack r1: 2 packs…" while "receive r1: ensure" was in flight, and the receive failed right after indexing. drop_merged deleted a merged pack's files that the receive had listed. gix maps a pack's data only on first read, hence ENOENT. The fix is on githost proposal/plat-pack/3. `ensure_packs` returns a `Using` guard with a sequence number. `retire_pack` (drop_merged, and reclaim's forget) renames the pack's `.idx` at once, so later requests never list it. It deletes the files once every request that began before has ended. The first version waited until the repository was idle, which never happens on a busy repository (platform-lead's catch), so retired packs would have piled up. Tests: `merged_packs_outlive_the_requests_using_them` failed on main and passes now, busy case included. `a_listed_pack_whose_index_is_retired_is_found_in_its_replacement` shows gix skips a listed pack whose index is gone and finds its objects in the replacement. Separately, my 3 runs on main all stalled about 300 s at the first atlas PR request after the fix/negative-lon push, never reaching the engine (HeadersTimeout). That is unexplained and next after this lands.
