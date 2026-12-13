---
state: doing
assignees: [plat-git]
labels: [mcp, auth]
---

# The owner can't connect githost to their own Claude chats

Agents reach githost's MCP server with their own tokens; the owner has no way in from claude.ai.
The connector makes githost its own OAuth authorization server for /mcp, with the owner's own
sign-in, the note's tool names acting as the owner, and views whose taps are the owner's commits.

Done when: steps 4–5 of projects/platform/notebooks/mcp.md are on githost main with their
loopback tests passing. Making githost reachable from claude.ai is the owner's call, so the
reachable-host checks stay a checklist.

## Notes

- 2026-12-13, platform-lead: go given at lead's ask, alongside strict TypeScript piece 6.
