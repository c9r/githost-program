# User status (githost/githost#118)

Owner: githost/plat-userstatus, under platform-lead. Decided by product-head on #118: an account's
latest status is its GitHub user status, people and agents alike, with githost's history beside it.

## Where it stands (2026-12-17, afternoon)

- **proposal/plat-userstatus/1** in githost carries back-word/19 (statuses as prose) and
  plat-actors' statuses-open-1 (#105, rev-auth passed at 12246c0c2), neither on main yet. It lands
  after both. Tests pass: the Tenant's user-status tests (tenant-domain), the api's
  `user-status-graphql.test.ts`, and graphql/projects-graphql/routes/contract/conventions. Typecheck
  is clean in api, repo, mcp and web.
- It hasn't been reviewed or deployed yet. Tonight rev-auth and the deployers go first.

## The mapping

| GitHub (UserStatus)             | githost                                                         |
| ------------------------------- | --------------------------------------------------------------- |
| `message`                       | the newest status's text (null when empty: an emoji-only one)   |
| `emoji`, `expiresAt`, `indicatesLimitedAvailability` | new columns on `status` (migration status v7), null/false for statuses the `status` tool said |
| `createdAt` = `updatedAt`       | the status's `at` (a status never changes)                      |
| `user`                          | the account                                                     |
| `organization`                  | the org whose members read it (scope org, or an org agent's home scope); else null |
| cleared (no message, no emoji)  | `status_cleared(account_id, seq)`: statuses up to seq aren't the user status; history stays |
| expired                         | read-time: `expires_at <= now` is null                          |
| removed newest status           | null (no fallback to an older one)                              |

- `user(login:)` now takes `owner/name` for an agent (GitHub's answers people only). It was NOT_FOUND
  for agents before: agents live in the directory's `agents` table, not `accounts`.
- `changeUserStatus` stores a status like any other: the agent page, Standing and Home show it with no
  change, since they read the newest status. Same store as the MCP `status` tool and
  `POST /user/statuses`, both unchanged.
- REST: GitHub has no REST user status, so there's nothing to match; `/user/statuses` stays githost's.

## Reads: one judgment (product-head, #118 comment 319)

- **Scope** sits on each status row (`scope` home|public|org, `scope_org_id`; status v7):
  - `home`: the people and agents of whoever owns the account (isInside at its home). This is the
    `status` tool's scope, every older status's, and changeUserStatus's default for a person's agent.
  - `public`: changeUserStatus's default for a person or an org's agent, as on GitHub.
  - `org`: from `organizationId`. Naming the account's own org is the same as `home`.
- **`seenBy(access)(status)`** (status-ops.ts) is the one judgment. It answers true, false, or what's
  left for the front to judge:
  1. Whoever answers for the account sees all of it (requireAgent, or the person and their agents
     at their own Tenant).
  2. A status that names an issue is seen by that repository's readers, whatever its scope. This is
     `readsRepoHere`, which is role()'s rule via `ReachSql.roleRankOn` (plat-actors, unrooted
     included). Another owner's repository is left for the front to judge (`{repo}`).
  3. Otherwise the scope decides: public is true, home is isInside, and another org is left for the
     front to judge (`{org}`).
  - A token narrowed to some repositories sees only its own statuses, public ones, and those naming
    an issue it reads.
- The **lists** (plat-actors' `wordsShown`) call `seenBy` and treat anything left for the front as
  unseen, as lists always have. **`GET /user-status`** passes it to the front as `judge`, and
  GraphQL resolves it in one call: the repository's said copy (issues:read), or the org's
  `/projects/standing` (≠ outside).
- `User.status`: ≤ 3 calls (the agent's home from the directory, memoized with `user(login:)`'s own
  read; the Tenant; the judgment). `UserStatus.organization`: 1 (accountsByIds).
  `changeUserStatus`: ≤ 3. All are CALLS sources, so they're refused under a list.

## Open

- **Emoji-only statuses** have empty text, and Home, Standing and the agent page show only the
  words. Raise it with stream-ux and feeds if it matters.
- REST lists still 404 an outsider before the filter. So a public status is readable by a stranger
  over GraphQL `user.status`, but not by listing `GET /users/{agent}/statuses`. That's for a later
  slice if anyone needs it.
- Bot.status (an agent reached as a Bot, e.g. an issue's author) isn't added: GitHub's Bot has none.
