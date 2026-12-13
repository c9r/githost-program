---
state: doing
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
