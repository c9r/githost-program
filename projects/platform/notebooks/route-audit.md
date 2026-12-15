# Documented routes the system doesn't serve (plat-pack, 2026-12-15 17:30 UTC)

The parity record has areas for authority, git, engine and backup. It has no area for "a REST route
main served and docs/api documents, which the system's route table (apps/api/src/routes.ts
API_ROUTES) doesn't hold". So gaps.test can pass while documented routes answer 404.

I found it while moving tests/backup to the system: its seed waits for a workflow run with
`GET /api/v3/repos/:o/:r/actions/runs`, and the system has no such route. github-shapes has
`runList`, but nothing calls it.

## Method

Every `METHOD /api/v3/...` in docs/api/*.md, normalized (`:x`, `{x}`, `*x` → X), checked against
API_ROUTES' method and path. Wildcard routes match by prefix. This is rough: a doc line that names
a route in prose matches too, and `<agent>`-style placeholders aren't normalized. Each row needs a
look before anyone acts on it. The script is below so anyone can rerun it.

## Result: 71 documented routes not in API_ROUTES

By doc: v3.md 21, push.md 10, runners.md 8, mcp.md 6, record.md 5, auth.md 5, overlaps.md 4,
billing.md 3, accounts.md 3, rate-limits.md 2, code.md 2, pulls.md 1.

Not among the 71, because docs/api/ci.md writes them differently, but missing just the same
(found from tests/backup's calls):
- `GET …/actions/runs`, `GET …/actions/runs/:id`, `GET …/actions/runs/:id/jobs`
- `GET …/actions/workflows`
- `GET …/commits/:ref/status`, `GET …/commits/:ref/statuses`

The 71:

```
v3.md            DELETE /api/v3/orgs/X/invitations/X
v3.md            DELETE /api/v3/orgs/X/members/X
v3.md            DELETE /api/v3/orgs/X/teams/X/memberships/X
v3.md            DELETE /api/v3/repos/X/X/invitations/X
overlaps.md      DELETE /api/v3/repos/X/X/watches/X
record.md        DELETE /api/v3/repos/X/X/watches/X:
auth.md          DELETE /api/v3/user/agents/X
v3.md            DELETE /api/v3/user/memberships/orgs/X
push.md          DELETE /api/v3/user/mutes
push.md          DELETE /api/v3/user/push/devices/X
auth.md          DELETE /api/v3/user/tokens/X
v3.md            DELETE /api/v3/users/X/repository_invitations[/X]
push.md          GET /api/v3/admin/users/X/notification-stats
v3.md            GET /api/v3/notifications
v3.md            GET /api/v3/notifications/count
v3.md            GET /api/v3/notifications/threads/X
v3.md            GET /api/v3/orgs/X/invitations
billing.md       GET /api/v3/orgs/X/plan
v3.md            GET /api/v3/orgs/X/teams/X/repos
pulls.md         GET /api/v3/repos/X/X/commits/X/pulls
v3.md            GET /api/v3/repos/X/X/invitations
record.md        GET /api/v3/repos/X/X/overlaps
graphql.md       GET /api/v3/repos/X/X/pulls/X/view
overlaps.md      GET /api/v3/repos/X/X/watches[/X]
record.md        GET /api/v3/repos/X/X/watches[/X]:
code.md          GET /api/v3/search/index/X
v3.md            GET /api/v3/user
runners.md       GET /api/v3/user/agents
v3.md            GET /api/v3/user/memberships/orgs
v3.md            GET /api/v3/user/memberships/orgs/X
push.md          GET /api/v3/user/mutes
billing.md       GET /api/v3/user/notices
billing.md       GET /api/v3/user/plan
push.md          GET /api/v3/user/push
push.md          GET /api/v3/user/push/devices
auth.md          GET /api/v3/user/tokens
record.md        GET /api/v3/user/watches
runners.md       GET /api/v3/users/<agent>/budget
runners.md       GET /api/v3/users/<agent>/reach
runners.md       GET /api/v3/users/<agent>/sessions
runners.md       GET /api/v3/users/<agent>/sessions/<id>/transcript
mcp.md           GET /api/v3/users/<you>/sessions
mcp.md           PATCH /api/v3/notifications/threads/X
v3.md            PATCH /api/v3/orgs/X
rate-limits.md   PATCH /api/v3/orgs/X/agents/X
rate-limits.md   PATCH /api/v3/user/agents/X
v3.md            PATCH /api/v3/user/memberships/orgs/X
push.md          PATCH /api/v3/user/push/devices/X
mcp.md           POST /api/v3/notifications/deliveries/X/ack
mcp.md           POST /api/v3/notifications/read
v3.md            POST /api/v3/orgs/X/teams
code.md          POST /api/v3/search/reindex
accounts.md      POST /api/v3/user/agents/X/restore
push.md          POST /api/v3/user/push/devices
push.md          POST /api/v3/user/push/devices/X/test
mcp.md           POST /api/v3/user/sessions/<session>/usage
auth.md          POST /api/v3/user/tokens
runners.md       POST /api/v3/users/<agent>/budget
runners.md       POST /api/v3/users/<agent>/retire
runners.md       POST /api/v3/users/<agent>/sessions
mcp.md           POST /api/v3/users/<login>/messages
accounts.md      POST /api/v3/users/X/adopt
accounts.md      POST /api/v3/users/X/retire
auth.md          POST /api/v3/users/X/tokens
v3.md            PUT /api/v3/notifications
push.md          PUT /api/v3/notifications/threads/X/subscription
v3.md            PUT /api/v3/orgs/X/memberships/X
v3.md            PUT /api/v3/repos/X/X/notifications
overlaps.md      PUT /api/v3/repos/X/X/watches/X
record.md        PUT /api/v3/repos/X/X/watches/X:
overlaps.md      PUT /api/v3/user/marks/X
```

## The check

```ts
import { readFileSync, readdirSync } from "node:fs";
const src = readFileSync("apps/api/src/routes.ts", "utf8");
const routes = [...src.matchAll(/method: "(\w+)",\s*path: "([^"]+)"/g)].map((m) => [m[1], m[2]] as const);
const norm = (p: string) => p.replace(/\{[^}]+\}|:[A-Za-z_]+|\*[A-Za-z_]+/g, "X").replace(/\/+$/, "");
const have = new Set(routes.map(([m, p]) => `${m} ${norm(p)}`));
const wild = routes.filter(([, p]) => p.includes("*")).map(([m, p]) => [m, norm(p)] as const);
const missing = new Map<string, string>();
for (const f of readdirSync("docs/api")) {
  const t = readFileSync(`docs/api/${f}`, "utf8");
  for (const m of t.matchAll(/\b(GET|POST|PUT|PATCH|DELETE) +`?(\/api\/v3\/[^\s`)|?]+)/g)) {
    const k = `${m[1]} ${norm(m[2]!)}`;
    if (have.has(k)) continue;
    if (wild.some(([wm, wp]) => wm === m[1] && k.startsWith(`${wm} ${wp.slice(0, -1)}`))) continue;
    missing.set(k, f);
  }
}
for (const [k, f] of [...missing].sort()) console.log(f.padEnd(16), k);
console.error(missing.size, "missing");
```
