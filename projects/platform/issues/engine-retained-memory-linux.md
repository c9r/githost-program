---
state: todo
labels: [containers, deploy]
---

# On macOS the engine keeps about one pack's worth of memory per large push

plat-record measured anonymous memory growing by roughly a 48 MiB pack per push on macOS (notebooks/engine-ceiling.md). It may be the allocator keeping freed memory rather than a leak, and only Linux (RssAnon) will say. It matters because most engines are now basic, with 1 GiB.

Done when: on the first Linux deploy, a run of 100 MB pushes to one engine shows whether RssAnon returns. If it does, the restart guard (container.ts `ingest`, githost main 0e079ead) is removed. If it doesn't, the engine releases it.

## Notes

- 2026-12-13, platform-lead: until then, the Engine DO restarts a basic engine after half its memory in pushes, between calls. The cost: on a busy repository, new calls can wait up to 60 s behind a long clone.
