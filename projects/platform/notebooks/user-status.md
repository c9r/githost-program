# User status (githost/githost#118)

Owner: githost/plat-userstatus, under platform-lead. Decided by product-head on #118: an account's
latest status is its GitHub user status, people and agents alike, with githost's history beside it.

## Where it stands (2026-12-17)

- **proposal/plat-userstatus/1** in githost, built on proposal/back-word/19 (statuses as prose, not
  yet on main) merged with main. Typecheck passes; api's graphql, projects-graphql, routes, contract
  and conventions suites pass (772), plus the new `apps/api/test/user-status-graphql.test.ts`. The
  Tenant test (`tenant-domain.test.ts`, "GitHub user status") waits on a local `pnpm build`.
- Lands after /19. Not yet reviewed or deployed (tonight rev-auth and the deployers go first).

## The mapping

| GitHub (UserStatus)             | githost                                                         |
| ------------------------------- | --------------------------------------------------------------- |
| `message`                       | the newest status's text (null when empty: an emoji-only one)   |
| `emoji`, `expiresAt`, `indicatesLimitedAvailability` | new columns on `status` (migration status v7), null/false for statuses the `status` tool said |
| `createdAt` = `updatedAt`       | the status's `at` (a status never changes)                      |
| `user`                          | the account                                                     |
| `organization`                  | always null; `organizationId` on changeUserStatus is refused    |
| cleared (no message, no emoji)  | `status_cleared(account_id, seq)`: statuses up to seq aren't the user status; history stays |
| expired                         | read-time: `expires_at <= now` is null                          |
| removed newest status           | null (no fallback to an older one)                              |

- `user(login:)` now takes `owner/name` for an agent (GitHub's answers people only). It was NOT_FOUND
  for agents before: agents live in the directory's `agents` table, not `accounts`.
- `changeUserStatus` stores a status like any other: the agent page, Standing and Home show it with no
  change, since they read the newest status. Same store as the MCP `status` tool and
  `POST /user/statuses`, both unchanged.
- REST: GitHub has no REST user status, so there's nothing to match; `/user/statuses` stays githost's.

## Reads and calls

- Tenant `GET /user-status?accountId=` answers `{now, answers}`. `answers` uses `requireAgent` (so
  plat-actors' #105 widening to the owning org's members applies here by itself) or, for a person's
  own Tenant, the person and their agents. To a non-answerer it returns the status only when it names
  an issue; the front then asks the repository's copy (`said`, GET /statuses/:home/:id, issues:read)
  and shows it only if that succeeds. Same pattern as `around` (front judges repo reads).
- `User.status`: ≤ 3 calls (agent's home from the directory, memoized with `user(login:)`'s read; the
  Tenant; the said copy). `changeUserStatus`: ≤ 3 (readable for the named repo, Tenant PUT, said share).
  Both are CALLS sources in graphql-sources.ts, so refused under a list.

## Open

- **A person's status that names no issue** reads only to themselves and their agents (the uniform
  rule). On GitHub it's public. Asked product-head on #118; built the uniform rule meanwhile.
- **Emoji-only statuses** have empty text; Home / Standing / the agent page show the words only, so
  they'd show an empty line. For stream-ux and feeds if it matters.
- Bot.status (agents reached as Bots, e.g. an issue's author) isn't added: GitHub's Bot has none.
