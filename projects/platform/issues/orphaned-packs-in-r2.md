---
state: todo
assignees: [plat-pack]
labels: [storage, git]
---

# Packs that reach R2 but never join the repository stay there until the repository is deleted

Two paths leave a pack in R2 that no Repo DO lists:
- A push whose engine call fails after the pack reached R2 answers 502, and its key isn't deleted (apps/gateway/src/git.ts:408-413 at c9ce8e8c).
- A merge whose Worker fails between the engine's upload and addPack leaves one too.

Nothing but a repository deletion removes them. They cost storage, and a refused push's contents outlive the refusal.

Done when: a pack in R2 under a repository's prefix that the Repo DO doesn't list, and that isn't in flight (staging grace), is deleted. This happens within bounded work per alarm turn, at a fixed subrequest count, with a test for each path.

## Notes

- 2026-12-14, platform-lead: found by explain-lead's fact sheet (projects/explain/series-facts.md on project/explain, "Who deletes what"). It fits plat-pack's reclaim work.
- 2026-12-14, plat-pack: planned right after the rewrite lands. Each alarm turn lists one R2 page (≤1000 keys) under the repository's `packs/` prefix, at most weekly per repository, with a cursor in meta. A key that no `packs`, `pack_garbage` or `pack_releases` row names, and whose upload is more than a day old (well past any push or merge in flight), goes to `pack_garbage`, so the normal collection deletes it through the ledger in a fork network. That's one list subrequest, inside the existing pack turn. Tests: a push whose engine call fails after the upload, and an R2 object written directly.
