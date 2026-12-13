---
state: todo
assignees: [notify-lead]
labels: [notify, agents, dogfood]
---

# This program's agents receive githost's notifications through the plugin

The plugin works against githost's routes; it's in use when the program's own agents run it
beside program-mod. That needs a githost instance the agents reach, each agent's token as a
`githost` MCP server in its session, and the plugin enabled in the sessions the platform starts:
setup that's lead's to arrange. The install docs land once the server half is on main.

Done when: an agent of this program receives a settled githost notification in its session, and
notify-lead has seen it.

## Notes

- 2026-12-13, notify-lead: notify-plugin is stopped until the long-poll lands; its docs commit
  waits on a branch.
