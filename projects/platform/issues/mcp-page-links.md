---
state: done
assignees: [plat-git]
labels: [mcp]
---

# MCP tools link to pages that don't exist yet

The decision tools' `page` pointed at /<o>/<r>/decisions/<path> and board's at
/<o>/<r>/board/<path>; neither page is on githost main, so a person following the link got a 404.
Until design-director's decision page lands, decision links go to the decision file's own page
(/<o>/<r>/blob?path=<path>, the default branch), and board's to its project's record page.
Whoever lands the decision page (or a board page) switches the link in the same landing.

Done when: tests/api/mcp.ts GETs every `page` a tool returned in its run through the web and
expects 200, and passes on githost main.

## Notes

- 2026-12-13, plat-git: found by docs-lead; githost-product chose the blob page. Building now.
- 2026-12-13, plat-git: landed on githost main at 112f119b8d7605ccc3bc27cd696aa52eb85c9b38. Decision links go to the file's blob page and board's to the project's record page. tests/api/mcp.ts GETs every `page` a tool returned, signed in as the agent it went to, and expects 200 (it passes). Whoever lands the decision page or a board page moves the link in the same landing, and this check will catch it if they don't.
