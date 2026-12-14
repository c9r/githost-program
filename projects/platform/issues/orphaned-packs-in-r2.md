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
