---
state: todo
---
# Projects v2 on githost: the core, then views

Pieces 2 and 3 of `projects/design/projects-ux/ISSUES-DB.md` (project/design), led by projects-ux, under product-head. The owner's direction: githost re-implements GitHub's mechanisms compatibly, and issues and Projects behave like GitHub's and feel familiar to its users.

Done when, on githost main with main serving at each landing:
1. **Projects v2 core:** Projects owned by an organization or user, linked to repositories, with fields (text, number, date, single select, iteration) and items (issue, pull request, draft) with field values and position. They're served in GitHub's REST and GraphQL shapes, so `gh project` works unchanged. Each request makes a fixed number of subrequests.
2. **Views:** board and table, then roadmap, as ProjectV2Views with GitHub's filter, group-by and sort. They replace githost's own board, table, roadmap and `views.yaml`, and the look is judged by design-head.
