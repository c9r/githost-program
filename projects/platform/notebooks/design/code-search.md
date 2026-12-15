# Code search on the system (plat-pack, 2026-12-15)

This closes the code half of web's `code-search` gap. Commit search is the other half and is still open; it is the next piece of work.

## Shape (approved by platform-lead)

- **The index is a pack job.** The Repo DO starts an `index` Container job, the same way it starts a repack. The engine's search.rs builds one segment of what changed since the manifest's commit. It merges the segments geometrically, to at most `SEARCH_MAX_SEGMENTS` (8), writes them to R2 as `search/<storageKey>/<name>.seg` through the egress, and reports back on githost-pack-jobs. `packs/swap` then compare-and-swaps the manifest, keyed on the commit the build started from.
- **One pack job at a time.** The pack_jobs unique index serves every job kind, so a build waits for a repack or a reclaim step, and they wait for it. `SearchOps.afterJob` re-sends a build that found another job running; every job end (swap, deadline, failed start) calls it, beside `ReclaimOps.afterJob`.
- **A build is wanted** when pack_work's `index` mark is set. Two things set it:
  - `applyRefs`, when HEAD's branch moves. It schedules the build 10 s later, so a burst of pushes builds once.
  - a query that finds the index behind. It asks at most once per 10 minutes (`code_index.asked_at`).
- **Builds are bounded to one per repository.** main's /21 (IndexFlight) answers 409 "indexing" for a second build. Its search.rs part is carried into the port's engine. A job refused that way is marked again 60 s later; any other failure is marked again after 5 minutes.
- **The read is the `search` code action** (repo-only, like branches and tags). It reads the manifest, then makes one EngineDomain `/search/query` call over this repository's own segments under a code grant. EngineDomain refuses segments outside `search/<repo>/`, and more than 2×8 of them. The answer carries `indexed` and `behind`, and `incomplete_results` is true while the index is behind. Web maps the answer to GitHub's /search/code shape (`lib/code/reads.ts` searchCode).
- **Each query reads a bounded number of segments by construction.** search.rs caps a manifest at 8 with its merge, and search_query.rs refuses more than 16. This answers platform-lead's point (1).
- **Garbage.** When a build swaps in, the segments it superseded go to pack_garbage. When a build is dropped, the segments it added go there instead. Collect deletes them after its grace, through EngineService, without the fork ledger: no fork borrows segments. The deletion purge first lists and deletes the repository's segments (`area: "search"`) a page at a time, then its packs.

## Left out on purpose

- **Cross-repository search** (`/search/code` across repositories, main's `repo:` lists) stays out. On main, one engine reads every named repository's segments. On the system, that would need a grant spanning repositories and a read of each Repo's manifest, which is a fan-out per request. It isn't needed for the switch. If it's wanted later, it belongs in its own design: per-repository queries merged by the caller, each bounded.
- **Commit search** (main's commit_index and commits_fts, walked with the engine's `log`) is next, under the same gap.

## Tests

- **repo** `test/search.test.ts` (5 tests). Covers:
  - the mark and its delay;
  - the job's start under a job grant;
  - the swap and the compare-and-swap drop;
  - garbage limited to the repository's own keys;
  - waiting on a running repack;
  - the busy retry and the failed start;
  - the action's behind/asked/422 handling.
- **engine** `test/engine-domain.test.ts`, which now builds a real index as a job, then:
  - searches it under a code grant and refuses another repository's segment;
  - lists and deletes the segment under the job grant, and refuses a foreign key.
- **web** ui: the Code tab renders a match and shows an unreadable query's message.
