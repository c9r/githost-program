---
state: todo
---
# A whole restore loses every agent, and leaves repositories an agent touched unable to be backed up again

Found by sh-sysdog in try's restore drill (2026-12-16, githost d30c0bc83; checked against main b349f52 where noted). Full notes: projects/selfhost/notebooks/restore-plan.md, "The drill, as run".

**1. Agents are never exported** (main too). `GET /api/admin/export/accounts` reads only the directory's `accounts` table (packages/directory/src/read.ts `exportQuery`). Agents live in their own table (packages/directory/migrations/directory/0002-agents.sql), so `accounts.jsonl` holds people and organizations only. restore-all then fails every agent grant: `PUT …/grants/<agent>` → 404 "no such user or agent". docs/selfhost/backup.md:113 and :122 say restore-all rebuilds agents with their creators and grants.

**2. A restored repository whose `people` held an agent can't be exported again.** The re-export fails with `table people: N-1 rows read, the snapshot has N`. That happened to 11 of 25, exactly the 11 with an agent's row in `people`; the 14 without exported fine. After a restore, every repository an agent ever touched can't be backed up again.

**3. Account ids move** (keys-door-tester went 13→4). The restore rewrites author ids in its rows to the new ones, which works. But anything outside that holds an id (on try, CLAUDE_TOKEN_ACCOUNT), and any agent grant that names an account by id, breaks.

**4. acceptance/* repositories can't be restored by restore-all.** `POST /api/admin/repos` with owner `acceptance` → 404, and `POST /acceptance/repos` → 500 "no acceptance org", until an acceptance agent has been made once (`POST /acceptance/agents`). After that, the repo is made through `/acceptance/repos` and filled with `pnpm backup restore`. The account `acceptance-agents` → 400 "is reserved". Until this is fixed, docs/selfhost shouldn't promise a direct restore of an acceptance instance.

**5. Not exported, seen lost:** webhooks (backup.md already says so), saved keys and their audit (#364), agents' budgets, sessions and inboxes (backup.md:115 says so).

**6. The restore's own row counts** for three big repositories came in under the export's (acceptance/githost 21,483 against 21,497; program 8,941 against 8,952). Those can't be re-exported (item 2), so whether rows were dropped is unchecked.

Fixed on githost `proposal/sh-sysdog/backup-stall` (accepted, landing when main is green): backup.ts had no request timeout (one upload hung 40 min), its 429 retry skipped uploads (4 repositories failed), and restore paged tables by bytes only (`400 a page is at most 10000 rows`).

The data that did come back is intact: for the 14 that re-exported, refs, issues, comments, pulls, releases and ref logs are byte-identical apart from rewritten account ids.
