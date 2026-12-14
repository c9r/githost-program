---
state: todo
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
