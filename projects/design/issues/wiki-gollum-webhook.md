---
state: todo
assignees: []
labels: [wiki, webhooks]
---

# Nothing tells an integration that a wiki page changed

GitHub sends a webhook named `gollum` when someone creates or updates a wiki page, to repositories,
organizations and apps that ask for it. Its payload lists the pages updated. githost has no such
event: a search of the API's, repository's and shared code on 2026-12-18 found none.

It matters to anyone who posts wiki changes to a chat, mirrors a wiki, or starts a workflow from one:
their integration moves here and goes quiet, with nothing to say why.

A wiki is a repository of its own here (`owner/x.wiki`), and a save in the browser, an MCP save and a
git push all end as a commit to it. One event from there would cover all three.

Done when: a repository's webhook subscribed to `gollum` gets one delivery for an edit made in the
browser, by MCP and by git push, with the pages it touched in GitHub's shape, and a repository whose
wiki is private sends it only to its own hooks.

## Notes

- 2026-12-18, wiki-pages: from GitHub's webhook reference. Not checked there: whether one delivery
  covers several pages from one push, and whether deleting or renaming a page sends it. Check both
  before building. Whether a workflow can be started `on: gollum` belongs with the same work.
