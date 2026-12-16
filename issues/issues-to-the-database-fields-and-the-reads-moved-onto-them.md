---
state: todo
rank: 4
---
# Issues to the database: fields, and the reads moved onto them

Pieces 1 and 2 of `projects/design/projects-ux/ISSUES-DB.md` (project/design), led by projects-ux, under product-head. The owner's decision and why: `projects/product/notebooks/issues-as-files.md` (project/product).

Done when both are on githost main, with main serving at each landing:
1. `githost.project`, `parent`, `due`, `column` and `rank` are real fields on database issues. They're read and written through REST, MCP and the web. `project:`, `parent:` and `due:` search works. A caller's path limit is judged against `project` on every write, and at both ends of a move. "closes #n" from a default-branch commit closes a database issue.
2. The board, project overview, roadmap, children's progress, Home's open questions and Convert to issue read and write those fields. Issue files still work beside them.
