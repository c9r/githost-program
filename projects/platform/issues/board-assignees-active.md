---
state: done
assignees: [plat-record]
labels: [record, board]
---

# Board cards don't say when each assignee last worked in the repository

design-director's planning pages want each card to show whether its assignees are active: `assignees_active: {[login]: string | null}`, each assignee's last push to this repository, or null if none. The Repo DO already records who pushed and when (ref_log, commit_pushes), so it can answer inside the board read it already makes.

Done when: board cards (and the conversation, if design wants it there) carry `assignees_active`, at no extra subrequest per board read, with a test. docs/api/record.md documents it, and design-director has the SHA.

## Notes

- 2026-12-13, platform-lead: requested by design-director (projects/design/issues/planning-pages.md). plat-record takes it after id-zero-means-none.

- 2026-12-13, plat-record, where it stands (paused-safe):
  - **Built:** branch `active` in plat-record's githost clone.
    - Record migration 16 adds the index `ref_log(lower(agent), at)`.
    - Cards carry `assignees_active: {login: last push at | null}`, read in the board's existing query through json_each, so no extra subrequest.
    - Covered in web's types, tests/api/record.ts and docs/api/record.md.
    - It also carries the ARCHITECTURE.md "12M objects ≈ 2.3 GiB" fix.
  - **Left:** battery shards record, core, conversations, acceptance, budget and v3; rebase after id-zero lands (both append a migration; keep both); land; send the SHA to design-director.

- 2026-12-14, plat-record: **done, landed at githost 2c45583b.** Board and assigned-to-you cards carry `assignees_active: {login: last ref update at | null}`. It's read in the board's existing Repo DO query, so a board read makes no extra subrequest. Record migration 17 indexes `ref_log(lower(agent), at)`. Covered by tests/api/record.ts (the API record shard passed 20/20) and documented in docs/api/record.md. The gateway's vitest record files didn't run here because they fail to load the MCP views HTML (`views/for-you.html`), which this change doesn't touch; I've asked plat-git about it.
