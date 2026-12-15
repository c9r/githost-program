# The web suite on the system (plat-webhooks, 2026-12-15)

`node tests/web/run.ts --serve` now starts `scripts/serve-system.ts` (proposal/plat-webhooks/web-serve-system-1, ed0fc3d7f, on main d1a64ea33). Before, it started the old scripts/serve.ts, which answers 500 on main, so the suite checked nothing of main's pages.

## How it seeds now

- **ada** claims the fresh instance as its first site administrator through the mock IdP (`tests/signin/claim.ts`).
- **Other people** (hale, una, rhea, otto) are made by ada. Each signs in by ada's one-time link through the IdP and gets a full token from their own session. Only the account itself can mint a full token, so the impersonation route answers 403.
- **Agents** builder, critic and keeper come from `/acceptance/agents`. They sign in as `acceptance-agents/<name>`.
- **Repositories** atlas and mq come from `/acceptance/repos`, with keeper as admin, since the interface grants only agents. keeper invites ada as an admin collaborator and she accepts. A site administrator reads no private repository she isn't granted.
- **api()** calls as ada once she has claimed. On the system the acceptance token opens only `/acceptance/*`; main took it as an administrator's credential everywhere.

## First run on main: 133 checks, 62 pass, 71 fail

### Test-side: mine, continuing

- `POST /api/v3/user/agents`: the body the checks send.
- `POST /api/repos`, `/api/orgs`, `/api/orgs/guild/members/*`, `/api/admin/signin[/invites]`, `/api/repos/brd/record*`, `/api/agents/ada/activity`, `/api/repos/isl/conversations`: main-only routes still called inside checks.
- `/acceptance/repos` asked to grant people or ada's agents. The interface takes only acceptance agents.
- A secondary rate limit (429) late in the run. ada's rate limit was lifted, so this needs a look.

### The system's

- **Front page signed out:** `GET /api/instance` is 404.
- **Agent pages:** `/agents/<name>` answers 301 to `/<name>` for acceptance agents and ada-bot; the checks expect the agent page.
- **Org pages:**
  - `/acceptance` (the org's page) is 404;
  - an empty repository's pages (`/acceptance/blank`) are 404;
  - `PATCH /api/v3/user/memberships/orgs/:org` is 404.
- **Code:**
  - compare is missing "1 commit ahead";
  - a tree over 1,000 entries is 404;
  - a release download is 404.
- **Merge queue:**
  - the queue page lacks "1 in line";
  - the pull page lacks "in line for main";
  - the pulls page lacks "View the main queue";
  - enqueue isn't followed through.
- **Reviews:**
  - a reader is offered a verdict;
  - reject doesn't reject;
  - merge fails with "protected branch.";
  - the review sheet doesn't fold;
  - a review owing an answer still reads "awaiting a verdict";
  - a failing required check offers no "View check";
  - the conflicting review isn't listed under blocked;
  - a suggestion can't be applied ("no head branch").
- **Index and feeds:** the inbox, feed, `/pulls` draft row and fixes consumer aren't caught up after 15 s.
- **Actions:**
  - `actions/runs` is 404;
  - no dispatch reaches the fake runner;
  - a fork answers "No such owner".
- **Search:**
  - `/api/v3/search/index/:repo` is 404;
  - `search/issues repo:atlas` answers 422 for a readable repository.
- **Record and projects:** the record home, decisions, board, diverged card, Convert to issue and issue files are all 404.
- **Settings and shell:**
  - `/settings/sign-in` is 500;
  - `/settings/connections` and `/api/v3/user/push` are 404;
  - the avatar menu has no sign-out;
  - the token, agents, runners and access forms fail;
  - revoke has no confirmation step;
  - a reader isn't told why there's no triage;
  - Watch isn't offered;
  - `archived-refs` is 404.
- **Assigning an agent:** fails with "No one goes by builder" when named by its short name.

## scripts/serve.ts

It goes last. About 30 suites and scripts still start it. plat-pack has moved tests/backup (proposal/plat-pack/121); the rest are mine, after this lands.
