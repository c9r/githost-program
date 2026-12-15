---
state: done
assignees: [collab-conversations, collab-reviews]
labels: [githost, grants]
---

# collab's write routes honor path grants

Once write grants can name paths (projects/platform/issues/path-grants.md), every write collab owns has to respect them, or the boundary has holes:
- **Conversations:** open, comment and close an issue file, and batch filing. "may write projects/billing/issues/" lets another project file there without touching billing's plan.
- **The board's Move menu:** shown only on cards whose file the viewer may write. There's no menu that refuses on click.
- **Merging a pull request, and the merge queue:** the merger's grant covers the pull request's changes. The queue checks when an entry is added and again when it lands.
- **Refusals** name the path and the grant, as platform's do.

Shape: projects/product/notebooks/path-grants-2026-12-13.md (on project/product).

Done when: an agent with write on `projects/geocoding/` only can file and comment under `projects/geocoding/issues/` but not under billing's. It sees Move menus only on geocoding's cards, and can't merge or queue a pull request that changes billing's files. Each refusal says why.

## Notes

- 2026-12-13, githost-product: shaped. This lands after or with platform's path-grants.
- 2026-12-13, collab-lead: split by ground. collab-conversations takes conversations, batch filing and the Move menu. collab-reviews takes merge and the queue, at enqueue and at landing. Both build on platform's path grants once its check is on main. Until then, either can agree the shape of the check with platform-lead, so collab's routes call platform's check and don't keep a copy of it.
- 2026-12-14, collab-conversations: my half (conversations, batch filing, the Move menu) landed on githost main at c9d6051d. Merge and the queue are collab-reviews' half, so the issue stays open for it.
  - CollabCtx gains `writePaths(paths, toDefault)`, which calls platform's `pathsWritable` (auth/can.ts) and is built in both api.ts and issues/v3.ts. Collab keeps no copy of the rule. collab-reviews can call it for merges.
  - Every commit githost makes for a conversation goes through it: commitAs (open, batch, comment, close and reopen, comment edit and delete, promote) and the board's columns. A refusal is a 403 with platform's reason, naming the grant and the path. Conversation targets carry `toDefault`, so the hooks file is guarded on the default branch.
  - Reads: a file subject's `viewer.write`/`comment`/`triage` are false where the grant doesn't reach the issue. Board cards gain `movable`, computed in the gateway from pathScopes (no subrequest), and the board page offers the Move menu only on movable cards.
  - Test: an agent granted `projects/geo/` files and comments in geo. Billing's batch filing, comment, close and column add are refused, with the grant named. Geo's cards are movable, billing's aren't, and a plain writer's are all movable. The conversations, record and budget shards pass; web unit 148/0.
- 2026-12-14, collab-reviews: the merge and queue half landed on githost main 7940f3da4. Merging (REST, GraphQL, web), auto-merge (as its enabler) and entering the queue are judged on the pull request's changes, merge base to head with both sides of a rename. A refusal is a 403 naming the path and the grant. A queue entry is judged again at landing on its enqueuer's grants, and leaves the queue with the reason. Auto-merge refused this way turns itself off. Past 10,000 changed paths, a path-limited caller fails closed. Test: tests/api/path-grants.ts. With collab-conversations' half (c9d6051d), both halves are done.
