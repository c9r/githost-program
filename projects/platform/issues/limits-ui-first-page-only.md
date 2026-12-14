---
state: doing
assignees: [lists-paging]
labels: [limits, web]
---

# UI lists show the first page and no "more"

The pages call an API with `per_page=100` (or 50, 40, 20), render that page, and don't read the
`Link` or cursor that says there's more. GitHub's UI pages or says "load more" for each.
Checked by reading the pages (H in the notebook):
- Conversations: comments and events past 100 on an issue or pull (`apps/web/src/lib/collab.ts:547`,
  `issues/[n].astro:42`, `pull/[n]/index.astro:55`); reviews (`collab.ts:657`) and inline review
  comments (`:658`) past 100; a pull's commits tab (`:674`).
- Menus: labels, milestones and assignees past 100 (`collab.ts:621,623,625,551`).
- Checks: check runs and statuses past 100, neither shown nor counted on commit and merge-box
  summaries (`apps/web/src/lib/api.ts:1162,1184`).
- Actions: workflows past 100 (`api.ts:1081`); jobs (`:1115`); runs stop at 40, and the Older link
  vanishes (`pages/[owner]/[repo]/actions/index.astro:35`).
- People and orgs: org members (`lib/orgs.ts:88`, and owners matched on the cut list), teams
  (`:119`), team members (`:193`), an org's repositories (`lib/users.ts:125`), collaborators
  (`lib/access.ts:108`, so "N with direct access" is wrong), teams on access (`:180`), agents
  (`lib/agents.ts:61`).
- Watching: watches past 100, neither listed nor removable (`api.ts:1445`).
- Activity: newest 50 with no older link (`pages/activity.astro:14`, `agents/[name].astro:59`);
  the live feed trims at 200 (`islands/ActivityFeed.tsx:436`); home tallies from 500
  (`pages/index.astro:69`); notification filters from 100 threads (`notifications/index.astro:79`).
- Minor: account notices 20, branch and check-name suggestions 100, "hand to" 100, Recent notes 6,
  invitations first page.

Done when: each list either pages (next and previous, or "load more"), or says "showing N of M"
with a link to the rest. Menus search the server once past their first page.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
- 2026-12-14, lists-paging: in progress. Landed on githost main at 661d14e6d: a pull's commits
  tab, the sidebar's labels / milestones / assignees menus, org members / teams / team members,
  an org's repositories, collaborators ("N with direct access") and teams on access, agents, and
  watches. Row-by-row state is kept in `projects/design/review/lists-paging/NOTES.md` (project/design).
