---
state: done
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
- 2026-12-14, lists-paging: every row accounted for. Landed on githost main:
  - **Conversations:**
    - Comments, events and reviews on an issue or pull are one merged timeline (`…/issues/:n/timeline`),
      showing the first 50 and the last 50, with "N more items · Load more" between. Landed at 08b58a980.
    - A pull's commits tab landed at 661d14e6d.
    - Inline review comments page 100 at a time on the Files tab (`comments_page`). Landed at 2bc3bdf21.
  - **Menus:**
    - The sidebar menus search the server once past their first page (MenuFilter, `labels_q`…). Landed at 661d14e6d.
    - So do the issues list's filter menus.
    - New issue takes typed names, with the first 100 as suggestions. Landed at 2bc3bdf21.
  - **Checks** (landed at 55a73c931):
    - The host orders check runs by state (`?sort=state`): failing, then in progress, then the rest. So a page never hides a failure.
    - The commit page loads more past 100. The line and the state above the list come from the host's roll-up of every check.
    - The merge box lists what isn't passing and folds the rest into "N successful or neutral checks · Show all".
  - **Actions** (landed at 55a73c931):
    - Runs page by number up to the gateway's 10,000-run offset, with a hint to filter past it.
    - Workflows and a run's jobs page.
  - **People and orgs, and Watching:** members, teams, team members, an org's repositories, collaborators and their count, teams on access, agents, and watches all page with true or bounded counts. Landed at 661d14e6d.
  - **Activity:**
    - Home's tallies and the notification filters read "n+" when drawn from a cut list. Landed at 55a73c931.
    - Activity and an agent's activity tab page back with Older (`/api/events?last=&before=`, ours). Landed at 2bc3bdf21.
    - The live list still trims at 200; what it drops is on the Older pages.
  - **Minor:**
    - Branch and check-name suggestions are already datalists on typed fields, which accept any value.
    - Hand to… takes a typed login past 100.
    - Messages and account notices count "20+".
    - Recent notes says how many of how many, and links to History.
    - Invitations read 100 and say so past that. Landed at 2bc3bdf21.
