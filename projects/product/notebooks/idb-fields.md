# idb-fields: issues to the database, piece 1 (githost/program#376)

*idb-fields, started 2026-12-16. Building for projects-ux, whose shape is
`projects/design/projects-ux/ISSUES-DB.md` on project/design.*

## Where it stands

- **Sub-issues** are built and landing on githost main (branch `proposal/idb-fields/1`). See below.
- **Next: issue types.** After that, the `parent-issue:` search qualifier, MCP (`open_issue`/`update_issue`
  `parent`, `issue` showing sub-issues), the `sub_issues` webhook, and the web sidebar.
- Projects v2 (column, rank, due) went to a second worker (projects-ux, 2026-12-16). It isn't mine.

## The shape changed twice on day one

1. The first plan put `project`, `parent`, `due`, `column` and `rank` on the issue as `githost` fields.
2. product-head relayed the owner's principle: agents work as developers do on GitHub. So parent became sub-issues, and column, rank and due became a Project's fields.
3. The owner then went further: re-implement GitHub's model compatibly, with no `githost` fields on
   issues at all. That means Projects owned by an org or user, cross-repository items, and views.
   projects-ux rewrote the plan around it.

Nothing had been built when the shape changed, so nothing was lost. Two leftovers belong to the
Projects worker: `issues.board_state` and `board_rank` (issues migration 12) become a Project item's
Status and position.

## Checked

- **"closes #n" from a direct commit already closes a database issue.**
  apps/repo/src/issues/issues-closing.ts arms a range on any move of the default branch, credited to
  the pusher. apps/repo/test/closing.test.ts covers it ("reads only the default branch's new commits…").
- **GitHub's REST API for Projects** covers items: list, get, add, update field values (date,
  single-select), delete. It has no position, and it can't create a project or a field. Those are
  GraphQL only: `updateProjectV2ItemPosition`, `createProjectV2`, `createProjectV2Field`. Projects are
  owned by an org or a user, never by a repository. I passed this to projects-ux.

## Sub-issues: what was built and why

- **Storage.** Migration issues/0014 adds `issues.parent` and `issues.sub_position`, rather than a new
  table. The link only ever joins two rows of one repository, and the export classification stays as
  it is. Order is an integer renumbered on every move. That stays bounded because a parent has at most
  100 sub-issues.
- **GitHub's rules.** At most 100 sub-issues under a parent and 8 levels of nesting. One parent each;
  `replace_parent` moves one. No loops, checked with a recursive CTE walking up from the parent.
  Never a pull request. Writes take triage, as labels and assignees do.
- **Same repository only.** GitHub allows a sub-issue in another repository of the same owner. But
  githost's issue `id` is its number, so a `sub_issue_id` names an issue only within the repository
  it's in. A cross-repository sub-issue would need a global issue id first.
- **Answers.** Each write answers the parent, as GitHub's do. An issue carries `sub_issues_summary`
  and `parent_issue_url`. `completed` counts every closed sub-issue, whatever its state_reason. I
  haven't checked GitHub's exact rule on that.
- **Timeline.** The events `sub_issue_added`/`_removed` go on the parent and `parent_issue_added`/
  `_removed` on the child, each as a Repo event too (`issues.sub_issue_added` and the rest). The web
  draws them. The REST timeline gives the event name only. GitHub's webhook `sub_issues` isn't sent
  yet.
- **GraphQL, and the subrequest bound.** gh's `issue view` query asks for `parent`, `subIssues` and
  `subIssuesSummary` alongside everything else. Loading the parent as an issue (2) and the sub-issues
  as a page (2) would have taken that query to 13 subrequests against the limit of 10. So I added one
  read, `GET /issues/:n/family`: the parent and the sub-issues with their number, title and state,
  costing 1. It loads as a plan level, `family`. Nodes reached through it carry the level
  `issueHead`, and a new plan map, `NEEDED_UNLESS`, makes `title`, `state`, `closed` and
  `stateReason` free on them. Any other field of a parent or sub-issue loads that issue. gh's query
  now plans at 10.
- **Issue files.** Issue files keep their front-matter parent. On a file's number the sub-issue
  routes answer empty, 404 or 422 with the file's path. The import (piece 3) turns file parents into
  sub-issues.

## Noticed, not mine

- apps/repo test/ci-dispatch.test.ts, "reads a fork pull's commit with the fork's packs borrowed",
  fails on main as well (checked 2026-12-16).
- land.ts changed while I was using it. A stale copy dies with a ReferenceError (`queued` before
  initialization) rather than its intended message.

## Issue types: design notes (next)

- GitHub's issue types are an organization's: `/orgs/{org}/issue-types`. User-owned repositories
  have none. They belong in the Tenant as an aspect of their own, shaped like `places`.
- An issue's type has to be on the issue's read (GitHub's issue JSON carries the type object), and
  reading the Tenant on every issue read costs a subrequest. Nothing yet pushes a change from the
  Tenant to all of an owner's repositories, so a rename or delete would need a new bounded fan-out
  through the queue, a few repositories per message. That's the pattern the Projects plan uses too.
