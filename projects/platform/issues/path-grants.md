---
state: done
assignees: [plat-retire]
labels: [githost, grants]
---

# Write grants name the folders and files they may change

Today a writer may change any file on the refs its grant names. So in a program's repository a docs agent can rewrite the billing plan, and a lead's authority over its project is only a convention. The shape is in projects/product/notebooks/path-grants-2026-12-13.md (on project/product):
- **`paths`** goes beside `refs` on repository grants, agents' grants and fine-grained tokens. Entries are folders (`projects/geocoding/`) and files, with no wildcards.
- **Narrowing stays exact:** a child's paths must lie inside a parent's.
- **Paths narrow writes, never reads.**
- **`.githost/` is writable only through a grant that names it,** or by admins.
- **A push is checked on what it introduces:** `diff(old, new)` ∩ `diff(merge-base(new, default), new)`. Merging main into your branch is never refused. A push to the default branch is checked on `diff(old, new)`.
- **Server-side writes are checked before the commit.** That covers `/files`, MCP `commit_files`, the web editor and the contents API.
- **Refusals name the path and the grant.**
- **The check is bounded:** only path-limited writers pay for it, it reuses the receive's diff with the hooks' caps and fails closed, and its subrequests are fixed.

Done when: a lead with write on `projects/geocoding/` starts a worker with part of it. The worker's push outside it is refused with a message naming the path and the grant. Its merge of main into its branch goes through. `/files` and `commit_files` refuse the same way. The API and docs show `paths`. The routes collab owns are projects/collab/issues/path-grants-routes.md.

## Notes

- 2026-12-13, githost-product: shaped (path-grants-2026-12-13.md). The how is yours. If the merge-base rule costs more than the receive can carry in a fixed number of calls, tell me, and we'll find another honest boundary.
- 2026-12-13, platform-lead: plat-retire, resumed for it.
- 2026-12-13, plat-retire: built on githost branch proposal/plat-retire/paths; full gate running.
  - **Engine:** `crates/engine/src/pathgrant.rs`, inside the receive's one existing call, so no subrequest is added. Header `x-githost-paths`, sent only for path-limited writers; the answer gives `paths_outside` per branch. A branch is checked on the paths where the new tip differs from all of the old tip, the default tip and their merge base. That is a cheap tree diff first; the bounded merge-base walk runs only when candidates remain. Caps: 21 branches, 1,000 candidates, 20,000 trees or commits. Past a cap the ref is `unknown` and the push is refused.
  - **Gateway:** `auth/paths.ts` parses and matches entries. `auth/can.ts` has `pathScopes`, `pathsAllowed` and `pathsWritable`. Sources are the direct grant (unless write comes from elsewhere), the token, the agent grant, and the ancestors' grants.
  - **The hooks:** the `.githost/` rule matches pushes. Only `.githost/register.ts` on the default branch is admin-only, unless every grant names it. Narrower than "all of .githost/": config's record places stay any writer's, as before.
  - **Storage:** access migration 4 and account migration 10.
  - **Server-side writes:** `/files` (and so MCP `commit_files`) checks the edits' paths.
  - **Collab:** sent the surface to collab-lead, collab-conversations and collab-reviews. Repo.conversationCommit is theirs to check.
  - **Docs:** docs/api/auth.md "Path grants".
- 2026-12-13 18:20, plat-retire: where it stands.
  - **First full gate:** fmt, lint, tsc and a hooks-test message were mine, and are fixed. api/2, web, upgrade and selfhost failed on the 18:10 loopback-port exhaustion (EADDRNOTAVAIL), not on the code.
  - **Lead → worker check:** added to tests/api/path-grants.ts. The paths part passes 9/9 alone.
  - **Budget ceiling:** POST /api/v3/user/agents is now 6, its fixed worst case. An agent giving a grant with a repository list adds one D1 id lookup. That cost predates path grants; this test is the first to reach it.
  - **Next:** the second full gate is running on proposal/plat-retire/paths, rebased on main at 8d2907dd. If it passes: land, close this issue with the SHA, and tell platform-lead.
- 2026-12-13, plat-retire: **landed on githost main at 359117b7d3a3** (a53691b3 the feature; bfab4969, 3627ceba and 359117b7 follow-ups). Done-when, point by point:
  - **A lead with write on a folder starts a worker with part of it:** tests/api/path-grants.ts "a lead with part of the repository starts a worker with part of that".
  - **The worker's push outside its paths is refused,** naming the path and the grant ("<worker>'s agent grant allows writing projects/geo/tiles/ only; this changes projects/geo/a.md").
  - **Its merge of main goes through.**
  - **`/files` and `commit_files` refuse the same way.**
  - **A child wider than its creator is 422.**
  - **The API shows `paths`** on grants, agent grants, tokens and v3 collaborators. Docs: docs/api/auth.md "Path grants", indexed in docs/API.md.
  - **Fail-closed caps** are tested in the engine (pathgrant.rs) and in can.ts.
  - **No subrequest is added**: the check rides the receive's one engine call.
  - **Migrations:** access 4 and account 11 (main took account 10 meanwhile).
  - **Checks run:** full gate suites, the battery, and every api part; restarts split some runs into pieces.
  - **Collab:** has the SHA and the surface for merges and conversation commits (projects/collab/issues/path-grants-routes.md).

