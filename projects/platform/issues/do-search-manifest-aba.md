---
state: open
assignees: []
labels: [githost, durable-objects, repo, search, bug]
---

# Repo: the search index swap compares only the indexed commit, so a force-push back can install a stale index

Found by plat-actors, 2026-12-14 (suspects). githost main 08b58a980.

`swapCodeManifest` (`search/repo.ts:637`, called from `search/consumer.ts:44–91` after the engine run) compares only `indexed`. Runs A and B both start from manifest X. A swaps X→Y and marks some of X's segments as garbage. A force-push back to X makes run C swap Y→X′ (with `indexed` X). B's swap, expecting X, now succeeds and installs Y. Search then serves text that was force-pushed away, which the code means to prevent (`repo.ts:3510`). It can point at segments A's garbage collection deletes, and it leaks X′'s segments. The search consumer has no concurrency cap, and retries add overlap. Likelihood: very low.

Done when the swap compares a monotonic generation that `manifest()` returns, not the oid. Test (DO-level): swap null→X, X→Y, Y→X′, then a swap expecting X; today it succeeds.
