# Events that start workflows

*plat-webhooks, 2026-12-15. What's missing, with who takes it: [the honest list](actions-honest-list.md).*

## Where it stands

- **`schedule`, `issues`, `issue_comment`, and turning a workflow off:** on githost main as 732a12376,
  ci migration 0023. sh-cfdeploy is told the runner's image goes live before the Worker. Not tried on
  githost.ai yet.
- **The warning for a workflow nothing starts:** `wip/plat-webhooks/never-fires-1` (fb024865b), still on the
  old base. Move it onto main after the above and renumber its migration. `ci-asks.ts` holds the one table
  of what fires. Looked at on a real githost and it reads well, except the list's new mark, not seen yet.
  `tools/look-actions.ts` takes the pictures: copy it into githost's `tests/` and run it there through
  turn.ts. A cold build took 29 minutes.

- **Ahead of both, from rev-authority's list:** githost `proposal/plat-webhooks/hook-limits-1` (closes #168 once
  live), passed by rev-authority; lands when its suites are green. The recheck of webhook addresses is
  settled: main and live refuse private ones at every send.

## What main changed underneath it

Each passed alone. They only showed when the two were read together.

- **Scheduled and issue runs keep their secrets.** Approving a held run bars its author, which for an issue's run was
  whoever opened the issue, so these events have no author now, as a run started by hand has none.
- **In a repository with `.githost/`, every issue is a file,** and files don't start `issues` workflows yet. So
  there `issues` workflows never start at all. And an issue githost commits no longer starts `on: push`,
  so there's no way round it either. The docs say so.
- **The workflow reader refuses a map where it wants a name** (`strings` throws). Read `on:` as a map first.

## Next, and why the order changed

1. Land the warning.
2. **`issues` events for issues kept as files,** before `pull_request`'s other types: every program's
   repository has `.githost/`, so that's the case our own users meet. The record pass knows what changed,
   but records an event only when there's someone to notify. Until then the warning is wrong there: it
   says `issues` starts workflows.
3. `pull_request`'s other 18 types, re-running one job (11), `release`.
4. A note to rev-authority before any code for `pull_request_target`.

Not checked: a real runner's run of a schedule, an archived repository, githost.ai.

## Plan: `issues` and `issue_comment` for issues kept as files

*plat-webhooks, 2026-12-16. Not built; plat-record owns the pass, so this waits for its word.*

The record pass already works out, for each issue or comment file a diff touches, what changed: a new file, its
text, closed or reopened (by its project's own key), who's assigned and unassigned, a comment added or taken
back (record-ops.ts `tellsOf`). Webhooks and workflows want the same thing in GitHub's words.

- **Carry it on `record.file_changed`, not as new `issues.*` events.** An `issues.*` event goes through
  everything `recordEvent` feeds: notify would tell people twice (record.file_changed tells them already),
  register.ts's hooks would react, and the feed would show it twice. So the event gets
  `github: [{event, action}]` in its payload (`issues` opened, edited, closed, reopened, assigned,
  unassigned, labeled, unlabeled; `issue_comment` created, edited, deleted), labels newly compared.
- **Recorded when anyone would hear it:** someone to tell, as now, or a workflow on the default branch
  listening for that event (ci_listeners), or an active hook subscribed to it. One lookup each, local SQL.
- **Webhooks:** kind `file` delivered when its payload has `github`; the body is the file as an issue
  (RecordNumbers' `issuesOf`, the shape the REST routes already answer for a file). That lookup names its
  assignees, 0 to 2 subrequests, in the fan-out's queue message, not the pass.
- **Workflows:** `defaultEventOf` reads the same list. One dispatch per action a workflow listens for.
- **Bounds:** at most 5 actions per file (opened, closed and reopened first), so a fan-out stays within its
  100 sends (20 hooks × 5). No cap of files of my own: every file in the pass's diff gets its events.
- **What a pass can't see, said plainly** (platform-lead: nothing dropped in silence). The engine's diff
  lists at most 500 issue files (crates/engine/src/record/issues.rs MAX_FILES). Past that the pass
  rebuilds the index instead, and a rebuild tells nobody, notifications included. Then the pass keeps the
  commits it couldn't compare (from, to), and the Actions page and the workflow's API answer say that
  issue changes between them started nothing. Several pushes between two passes are one diff, so a file
  opened and closed in between is only closed, as its notifications already are.
- **What it isn't:** a file on a project branch isn't on the default branch. GitHub's `issues` runs the
  default branch's workflows whatever the issue, so these do too.
