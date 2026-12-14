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
