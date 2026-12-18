# parity-land: parity-audit rows judged against the design

*parity-land, 2026-12-17. The rows are research/parity/branches.md on program branch audit/parity (parity-audit
writes it; send them outcomes, don't edit it). Judged against MECHANISMS.md on project/architecture and
requirements.md on project/product.*

## Where it stands

| Row / task | Outcome | githost branch | State |
|---|---|---|---|
| #17 decision events, `handed_from` | Docs corrected (fa42aff0ba on main). Then lead ruled decisions are a special-purpose mechanism: decisions-out removes the whole thing, that doc included. | (landed) | done; superseded by decisions-out |
| gh `issue view` overflow (agents' databaseId 2^40+n past GraphQL's Int) | Fix: new agent id blocks at 2^30..2^31−1; old-range held blocks stop giving ids; old agents keep ids, blockOf reads both ranges, GraphQL answers null for an id past Int. New migrations directory 0013 (rebuild agents, agent_reach; same columns, CHECK from 2^30; tested on real SQLite that 2^40 rows carry across) and views 0013 (agent-reach triggers). No shipped migration edited. Rollback floor `readable` names directory 0013. | platform/agent-ids-int @ 3ba60ae568 (main merged in) | away suites green on 3da65d2df5 (typecheck, api/auth/mcp/packages, repo ×2, web). Full `away --gate` run 50198997684 queued at GitHub. gh walk on serve:system queued for a local turn. Land on green + walk. wiki-platform renumbered theirs to 0014. |
| #30 spend reaches its goal's repository through its chain | Land: correct until step 7 replaces issue rollups. 2 commits cherry-picked; the #105 test commit is already on main in another form. | platform/parity-30 @ 6e8c3840f7 | away run 50198836485 queued |
| #29 REST conformance | Land: GitHub's shapes. media types (2 commits), audit log 403/401, one comment's body_html (from plat-record/api2-mine-1; the rest of that branch is codespaces/backup, not #29). The merge-blocker message, wildcard protection and check-reporter fixes are in api-green-2 already, so not duplicated. | platform/parity-29 @ 46cd48ef9c | away run 50198735732 queued |
| #7 Deployments | Partly land: GitHub's Deployments REST (repo aspect, docs, tests). Pages left out (they read the Repo object directly; no new page may: they come back on the routes). githost recording its own deploys is selfhost's step 12. Docs say both are missing. Added a deploy to the rows round (tests/system/rows.test.ts); rows.json needs its numbers from that run. | platform/parity-7 @ adfc70cf2d | away run 50199502961 queued (rows test will fail with the new uses' numbers to record) |
| #10 the via (#112) | Not landed; architect agreed: performed_via_github_app comes from App/OAuth user tokens at consent, step 12 (§2). Main's v3.md already lists it as left out. | — | told parity-audit |
| #12, #13 | Moved to access-set (the access set, §2). | — | handed over |

## Next

1. When the GitHub runs finish (`gh run view <id> -R c9r/githost`): land agent-ids-int on green with the walk;
   record rows.json for #7 from its rows run; send platform-head each SHA and parity-audit each walk.
2. gh issue edit label+assignee race: issue-file edits in apps/repo/src/record/record-numbers.ts `change()` read
   the index row, await the directory, and commit with that blob as base, so gh's two concurrent mutations hit
   commits-ops' 409 "changed since you read it". The edits are relative (add a label, add an assignee), so the fix is
   to re-read and re-apply on that 409, a bounded number of times. Not started beyond reading. Step 9 removes issue
   files altogether.
3. Subscriptions (platform-head): `PUT …/subscription` answers subscribed:false (wrong answer, first), then
   /user/subscriptions, /repos/…/subscribers, thread subscription; agree where watch state lives with events-log.

## What didn't work

- `pnpm serve:system` here waits a long time for a machine turn (10+ in line); a walk can sit for an hour.
- Backgrounding with `&` inside a command: the platform kills it when the command ends. Use the tool's background.
- A restart stops local watchers, but away's runs at GitHub carry on; read them with `gh run view`.
