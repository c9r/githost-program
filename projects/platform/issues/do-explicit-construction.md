---
state: open
assignees: []
labels: [githost, durable-objects, repo, account, security, cost]
---

# A request for a made-up name allocates a Repo or Account Durable Object's storage, which is never reclaimed

Found by plat-actors, 2026-12-14, at platform-lead's ask (the owner's backend-domain skill: construction is explicit, and a missing entity answers not found and writes nothing). githost main 08b58a980, `apps/gateway/src`.

Every DO constructor runs `applyAspectMigrations`. That writes a `_migrations` row per entry and creates every table and index: roughly 69 entries for Repo and about 30 for Account. The estimate, not measured, is 100–300 KB per object, more for Repo with its FTS tables. The stub helpers (`env.ts:150–172`) do `idFromName` with no lookup. Paths that reach a made-up name:

- Anonymous: `GET /nobody/x.git/info/refs`, `/api/v3/repos/nobody/x/…`, `/api/repos/…`. `parseRepo` checks syntax only, then `authorize` calls `repoStub(r).access()` (`auth/authorize.ts:449`). Search `repo:` qualifiers reach up to 5 Repos per request.
- A forged `Authorization: Bearer ghp_<43 chars><login>` checks only `loginShaped`, then calls `accountStub(login).verify()` (`authorize.ts:187`). It isn't charged as anonymous up front.
- `GET /api/v3/users/nobody` and the web `/<owner>` page (`api/v3-accounts.ts:51`). `POST /api/session` (`api.ts:1060`, no `loginShaped`). The OAuth token endpoint with a forged code, whose login part is `.+`, so the Account name can be any string of any length (`oauth/oauth.ts:441`, `accounts/tokens.ts:15`).
- Authenticated: direct messages (`events/messages.ts:108`), `POST /api/repos {owner}` (`api.ts:1795`), v3 org invitations (`v3-invitations.ts:531`).
- Gated already: mentions and notification delivery (D1 directory), sign-in, Tenant stubs, the Inbox (only the caller's own login).

Per request this is bounded (one Account plus up to 5 Repos). Across requests only rate limiting bounds it, and nothing deletes an object that holds only migrations.

Done when construction is explicit (`create` on Repo and Account, from the paths that make one) and every other entry answers absent without writing. In practice: migrate lazily, on the first write or on create, and let the read paths check for the entity row first, a check that writes nothing. Alternatively, the outer layer resolves a name in the directory (D1 or Registry) before it touches a stub. Either way, a test asks for a made-up repository and a made-up account and finds `ctx.storage.sql.databaseSize` unchanged (or `_migrations` absent). This belongs with the DO factoring (do-convention.md §1). The OAuth path's unbounded name is worth closing on its own now: apply `loginShaped` there.
