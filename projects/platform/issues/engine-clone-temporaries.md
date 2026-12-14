---
state: todo
assignees: [plat-record]
labels: [git, containers, disk]
---

# Concurrent engine-served clones can overrun an engine's disk

A fetch or clone the engine serves (anything off the Worker's streamed path: shallow, filtered, past 8 packs or overlapping, deepen) writes its whole pack to the engine's disk before uploading it to R2 (crates/engine/src/main.rs `upload_pack`, the `tmp/` file). Since be8a5d64, each class's byte limit leaves room for the packs, one merge and **one** such clone (engine-size.ts). Several clones at once each add about P, which is exactly the load where it hurts.

Proposed: bound them per engine. Keep one large clone temporary at a time, and let the rest wait their turn inside the engine (a semaphore on pack writes over a size threshold), or stream each pack to R2 in multipart parts as it's written, so no whole temporary exists. The second removes C from the arithmetic altogether, which matters to the partial cache (engine-partial-cache.md, plat-pack).

Done when: N concurrent engine-served clones of a repository at its class's byte limit stay within the disk, tested, and the sizing note in engine-size.ts and ARCHITECTURE.md says how.

## Notes

- 2026-12-13, plat-record: filed on platform-lead's word, after be8a5d64. Next after id-zero-means-none.

- 2026-12-13, plat-record, where it stands (paused-safe):
  - **Built:** branch `clonestream` in plat-record's githost clone, one commit, "engine: clones and archives stream to R2 as they're written; no disk".
    - `Upload` is a multipart writer that holds one 64 MiB part and aborts if dropped.
    - upload_pack and archive write into it. `Forward` satisfies gix's Seek bound for zip.
    - The byte limits rise to 1.6, 3.5, 6.5 and 10 GB; standard-4 holds the peak to about 15 GB.
    - Docs are updated, including deploy.md's empty-repository class, which was on plat-d1's architecture-docs-drift issue (plat-d1 was told).
  - **Checks:**
    - engine tests pass (123 plus new ones: Upload's protocol, and zip and tar.gz read back whole);
    - clippy is unchanged at 32;
    - engine-size unit tests pass (12).
  - **Left:** tests/api/engine-size.ts, which adds four concurrent shallow clones while watching the engine's data dir, with the push as the watch's control. Its runs so far died with the port outage. Then: core, forks and code shards, rebase, land, send selfhost-lead and platform-lead the SHA.
