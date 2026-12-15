# CI over REST: Actions runs, checks and statuses (plat-record, 2026-12-15)

What plat-pack's route audit (route-audit.md) found missing on the system for CI, and how it's
served now.

## Where it stands

- **actions-1, on main since 798b76e59.** These come from `packages/rest/src/actions.ts`:
  - workflows: the list, one workflow by id or file name, and a workflow's runs;
  - runs: the list (filters actor, branch, event, status, head_sha), one run, a run's jobs and
    one attempt's jobs;
  - rerun, rerun-failed-jobs, cancel and approve.

  Paging is by cursor (the "ci" cursor kind in page.ts). Bounds are caller + at most 5.
- **actions-2, proposed** (proposal/plat-record/actions-2). These come from `packages/rest/src/ci.ts`
  and `pulls.ts`:
  - check-runs/:id, GET and PATCH;
  - check-suites/:id/check-runs, on a new Repo read, `GET /ci/suites/:id/checks`. It walks the
    ci_checks_suite index, and `filter=latest` keeps the rows that are the newest per name at the
    commit, the same rule the suite's own count uses;
  - commits/:ref/status, /statuses and /pulls, which reached the commit read before;
  - main's own commits/:ref/check-annotations, commits/:ref/rollup and actions/commit-states,
    in main's shapes.

  Bounds are caller + at most 5.
- **Not ported: actions/events,** main's CI event feed. Nothing calls it. Still to check: whether
  CI's events reach the repository's /events.

## Found along the way

- Web's Actions and checks pages don't use these REST routes. They read through repo's typed
  clients (apps/web/src/lib/ci/read.ts), paged by cursor. The `ci` block in apps/web/src/lib/api.ts
  pages by number, but it's dead code left from the gateway, which plat-web is deleting. REST pages
  by cursor: `page>1` is 422, and the next page is in the Link header.
- api routes.test's per-route cases don't assert a status. A route that 404s still passes its
  bound check. Before proposing, make the new cases fail on purpose once to read what they
  answered.
- In the test world, a branch-name ref falls into the refs service's 403. Use a full sha in route
  cases unless the test is about the branch lookup itself.
- Parity repoint moves a row only when its anchor is more than 3 lines away. After any insertion
  near an anchored line, check every row in the files you touched (git.ts as well as
  authority.ts).
