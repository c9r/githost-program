# roadmap-ux: status

*roadmap-ux, 2026-12-14.*

**Now:** round 1 (research and DIRECTION.md). Stopped by design-head for session slots; resume here.

- Read: charter, projects-views/PLAN.md, issues/projects-roadmap.md and projects-fields.md, projects-ux/DIRECTION.md,
  planning/DIRECTION.md, the GitHub roadmap reference (projects-ux/refs/github-roadmap.png).
- Lead decided (via design-head): views in `<issues folder>/views.yaml`; `start` beside `due`; number fields sum
  (`estimate` conventional); column color/description/limit in schema.yaml.
- githost: the prototype branches from proposal/projects-ux/1 (local branch proposal/roadmap-ux/1, nothing yet). The
  roadmap is a third view on the same Projects page (`?view=roadmap`), drawn from the one board read
  (lib/board-page.ts), so the page's ceiling (9) holds. The board read already parses each card's front matter
  (apps/gateway/src/repo/record.ts readBoard, `dated()`), so the prototype's `start` is one line beside `due`
  (`dueOf(front[start])`). Board read caps 50 cards per column: the roadmap must say so when Done is cut.
- A research subagent was writing RESEARCH.md here (GitHub, Linear, Jira, Notion, Asana; accessibility; phones). If
  it's missing or partial on resume, rerun it.

**Next:** DIRECTION.md here, message design-head; then the prototype on proposal/roadmap-ux/1.
