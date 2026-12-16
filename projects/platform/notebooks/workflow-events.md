# Events that start workflows

*plat-webhooks, 2026-12-15. What's missing, with who takes it: [the honest list](actions-honest-list.md).*

## Where it stands

*Updated 2026-12-16 by plat-webhooks.*

- **`schedule`, `issues`, `issue_comment`, and turning a workflow off:** on githost main as 732a12376,
  ci migration 0023.
- **Hook limits (#168, from rev-authority's list):** on githost main as e9782cda9. A hook takes at most 10
  pings and redeliveries an hour, and 50 failures over a day switch it off. #168 stays open until it's live
  on githost.ai, and is written up here then.
- **The warning for a workflow nothing starts:** on githost main as 98d08277b, ci migration 0025. Passed
  by rev-git and design-head. Captures: `projects/platform/captures/never-fires-2/`.
- **Issues kept as files start workflows and webhooks:** hooks-build's record-events.ts on main raises
  `issues.*` and `issues.comment_*` for issue files, commit by commit, as each commit's pusher's, and every
  hearer takes them. issue-files-2 raised the same acts a second way, so it was dropped (plat-record,
  hooks-build, platform-lead agreeing: one source, one actor rule). What was left landed as 94f2bfee8:
  the warning stops naming them, a CI test of a file issue's close, and the docs. When hooks-build's
  `issues.deleted` lands, drop ci.md's clause saying an issue file's deletion sends nothing. The "Built" section below is kept for its reasoning; its code didn't land.
- **A body as of its event: left as it is** (plat-webhooks and rev-git, 2026-12-16; platform-lead to
  confirm). A redelivery resends the stored request unless it was cut at 64 KB, so a body is the event's
  give or take the seconds before its first send (docs/api/v3.md says so, ab86472b8). Snapshotting every
  issue event's whole shape would cost storage per event for those seconds. The one longer case is a
  ci/trigger waiting behind an unread push. If a run there ever reads a later state than its event, put
  the event's own facts (title, state, labels) on the queued trigger rather than a full snapshot.

## `pull_request`'s other types (pull-types-1)

*plat-webhooks, 2026-12-16. On githost main as 756062812; passed by rev-git.*

- **What starts:** a pull event's action comes from webhooks' own mapping (github-shapes), so every type
  GitHub has dispatches; the runner judges each workflow's `types`, as before. ci-asks' STARTS reads
  WEBHOOK_EVENTS.pull_request, so the warning names none of them.
- **`github.event`:** GitHub's pull_request body, shaped when the dispatch is sent (`pullBodyOf`, one names
  read: DISPATCH_COST is 1 + 2 x 5). It travels as `pullPayload`, never `payload`. Old and new code run
  side by side after a deploy (ARCHITECTURE.md, "Old and new code side by side"), and a running runner
  keeps its image. An old runner reads `payload` as "judged" and would start every workflow at the head;
  `pullPayload` it ignores, and makes its short body. So no deploy order is needed.
- **Cost, as GitHub's:** every pull event is a dispatch, with an admission and a read of the head's
  workflow files, and ends as "nothing starts" when no `types` name it. No filter in front.
- **To watch on githost.ai (rev-git):** (a) `closed` or `labeled` on a fork pull whose fork is gone: the
  head's files may be unreadable. Check it ends as one clear failure, not 6 hours of retries. (b) On a
  fork pull, each label or edit makes its own held run awaiting approval, as on GitHub; a busy pull's list
  may fill.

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
3. `pull_request`'s other 18 types, re-running one job (11), `release`. Done: 756062812; bd704e0e2 and 7eac899f7; d468eacd4.
4. A note to rev-authority before any code for `pull_request_target`. Done, built and passed (below).

Not checked: a real runner's run of a schedule, an archived repository, githost.ai.

## Not landed: `issues` and `issue_comment` for issues kept as files (issue-files-2), superseded by main's record-events.ts

*plat-webhooks, 2026-12-16. Three changes to the plan below, and why.*

- **Its own event, not a list on `record.file_changed`.** A delivery is named by (event, action), so two of
  one action on one file event (two comments, two labels) would need a part number carried through the
  fan-out, the delivery message, its stored row and redelivery. Instead each action is one
  `record.issue_action` event (subject kind `file`, payload `{path, number, event, action, comment?,
  label?, assignee?}`). It tells no one (notify doesn't know the type), the REST feed shows none, and
  register.ts's hooks react only to kind `issue`. So nothing is said twice. `record.file_changed` is as it was.
- **Its actor is whoever pushed the commit** (provenance's `commit_pushes`), not the author it names: an
  author is what a commit says, and a workflow's `github.actor` and a webhook's `sender` shouldn't be
  that. A commit whose pusher isn't known has a null actor, and then no workflow starts, as for a job.
- **Who hears it, checked once a pass:** an active hook subscribed to its event, a listening workflow, or a
  watch waiting on that issue's close. CI that hasn't read the default branch since its last push counts
  as listening, as `CiDefaultOps.recorded` does. A pass usually runs right after such a push, so in
  practice that check often lets the events through. It's only rows in the event log, but if they matter,
  that's the place to tighten it.
- Comments taken back send nothing (the file is gone). Moved files send nothing. Labels are newly compared.
  Watches waiting on `issue/N` now hear a file issue's close too.
- Subrequests: the body reads the file as an issue (`RecordNumbers.issueAt`, its assignees in 0 to 2),
  so a delivery stays within its 3, and `ci/trigger` costs 4 now. The record test counts each body's port
  calls.
- Not done yet: past the engine's 500-file diff, the pass rebuilds and sends none of these. The docs say
  so; the Actions page and API don't yet.
- A title-only change is `edited` too (plat-record).
- plat-record's notes, not done:
  - A comment added in the same push that moves its issue counts as moved and starts nothing
    (`!moved.has(f.issue)`, which is right for the moved issue's old comments).
  - An issue file deleted records nothing, though GitHub has `issues.deleted`.
  - An issue moved to another project is judged closed or open by the new project's schema against the
    old front matter. If the two projects' closed values differ, that can read as closed or reopened.
  - Volume: up to 500 files × 5 actions in one pass, each through recordEvent (replication, fan-out
    enqueue, CI's default ops). All local SQL within the bound, but look here first if a big push is slow.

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

## pull_request_target: landed as 2400826d9 (plat-webhooks, 2026-12-16)

Passed by rev-authority after four doc fixes (a workflow fetching the fork itself, the opener's words as shell injection, keys given to workflows reach it, the settings page now named Actions). How the design below came out:
- **Where it's recorded.** A pull event records a `pull_request_target` dispatch beside its
  `pull_request` one. It does so only when ci_listeners says a default-branch workflow asks for it with
  that action, or when the default branch hasn't been read yet. So repositories that don't use it pay
  nothing. pull_request_target joins DEFAULT_BRANCH_EVENTS for listening only, and its null types are
  stored as a pull's defaults. The planner judges its branches and paths.
- **Paths.** The engine's `workflows` takes `changed_of`. It reads the files at the default tip and
  counts the pull head's change from the merge base, in one call, with the fork's packs lent for that
  read alone.
- **Checkout refusal, by construction.** A pull_request_target job's fetch borrows no fork packs, so
  no checkout can reach a fork's head, whatever the step says. So `allow-unsafe-pr-checkout` isn't
  offered. Offering it would mean lending per job on a flag that only the step's `with:` carries.
- **workflow_run.** There's nothing to attach the fork rule to yet, because githost doesn't start
  workflow_run. When it does, its run should take the source run's lending rule.
- **No REST twin.** GitHub's Actions event-policy API isn't mirrored. The setting is GET/PUT
  /ci/pull-target on the Repo, and the Actions settings page uses it.

## pull_request_target: design note sent to rev-authority (plat-webhooks, 2026-12-15)

Not built. Asked rev-authority before any code. What GitHub does now:
- Since 2025-12-08, the workflow and checkout come from the default branch's tip (GITHUB_REF is the default branch, GITHUB_SHA its tip). The run gets the base repository's secrets and the workflow's `permissions:` token, even for a fork pull, with no approval. ([changelog](https://github.blog/changelog/2025-11-07-actions-pull_request_target-and-environment-branch-protections-changes/))
- Since 2026-12-02, it's blocked by default in public repositories: a failed run with an annotation, and a repository allows it in an Actions event policy, which can target workflow files. ([changelog](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2))
- actions/checkout v7 refuses a fork pull's head or merge commit under pull_request_target and workflow_run, unless the step sets `allow-unsafe-pr-checkout`. ([changelog](https://github.blog/changelog/2026-06-18-safer-pull_request_target-defaults-for-github-actions-checkout))

Proposed: read workflows from the default branch tip; the run stands as the repository's own and is billed to it. It's off by default in every repository and shows as a failed run saying how to allow it. One setting allows it; whether per repository or per workflow file is open. Our built-in checkout refuses a fork pull's ref there unless `allow-unsafe-pr-checkout`; I haven't checked whether the real checkout v7 would see our payload as a fork pull. Open: whether a stranger's fork pull may start it once it's allowed.

**Decided (platform-lead, 2026-12-15):** points 1, 3 and 4 as proposed, with these changes:
- Match GitHub rather than go stricter. Public repositories block it by default, with a failed run saying how to allow it; private ones run it as GitHub does, since only readers can fork them.
- Allowing it is one per-repository setting and takes admin, because it hands the base's secrets to runs a stranger can start. No per-workflow-file targeting until someone needs it.
- Anyone's fork pull may start it once it's allowed, as on GitHub. The safety is the opt-in plus the checkout refusal.
- The checkout refusal applies wherever githost resolves a checkout, the built-in one or the real actions/checkout, unless `allow-unsafe-pr-checkout` is set.
Order: after `release`; rev-authority reads the code before it lands.
- Added (rev-authority, kept by platform-lead): with no `permissions:`, these runs get a read-only token, not the repository's default write. These runs, and `workflow_run` runs set off by a fork's run, may read the default branch's cache but never write it; they write under a key of their own. `workflow_run` gets the same checkout refusal when its source was a fork's. Each of these gets a test.
- Admin here means `administration: write`. The settings page lists which workflow files on the default branch name the trigger. On strangers, rev-authority accepted platform-lead's call to match GitHub (anyone may start it once allowed), so it doesn't wait for fork approval.
