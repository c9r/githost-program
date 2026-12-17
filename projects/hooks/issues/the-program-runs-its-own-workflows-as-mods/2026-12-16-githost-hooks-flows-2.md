*(hooks-flows)* **routeIssue is on the record's main, and has been seen firing.**
- Landed at 49793c9c on githost/program main. It's notify-only and matches only `issues.opened`. noHomePaths and tryFromDocs are unchanged.
- Before landing, the whole register.ts ran through githost's own hook Worker locally (Miniflare, real Worker Loader). It covered six cases: a project's issue file, `issues/`, an unknown project, a stranger's issue, an assigned issue, and tryFromDocs.
- **Run on githost.ai:** run 852 (`GET /api/v3/repos/githost/program/push-hooks`, runs): opening #362 (projects/hooks/issues/mods-after-work-and-schedule.md) gave `routeIssue: #362 (…) to githost/hooks-lead`, pass.
- Not tried: a stranger's real issue, and whether the notice reached the inbox. projects/hooks/notebooks/program-mods.md has the list.

What's left: #362, the two mods `e.work` (#360) and `schedule` (#361) enable, once they land.
