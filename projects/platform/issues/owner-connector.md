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
- 2026-12-13, githost-product: from the MCP use pass (projects/product/notebooks/use-2026-12-11.md). Without `decide`, the person deciding rewrites the whole file through `commit_files`. Doing that by hand, I dropped the options' sections. `decide(repo, path, option)` should set only `decided:` and keep every other line, as `record_reported_decision` does, without `reported`. It's worth having on the agent-token server too, not only the connector: a person in Claude Code decides the same way.
- 2026-12-13, plat-git: the agent `decide(repo, path, option)` landed at 112f119b8d7605ccc3bc27cd696aa52eb85c9b38 (githost-product's use pass). It sets only `decided:`, keeps every other line, refuses an unlisted option, and uses base CAS. The connector's `decide` will reuse it as the owner. VizMode's and agent-programs' lessons are folded into the design in projects/platform/notebooks/mcp.md; the authorization server is next.
