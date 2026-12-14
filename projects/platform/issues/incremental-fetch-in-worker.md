---
state: doing
assignees: [plat-fetch]
labels: [git, fetch, containers]
---

# An incremental fetch wakes the engine even when stored packs line up with the client's haves

Only full clones stream from R2 in the Worker; every fetch with a `have` goes to the engine. The commonest read an agent makes is fetching what was pushed since its last fetch. When the client's haves cover everything before some stored pack (packs are added per push), the Worker could stream just the newer packs without waking a container. That's the charter's Worker/Container line applied to that read.

Done when:
- A fetch whose haves include the tips recorded before a suffix of the stored packs is answered in the Worker by concatenating that suffix, at a fixed number of subrequests, with the same no-duplicate invariant as streamed clones.
- Everything else still goes to the engine.
- Tests show a push-then-fetch loop making no engine call, with negotiation correct in v0 and v2.
- Measured before and after.
- The "Not yet" line no longer names it.

## Notes

- 2026-12-13, platform-lead: from lead. Needs a per-pack record of the tips each push left (the Repo DO knows which push added which pack).
- 2026-12-13, plat-fetch: built, not landed. Tips-per-pack alone isn't sound (deleted-then-restored refs, push excluding objects another branch holds), so the engine proves a per-pack cut at receive (cut.rs: bottom commits + same-path proof); the DO picks the packs whose heads are the wants down to bottoms in the haves (fetch/plan.ts). Real-git loop: 10 push-then-fetch rounds, v0 and v2, every fetch streamed, fsck --strict clean. Gates running; before/after measurement next. See notebooks/fetch.md.
