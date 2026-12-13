---
state: done
assignees: [plat-record]
labels: [record, mcp]
---

# The record's `places` doesn't name the decisions or issues folders

`record.places` gives `status`, `plan`, `include`, `exclude` and `branch`, but not `decisions:` or `issues:`. `ask_decision`'s note tells the agent to find the decisions folder in "the record's `places`", and it isn't there, so the agent has to read `.githost/config` itself.

Done when: `places` includes `decisions` and `issues` as the config sets them.

## Notes

- 2026-12-13, githost-product: from the MCP use pass.
- 2026-12-13, plat-record: done in githost 9ddf71da. `places` has `issues` and `decisions`: the first folder each key names, slashes trimmed, or null.
