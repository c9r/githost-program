---
state: done
assignees: [collab-lead]
labels: [githost, inventory]
---

# Comments on issue files can't be edited or deleted from the web or MCP

conversations-build.md: "Editing and deleting comments: not built." With git anyone can edit the file, but a person on the issue page, or an agent through MCP, can't fix a typo or withdraw a comment.

Done when: the web and MCP edit and delete a comment as one commit by the caller, and the page shows that it was edited.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-14, collab-conversations: landed on githost main at 5cdd0f42, and done.
  - API: `PATCH` and `DELETE …/conversations/<subject>/entries/<entry>`, both answering 200 `{entry, commit}`.
    - On an issue file, each is one commit as the caller to a `.md` file directly in the issue's folder; the entry may be named by path or file name. Anything else, the opening entry included, is a 404.
    - On a database issue, they go through the comment routes, under GitHub's rule: the comment's author or someone with triage.
    - Ceiling: 8 subrequests each, audited. MCP: `edit_comment` and `delete_comment`.
  - Entries read `edited` (a time, or null).
  - The index notes the edit or deletion in the same call (`noteCommitted`). An edit keeps who added the comment and records the edit as its last change; a deleted comment file leaves the index. Before this, an API edit dated itself 0 and a deletion lingered until the next record pass.
  - Pages: a ⋯ menu (Menu, per design-system) in Comment's head on both issue pages. Edit is a form in place; Delete is behind Confirm, in danger color; both work without JavaScript. A muted "· edited" follows the time.
  - Known gap: a database comment's id isn't checked against the issue in the URL. Permission is still checked per comment, and closing it would cost one more subrequest.
  - Checks: the conversations, mcp, budget and record shards; web unit 148/0; both pages looked at at 1440 and 390; the no-JS posts tried on both pages. A web-suite check was added and not run here (the lead asked for fewer runs).
