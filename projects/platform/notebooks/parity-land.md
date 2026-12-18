# parity-land: parity-audit rows judged against the design

*parity-land, 2026-12-17. The rows are research/parity/branches.md on program branch audit/parity (parity-audit
writes it; send them outcomes, don't edit it). Judged against MECHANISMS.md on project/architecture and
requirements.md on project/product.*

## Where it stands

| Row / task | Outcome | githost branch | State |
|---|---|---|---|
| #17 decision events, `handed_from` | Docs corrected (fa42aff0ba on main). Decisions then go because the owner asked; decisions-out removes them, that doc included. `handed_from` stays on REST's timeline (agent-life). | (landed) | done; decisions-out has the rest |
| gh `issue view` overflow (agents' databaseId 2^40+n past GraphQL's Int) | Fix: new agent id blocks at 2^30..2^31−1; old-range held blocks stop giving ids; old agents keep ids, blockOf reads both ranges, GraphQL answers null for an id past Int. New migrations directory 0013 (rebuild agents, agent_reach; same columns, CHECK from 2^30) and views 0013. No shipped migration edited; whoever lands second renumbers. Walk so far (main, then the fix on the same state): old agent keeps 1099511628800, new agent gets 1073743872, GraphQL databaseId Int for the new, null for the old. | platform/agent-ids-int @ 68b9d82bb6 (main merged) | gate run 50203898384 on GitHub; the gh walk is re-running with tests/gh/egress.ts as gh's proxy (the first try set only HTTP_PROXY, and the sandbox's own proxy took gh) |
| #30 spend reaches its goal's repository through its chain | Landed on main (platform-head, merge on 4eaede09d4). Walk owed when a runner serve is available. | platform/parity-30 | landed |
| #29 REST conformance | Land: GitHub's shapes. media types (2 commits), audit log 403/401, one comment's body (adapted to the media types that landed meanwhile), and the org audit log naming agents (login) and teams (slug) and saying before/after in words instead of ids and JSON (Tenant GET /audit names what audit_names lacks: one directory read a page, teams from its table; bound 2). The merge-blocker message, wildcard protection and check-reporter fixes are in api-green-2 already. | platform/parity-29 @ de7fa4d8f9 | away run pending |
| #7 Deployments | Partly land: GitHub's Deployments REST (repo aspect, docs, tests). Pages left out (they read the Repo object directly; no new page may). githost recording its own deploys is selfhost's step 12. Docs say both are missing. A deploy is in the rows round; its uses read ~650 rows, nearly all the RepoDomain base every use pays, and grow only as every RepoDomain use does (the actor-queue scan, already in rows.json `grows`), with +2 on GET bounded by per_page. | platform/parity-7 @ 6c800fe48f | away run 50203159072 |
| #10 the via (#112), "c9r via agent-programs" | Landing: lead brought it back (a program acts under its owner's name every day, and readers can't tell), architect agreed with one guard: a token's name is typed by its owner, so the via is plain text, no badge or link, hover "named by <owner>'s token". plat-mainfix/108 merged onto main; timeline's via migration renumbered 0006 after main's 0005; v3.md no longer lists performed_via_github_app as left out. Step 12's App/OAuth tokens later name a registered app. | platform/parity-10 @ d712d343d1 | away --gate run 50201703048 |
| #12, #13 | access-set's, by agreement (the access set, §2); lead wants #12 back, access-set builds it. | — | handed over |
| gh issue edit race | Edits of one issue file in a repository run one after another (in-memory chain), so gh's concurrent label and assignee mutations both land; no retry, no extra subrequest. | platform/issue-edit-race @ 3d76c4b4e7 | tests and typecheck green (run 50201289298); the without-fix check is re-running on the test commit (the runner's shallow checkout has no HEAD~1) |
| open_issue batch `issues` | Restored: up to 20 issue files in one commit (Repo POST /record/issues), two calls; numbered-issue repositories refuse with what to do. | platform/open-issues-batch @ c392dafe41 | away run pending |

## Next

1. When the GitHub runs finish (`gh run view <id> -R c9r/githost`): land agent-ids-int on green with the walk;
   record rows.json for #7 from its rows run; send platform-head each SHA and parity-audit each walk.
2. Walk #29's audit log page on a serve once green.
3. Subscriptions (platform-head): `PUT …/subscription` answers subscribed:false (wrong answer, first), then
   /user/subscriptions, /repos/…/subscribers. Agreed with events-log: the Repo is the authority (repo_subscriptions
   beside issue_subscriptions; notify needs it in the write's transaction), the Inbox keeps a copy for
   /user/subscriptions; a write records one "this repo's watchers" send that events-log's fan-out pages (100 a turn).
   No per-repository cap. Send events-log the table definition before writing it. Thread subscription is events-log's.

## What didn't work

- `pnpm serve:system` here waits a long time for a machine turn (10+ in line); a walk can sit for an hour.
- Backgrounding with `&` inside a command: the platform kills it when the command ends. Use the tool's background.
- gh against a serve: use tests/gh/egress.ts as HTTP(S)_PROXY and a clean env (tests/gh/run.ts ghEnv); the sandbox's proxy variables otherwise win.
- A runner's checkout is depth 1: compare against an earlier commit by running that commit, not `git checkout HEAD~1`.
- A restart stops local watchers, but away's runs at GitHub carry on; read them with `gh run view`.
