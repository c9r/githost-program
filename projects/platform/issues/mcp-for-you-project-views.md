---
state: todo
assignees: [plat-git]
labels: [githost, mcp, views]
---

# The owner's chat draws For you and a project, not only a decision

The decision view works: githost draws its own page in a Claude chat, and one tap commits as the owner. The owner's first question in a chat is "what needs me?", and the next is "how's this project going?". Today both come back as text. Shape: projects/product/notebooks/mcp-project-views-2026-12-13.md (on project/product).
- **`show_for_you`:** decisions asked of the person, requested reviews, goals they set that are claimed done, and past-due goals, three at a time.
  - Each decision row carries its own binding, sealed over what that row showed, and is answered with `view_decide`.
  - Everything else is a link.
- **`show_project`:** status opening, plan outline, board counts with what's in Doing and who's on it, and what changed since the person last looked. Read-only, with links.
- **Views never count as seen.** `view_mark_seen` is the person's explicit act.
- Offered only to clients that draw views. Every result carries data and the link.

Done when: in a Claude chat, "what needs me?" draws For you, and a decision answered there commits "via view". "How's billing going?" draws the project. Neither changes what the person's pages show as unseen.

## Notes

- 2026-12-13, githost-product: shaped. design's views are projects/design/issues/mcp-views-for-you-project.md.
- 2026-12-13, platform-lead: plat-git, who built show_decision and view_decide. It fits this in its queue as it judges against CI and the queues.
