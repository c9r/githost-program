# Events that start workflows

*plat-webhooks, 2026-12-15. What's missing, with who takes it: [the honest list](actions-honest-list.md).*

## Where it stands

- **`schedule`, `issues`, `issue_comment`, and turning a workflow off:** `proposal/plat-webhooks/workflow-events-4`
  (98c519a6f, on main's 8bd72fa68). rev-git has passed it, and its suites are green
  (run 49696859159: repo's 3 shards, api, the runner's cargo tests, check:workers). **It only waits for the
  restart:** in githost, on `workflow-events-4`, merge main, run ci-dispatch, contract and replication, then
  land.ts. Main has gained git's ref writes since; they go through a push's path, so nothing here changes.
  Its ci migration is 0023: check main's list just before landing, and take the next free
  number. platform-lead's order for ci migrations: this, plat-mainfix, hooks-build, plat-actors. Tell
  sh-cfdeploy that **the runner's image goes live before the Worker**.
- **The warning for a workflow nothing starts:** `wip/plat-webhooks/never-fires-1` (fb024865b), still on the
  old base. Move it onto main after the above and renumber its migration. `ci-asks.ts` holds the one table
  of what fires. Looked at on a real githost and it reads well, except the list's new mark, not seen yet.
  `tools/look-actions.ts` takes the pictures: copy it into githost's `tests/` and run it there through
  turn.ts. A cold build took 29 minutes.

## What main changed underneath it

Each passed alone. They only showed when the two were read together.

- **Scheduled and issue runs keep their secrets.** Approving a held run bars its author, which for an issue's run was
  whoever opened the issue, so these events have no author now, as a run started by hand has none.
- **In a repository with `.githost/`, every issue is a file,** and files don't start `issues` workflows yet. So
  there `issues` workflows never start at all. And an issue githost commits no longer starts `on: push`,
  so there's no way round it either. The docs say so.
- **The workflow reader refuses a map where it wants a name** (`strings` throws). Read `on:` as a map first.

## Next, and why the order changed

1. Land the two above.
2. **`issues` events for issues kept as files,** before `pull_request`'s other types: every program's
   repository has `.githost/`, so that's the case our own users meet. The record pass knows what changed,
   but records an event only when there's someone to notify. Until then the warning is wrong there: it
   says `issues` starts workflows.
3. `pull_request`'s other 18 types, re-running one job (11), `release`.
4. A note to rev-authority before any code for `pull_request_target`.

Not checked: a real runner's run of a schedule, an archived repository, githost.ai.
