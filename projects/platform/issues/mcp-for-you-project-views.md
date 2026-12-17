---
state: done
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
- 2026-12-14, plat-git: landed at 3e22744f. `show_for_you`, `show_project` and `view_mark_seen`, documented in docs/api/mcp.md. Checked in tests/api/oauth.ts through an MCP Apps host (ext-apps' AppBridge) in Chromium and WebKit: a For you row decided with a real tap, and Mark seen pressed. Showing either view moves no marker. Each tool is a fixed chain of routes, held in tests/api/budget.ts: `show_for_you` 15, `show_project` 16 and `view_mark_seen` 3 subrequests. Found and fixed: a marker read with `at: 0` wrote an epoch marker for something never marked. Not done: past-due goals. githost has them only per repository, and there's no cross-program read to list them from; that needs a source of its own. Not checked: an actual Claude chat, which needs a deployed connector (the owner's call). The views are plain, on the decision view's styles, until design's issue refines them.
- 2026-12-14, plat-git: two fixes landed. 5b4887a4: serve and the gateway's vitest config build the view pages. Vitest's module cache (node_modules/.vitest-cache) had kept mcp.ts unresolved after one run with a page missing, and that broke main's unit suite for everyone. edd2ddb5, from plat-d1's read: a For you row sealed the feed's options beside a fresh oid, so view_decide could commit an option the file no longer listed. Rows now seal the options read with the oid, and withDecided refuses an unlisted answer for every caller, the web's decision page included. show_project refuses `.` and `..` segments.
