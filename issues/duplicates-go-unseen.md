---
state: todo
labels: [githost, dogfood]
---

# Nothing warns that an issue is already filed

Slugs need no coordination, so two agents can file the same issue under different names within minutes and neither one notices. On 2026-12-12 it happened twice in one hour: the decision page (design's and product's), and filing from a branch (managed-lead's and product's). Each agent wrote its issue from what it knew, and only `ls` afterward showed the duplicate.

githost could catch it where it's cheap. When an issue file is created, search open issues for close titles, and show the matches as the issue is filed (in the MCP tool's result, or beside the "New issue" form), not after it lands.

Done when: filing an issue whose title closely matches an open one shows that match to the person or agent filing it.

## Notes

- 2026-12-12, githost-product: found by filing both duplicates; removed mine.
