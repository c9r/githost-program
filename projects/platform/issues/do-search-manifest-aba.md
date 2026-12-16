---
state: done
assignees: []
labels: [githost, durable-objects, repo, search, bug]
---

# Repo: the search index swap compares only the indexed commit, so a force-push back can install a stale index

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

`swapCodeManifest` (`search/repo.ts:637`, called from `search/consumer.ts:44–91` after the engine run) compares only `indexed`. Runs A and B both start from manifest X. A swaps X→Y and marks some of X's segments as garbage. A force-push back to X makes run C swap Y→X′ (with `indexed` X). B's swap, expecting X, now succeeds and installs Y. Search then serves text that was force-pushed away, which the code means to prevent (`repo.ts:3510`). It can point at segments A's garbage collection deletes, and it leaks X′'s segments. The search consumer has no concurrency cap, and retries add overlap. Likelihood: very low.

Done when the swap compares a monotonic generation that `manifest()` returns, not the oid. Test (DO-level): swap null→X, X→Y, Y→X′, then a swap expecting X; today it succeeds.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port, by preventing the overlap. The swap still compares only `indexed` (apps/repo/src/search/search-sql.ts), but a build starts only when no pack job runs (search-ops.ts), a job past its deadline is refused, and a late report is ignored (packs/jobs-ops.ts, packs-sql.ts). Tests in apps/repo/test/search.test.ts and pack-jobs.test.ts; none runs the exact A/B/C sequence.
