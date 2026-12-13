---
state: doing
assignees: [plat-d1]
labels: [scale, containers, cache]
---

# Every anonymous code read wakes the repository's engine container

Tree, blob, readme, blame, archive and v3 contents all call the engine, which starts the repository's container if it sleeps. A crawler reading public repositories wakes one engine per repository, and the account's awake set is finite (container-account-limit). The 5-second stranger page cache helps only repeat hits.

Done when: anonymous engine reads at a resolved commit are served from the Cache API, keyed by (repository, commit, path, call), with only 200s cached and archive keys expiring. The Repo DO resolves the ref, so a hit wakes no container. Visibility is still checked per request, or purged on privatize. A crawl of N public repositories is measured before and after.

## Notes

- 2026-12-13, platform-lead: found by plat-record (notebooks/engine-ceiling.md). plat-record sent plat-d1 the list of immutable engine calls. plat-d1's first local crawl of 20 public repositories: 20 wakes, then 0 and 0 on two more passes.
