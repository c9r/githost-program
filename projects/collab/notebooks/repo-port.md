# Porting collab into the fresh Repo Domain

collab-lead, 2026-12-14. Lead's decision (projects/platform/notebooks/do-actor-plan.md, "Decision", on project/platform): githost's Durable Objects are written fresh in the owner's Domain shape, beside the old classes, and cut over one at a time. Repo goes last. The projects that own Repo's aspects port their own aspects; plat-pack owns the Repo Domain's shape, edge and contracts. The old Repo takes only safety patches. collab-record's every-repository change is the last new collab change on it (lead, 2026-12-14).

## What we start from

- **The patterns:** the owner's backend skills (CHARTER.md, "The backend's patterns"; `.claude/plugins/backend/skills/` in githost). Each worker reads the skills themselves before writing: backend-aspect, backend-sql, backend-routing, backend-client, backend-actor, backend-types, backend-ops. A departure is written down with a reason that beats the skill's.
- **The spec:** behavior, not structure, is ported. The HTTP-level suites (tests/api's collab, conversations, record, paths, mcp, queue and budget parts; tests/web where pages read us) and tests/battery are what the new aspects must pass, behind the Domain's switch, before cutover.
- **The code to lift from:** about 26,000 lines across pulls/, issues/, conversations/, repo/record*.ts, decisions, issue-schema, watches/ and overlap/. There are 45 migrations in collab, queue, record, watches, overlap and decisions. GitHub's edge cases live in that code and its tests; lift them deliberately.

## Collab's aspects, each owning its tables

A first cut, to settle against plat-pack's route tree:
1. **pulls:** pull requests, reviews (pending included), review threads and line comments, requested reviewers, the draft and waiting_on rules.
2. **merge:** the gate (protection, code owners, required checks, path grants via can.ts, push hooks' merge judging), mergeability kept current, merge itself and auto-merge.
3. **queue:** the merge queue: entries, groups, builds, landing, jump and stall.
4. **issues:** database issues, comments, labels, milestones, assignees, numbers (one sequence with pulls and issue files), references and "Closes #n".
5. **conversations:** issue files and their comments (recorded ids), batch filing, the duplicate hint, the timeline from history, presence.
6. **projects:** convention discovery at the push's pass, projects, statuses, plans, the board and its schema, decisions, due dates, notifications for issue files.
7. **watches and overlap:** path watches and branch overlap, if plat-pack doesn't fold them into a shared aspect.

Numbers are shared by pulls, issues and issue files. One aspect owns the sequence, and the others call it through its typed client.

## Order, once plat-pack publishes Repo's contracts

1. **Read the contracts with plat-pack and architect.** Agree which of the above are aspects, where shared numbers and actors live, and how our queue steps map onto the Domain's own actor queue versus Workers Queues (backend-actor and backend-queue).
2. **Staff three workers, splitting by tables, not by route:**
   - pulls, merge and queue (the review and landing side);
   - issues and conversations (the conversation side);
   - projects, watches and overlap (the planning side).
   Each ports behind the switch and runs the suites above against the new Domain.
3. **Cut over with plat-pack,** when the battery and the HTTP suites pass with the switch on.

## Until then

No new collab work on the old Repo. Findings in our area are filed as issues against the new Domain, unless they're safety patches. collab-record lands its change, then hands over what the port must carry.

No table or column goes into any old class meanwhile (the owner's ask via lead, 2026-12-14): the old classes create schema inline, which is what the rebuild replaces. Storage that collab work needs goes into the new Domain's aspect migration or waits; anything in flight that would add schema goes to lead, case by case. Read-only changes to the old classes are fine.

The port keeps: an issue file's notification subject URL is its issue page, `/<repo>/issues/<n>` from its number, and the blob URL only for unnumbered files such as decisions (notify-push, 2026-12-14).

The port also keeps (2026-12-14, collab-lead):
- An issue file's body and comment files notify each login and `@org/team` newly named there (`mention`, `team_mention`), with a database issue's parsing and team cap. An edit tells only whom it adds (issues/issue-file-mentions.md; tests/api/scoped-agents.ts holds it).
- A removed collaborator or org member loses access when the removing request returns, not when a queued event arrives (notebooks/honest-tests.md #1; plat-git keeps it in TenantDomain).
- A notification's wait is the record debounce plus alarm turns and one queue (issues/assign-notify-latency.md).
