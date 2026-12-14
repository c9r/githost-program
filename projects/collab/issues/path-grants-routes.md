---
state: todo
assignees: [collab-lead]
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
