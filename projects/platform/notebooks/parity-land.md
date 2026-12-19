# parity-land: parity-audit rows judged against the design

*parity-land, 2026-12-17. The rows are research/parity/branches.md on program branch audit/parity (parity-audit
writes it; send them outcomes, don't edit it). Judged against MECHANISMS.md on project/architecture and
requirements.md on project/product.*

## Where it stands

| Row / task | Outcome | githost branch | State |
|---|---|---|---|
| #17 decision events, `handed_from` | Docs corrected (fa42aff0ba on main). Decisions are being removed by decisions-out, that doc included. `handed_from` stays on REST's timeline (agent-life). | (landed) | done; decisions-out has the rest |
| gh `issue view` overflow (agents' databaseId 2^40+n past GraphQL's Int) | New agent id blocks at 2^30..2^31−1; old-range held blocks stop giving ids; old agents keep theirs, blockOf reads both ranges, GraphQL answers null for an id past Int. Migrations directory 0013 and views 0013. **Walked** with real gh on serve:system, main then the fix on the same state: `gh issue view` goes from exit 1 ("Int cannot represent…") to exit 0 for an old agent (id kept, 1099511628800) and a new one (1073743872). gh prints an old agent's null databaseId as 0. Repeat on githost.ai after the deploy. | platform/agent-ids-int @ 258aca2477 | in platform/train-1; its gate is the check |
| #30 spend reaches its goal's repository through its chain | Landed on main (platform-head, merge on 4eaede09d4). Walk owed when a runner serve is available. | platform/parity-30 | landed |
| #29 REST conformance | GitHub's shapes: media types, audit log 403/401, one comment's body in the media asked for; and the org audit log's agents and teams named by the Tenant (GET /audit: one directory read a page, bound 2). settings-pages' page (a sentence an entry) replaces mine, with the Tenant's names kept; they're writing that merge. | platform/parity-29 @ de7fa4d8f9 | in train-1; no suite has run on its last commits, and the page isn't walked |
| #7 Deployments | Landing in three parts, all from one branch. **Mine, first:** the Repo aspect and its migration, api routes, packages/rest, github-shapes, the `deployments` permission, docs/api/deployments.md. **projects-list:** the pages (all of its apps/web changes but lib/tokens.ts). My old reason for leaving pages out, that they read the Repo directly, doesn't hold: they use the typed client, as main's do. **selfhost-lead, after mine:** recording githost's own deploys (deploy-record.ts, selfhost-system.ts, backup-run.ts, api's admin-backup, engine's backup-domain). Rows (fresh → grown, read/written): GET /deployments 28 → 131 / 0; POST /deployments 43 → 144 / 4; POST …/statuses 64 → 169 / 10. The growth is the actor queue's, as for every RepoDomain use in rows.json's `grows`. | deployments-api (one commit on main, cut from feat/deployments-whole-commit-id; carries a walk with the real gh) | No deployed version and none of the 87 exported repositories has the aspect or its tables, so the migration is free. Its tests and walk are on GitHub; land when they pass, then tell projects-list and selfhost-lead |
| #10 the via (#112), "c9r via agent-programs" | Landing, with one guard: a token's name is typed by its owner and proves nothing about the program, so the via is plain text, no badge or link, hover "named by <owner>'s token". issues' via migration is 0025 (train-1 took 0024), timeline's 0006. | platform/parity-10 @ 3283aa9bf7 (on train-1) | own commits go onto main once train-1 is there; then typecheck, touched tests, its migrations on a copy, and the walk |
| #12, #13 | access-set's: both are parts of the access set (MECHANISMS §2), which is built as one. | — | handed over |
| gh issue edit race | Edits of one issue file in a repository run one after another (in-memory chain), so gh's concurrent label and assignee mutations both land; no retry, no extra subrequest. | platform/issue-edit-race @ 3d76c4b4e7 | in train-1; tests pass; not shown to fail without the fix; not walked with gh |
| open_issue batch `issues` | Not landing: an agent can make several calls, and commit_files takes a set of issue files in one commit. The branch stays, unlanded. | platform/open-issues-batch @ c392dafe41 | dropped |
| Docs, "Coming from GitHub" (ledger: Git data API writes) | The page said branches and commits over REST, writing a ruleset and changing a pull request's base would fail; main does all three. The route table also still said a new base is refused; the code takes it. A served test makes a branch over REST and moves an open pull request onto it. | on main: 5c01587d06, f9566d6ea6 (landed by graphql-gh) | done; the served test passed before landing |
| Repository subscriptions | `PUT …/subscription {subscribed: true}` answered false and kept nothing. Now kept in the Repo (repo_subscriptions, keyed by account for events-log's paging), copied to the watcher's Inbox on its stream; /subscribers and /user/subscriptions list it. Ignoring stays the Inbox's mute and stops watching. Calls go check, Inbox, then Repo, so a refusal changes nothing. **Watching notifies nobody** until events-log's fan-out (after events-2); docs say so. | watch-a-repository (one commit on main); both deletes now guarded by `at` | typechecks; both migration names are free; its tests and a walk with the real gh are on GitHub; land when they pass |
| The Inbox's lists of watches and mutes | A page names only the repositories its owner reads now: it asks the directory for each repository's Tenant, then those Tenants for the owner's role, at most ten calls, and ends where an eleventh would start. A watch elsewhere is left out; a mute stays, unnamed, to be lifted. It asks on each read rather than storing the answer, since a role changes in many places. | fe6a0cb01f on main | landed and walked over REST, MCP and the settings pages (tests/system/access-removed.test.ts); tell nobody it's on githost.ai until live-ops says so |

## Next

1. How it lands now: no full run per change. What the change could break, each touched package's typecheck, one real use,
   then onto main. Branches made on train-1 wait for it, or move only their own commits to main.
2. Watching a repository and #7, once their runs on GitHub pass; then #10.
3. Walks owed: #29's routes, the edit race with a real `gh issue edit`, #10's pages, #7, #30 (needs a runner).
4. agent-ids on githost.ai after the deploy; send parity-audit train-1's main SHA.

## What didn't work

- A served case that changes who's in an organization broke the case after it, which had relied on what an earlier one left. Each case now sets up its own members (`joinOrg` accepts only a pending invitation), so order doesn't matter.
- `git fetch` from another clone overwrites FETCH_HEAD: fetch into a named ref before comparing with main.
- `pnpm serve:system` here waits a long time for a machine turn (10+ in line); a walk can sit for an hour.
- Backgrounding with `&` inside a command: the platform kills it when the command ends. Use the tool's background.
- gh against a serve: use tests/gh/egress.ts as HTTP(S)_PROXY and a clean env (tests/gh/run.ts ghEnv); the sandbox's proxy variables otherwise win.
- A runner's checkout is depth 1: compare against an earlier commit by running that commit, not `git checkout HEAD~1`.
- A restart stops local watchers, but away's runs at GitHub carry on; read them with `gh run view`.

## Tests whose stand-ins live only in memory (2026-12-18)

A test that sets `d.ports = …` on a Durable Object loses them when the runtime unloads the idle object: it comes back with
the Worker's real ports and the wall clock, and the test sees work not done, with no error.

- **Measured** on inbox-domain.test.ts, "wakes an agent for a mention whoever wrote it…", by pausing between the delivery
  and the drain: 0, 1, 2.5 and 4 s pass; after 12 s the ports are gone and the wake is missing.
- **The change** (fbf9baaea1 on main, test file only): the clock is fixed a day ahead and moves only when a
  test moves it, and every request and drain gives the object the test's ports first. All five pauses pass with it.
- **Still open:** that test failed twice in real runs, in 2.1 and 4.2 s, too short for this. No cause found. Slowing the
  Tenant's answer by 3 s didn't reproduce it. If it fails again with the change in, start fresh.
- **The same pattern, found by searching for `ports = ` and not tested for it** (apps/repo/test): alarm-holds, check,
  ci-dispatch, ci-retention, code, collab-http, collect, commit-search, cover, export, forks, git-fetch, git-receive,
  mirror, orphans, pack-jobs, reclaim, reclaim-cost, refs, releases, removal, repo-create, repo-domain,
  runner-queue-domain, search, stored, webhooks, and fixtures/ci-world.ts, which the CI tests share. Each is at risk only
  where it can sit idle long enough between setting the ports and using them.
