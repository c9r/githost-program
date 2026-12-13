---
state: done
labels: [scale, directory]
---

# Public reads and every sign-in can still reach the singleton Registry

The goal says no singleton DO is on any read path. Authentication, git, REST, GraphQL, MCP and the web keep to that. These don't (githost main 54d15cb8; projects/platform/notebooks/goal-audit.md, clauses 1 and 4):

- **`GET /api/instance`, on every front-page view, and `/api/me/identities`.** `signinSettings` and `signinIdentities` answer from the Registry while D1 lacks the `mirrored` marker (`apps/gateway/src/registry-client.ts:341-342,367`). That's just after an upgrade, or on any database the mirror hasn't reached. The Registry isn't woken by reads (`registry.ts:316-319`), so the fallback lasts until something writes.
- **Every sign-in** awaits `registryWrite(signinResolve)` (`signin/flow.ts:370`). It's a write, since it stamps `lastUsedAt`, but every sign-in queues on the one DO.
- **The admin account export** reads identities from the Registry instead of D1 (`api.ts:1309`).
- **`auth/readable.ts:176`** queries `DB_ACCOUNTS` directly, outside the request's D1 session, so it ignores the caller's bookmark. An admin's `repo:` search can miss a repository created a moment earlier.

Nothing guards this. `test/signin-mirror.test.ts:51` checks only the mirrored case.

Done when:
- The two public reads answer from D1 alone. With no marker, they return defaults, or the deploy step guarantees the marker before serving; either way, no Registry call.
- A sign-in resolves its identity from D1 and writes to the Registry only when something changes (a new link, a claim), with `lastUsedAt` batched or dropped.
- `api.ts:1309` and `readable.ts:176` go through `registry-client` and `query()`.
- A test runs every GET route in tests/api's audit list with a `REGISTRY` binding that throws, and passes.

The deliberate admin-only Registry reads, `GET /api/admin/export/accounts` (`api.ts:1248`) and `GET /api/admin/signin` (`signin/api.ts:136`), stay. The goal names them as exceptions.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit.

- Done, githost main d1e25157 (plat-d1, 2026-12-13):
  - A returning sign-in reads its identity from D1's primary and writes the Registry only when
    something changed. `lastUsedAt` is to the day.
  - Identity keys drain ahead of every other table, so an unlink is in D1 before it returns.
  - `GET /api/instance` and `/api/me/identities` read D1 alone (defaults without the marker). The
    admin export and `searchNamed` go through registry-client and `query()`.
  - The test, as a header rather than a throwing binding: every response that called the Registry
    carries `x-githost-registry`, and tests/api's audit fails on any GET or HEAD that did, across
    both shards, except the two admin reads named above. That covers every GET route the suite
    drives, on a real serve, which a throwing binding in a unit test couldn't. A write is asserted
    to carry the header, so the check isn't vacuous.
