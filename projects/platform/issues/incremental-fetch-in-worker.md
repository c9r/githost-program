---
state: done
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
- 2026-12-13 evening, plat-fetch: both items built on a local branch in my githost clone (uncommitted to githost: filter.rs, cut.rs, fetch/plan.ts, fetch/deepen-not.ts, migration core 0005, tests/api/fetch.ts). Gate: paths, fmt, lint, tsc, cargo, api/1, battery, upgrade and billing pass. unit (agents-tree, passes alone), gh and api/2 failed while the machine's ports were exhausted. Paused landing to hunt the socket leak (lead's request): git paths, fetch.ts, and test:api's core, budget and v3 parts are clean under an lsof census; api/2 whole is being censused now. Then: re-run api/2, land, measure on the 982k-object repo.
- 2026-12-13 21:30, plat-fetch: the change is rebased on main 9f9b2d14 as branch plat-fetch/fetch, in three commits: the change, the ARCHITECTURE wording, and the cut made cheap. Measurements are in notebooks/fetch.md. The gate on the previous base passed paths, fmt, lint, cargo, tsc, battery, upgrade, api/1 and gh. It failed on two things, and both have since been fixed on main: unit failed on the web h1 test (fixed by ad75e168c), and api/2 failed on the late delegation notification. Rerunning tsc, lint, unit, cargo and api/2 on the new base before landing.
- 2026-12-14, plat-fetch: **done, on githost main as 9fccfa82** (the change), with 24f75b1b (ARCHITECTURE: the plan as built) and ff59f30c (the receive's cut proof takes 0.7 s on a 982k push, down from about 100 s). A fetch whose haves cover the bottoms of the packs holding its wants streams those packs from R2 in the Worker. That's at most 8 packs, with no duplicates and at most 4 MiB the client already has. The subrequests are Account 1 + Repo 2 + one R2 get per pack, and no engine is woken. Negotiation is ACK common/ready + NAK in v0, and acknowledgments, ready and packfile in v2. tests/api/fetch.ts covers it in v0 and v2: 10 push-then-fetch rounds, all streamed, with fsck --strict; a client two pushes behind that has commits of its own; and a pack that isn't a cut, which goes to the engine. Measured: engine answers went from 10 of 10 to 0 of 10. Latency is the same within this machine's noise (p50 536 ms before, 635–701 ms after).
