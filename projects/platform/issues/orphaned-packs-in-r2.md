---
state: done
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
- 2026-12-14, plat-pack: **landed on githost main at d8625e0eb.** It differs from the plan in three ways:
  - **No fixed weekly pass.** Work that stores a pack before listing it marks a pass due: `pushStart`, `prepareMerge` and `commitFiles`. The pass runs two ages later (two days), so the pack of the work that marked it is past the one-day age by then. Work that comes after the mark re-arms the next pass from its own time.
  - **Collected the same turn.** An orphan enters `pack_garbage` already past its grace, so the same turn's collection deletes it. In a fork network that goes through the ledger.
  - **Cost.** Each page is one R2 list (≤ 1000 keys, with a cursor), and only in an alarm turn whose one call for packs went unused (no repack or reclaim step). The Repo ceiling doesn't change.

  Tests are in tests/api/orphans.ts (api part "forks"). `GITHOST_ORPHAN_AGE_MS` shortens the day, and `PUT /api/dev/r2` (demo switch only) plants the key both failure paths leave. The cases:
  - the push path, where a young unlisted pack and the listed packs stay;
  - the merge path, where the merge's mark triggers the pass;
  - a fork network, where the fork's packs stay.

  What ran: api core, budget and forks; unit; the battery; tsc and fmt. Done.
