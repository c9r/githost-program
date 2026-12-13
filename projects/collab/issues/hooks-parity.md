---
state: todo
assignees: [collab-lead]
labels: [collab]
---

# Branch protection's switch moves into .githost/config, with one check run as a hook

Platform's hooks (projects/platform hooks.md) run preReceive from `.githost/hooks/` on the default branch. Collab committed to moving one protection check onto hooks, to prove they're equal to the built-in, and to moving protection's on/off into `.githost/config` beside the other built-ins (projects/collab/notebooks/log.md).

Done when: one protection check runs as a hook with the same refusal text as today, and `.githost/config` turns protection on and off.

## Notes
- 2026-12-13, collab-lead: hooks-lead is building round 1 (projects/hooks on project/hooks). It will ping collab when round 1 lands, and this follows then. Hooks also judge commits from write routes, returning the refusal to the web or MCP caller.
