---
state: todo
assignees: [plat-git]
labels: [typescript, mcp]
---

# MCP tools carry per-call state through module-level WeakMaps

show_for_you and show_project keep their per-call state in module-level `WeakMap<Args, …>`s (`gathered`, and the decision files read), because mcp.ts passes plan, each step and shape only (status, data, args, ctx). That is a hidden side channel beside the call it belongs to, and the reason for the casts plat-d1 noted on edd2ddb5.

Done when: `Tool<S>` has a typed per-call state that mcp.ts creates once per call and passes to plan, every step and shape; show_for_you's and show_project's `S` are their own types; both WeakMaps are gone, with no casts on that state; tools without state are unchanged.

## Notes

- 2026-12-14, platform-lead: plat-git's design, after ci-test-times-out-under-load.
