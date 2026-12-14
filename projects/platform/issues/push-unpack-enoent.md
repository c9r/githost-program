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
