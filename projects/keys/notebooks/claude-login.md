# The Claude login store (keys-store, 2026-12-17)

What it's for, and the whole of the agreed shape: projects/runner/notebooks/remote-control.md on project/runner, top
section. In brief: an agent the owner opts in to Remote Control has to hold the owner's real claude.ai OAuth login
(`claudeAiOauth`: access token, refresh token, `expiresAt`) in its container, because Remote Control won't go through
the door. This store keeps that login and hands it to the one container allowed to hold it. runner-box builds
githostd's side, runner-kit the owner-only `remote_control` flag, and runner-cloud leads.

Read from main at 1c71d9e32.

## The design

### 1. Where it lives, and who sees it in the clear: only the engine

A second table in auth's claude aspect, `ClaudeLogin` (migration claude/0003), one row, in the AccountDomain of the
account whose agents may use it:

| column | what |
|---|---|
| `accountId` | PK |
| `box` | the `claudeAiOauth` JSON, sealed to `CLAUDE_PUBLIC_KEYS`, context `claude-login a<accountId>` |
| `expiresAt` | the pair's `expiresAt` (ms), in the clear: when it expires isn't a secret, and PUT compares it |
| `seed` | SHA-256 (hex) of the `CLAUDE_LOGIN` text this row was last seeded from |
| `holder` | the lease: the holding container's `runnerId`, or null |
| `holderAgent` | the holding agent's id |
| `leaseUntil` | ms; past it the lease is free |
| `updatedAt` | ms |

**auth never sees the pair in the clear.** The engine seals before anything goes to auth, and opens what auth
returns. This is the Claude key's rule (only the engine holds `CLAUDE_KEYS`, the private ring). Why it matters more
here: AccountDomain is the object everyone signs in through, and it's the one export and backup read from. A row
that's sealed to a key auth doesn't hold is worthless from there, whatever a later export or backup route reads by
mistake. The engine gets `CLAUDE_PUBLIC_KEYS` as a plain var, because sealed-box can't derive the public half from
the private ring. It's the same value auth has, made by config/keys.ts with the ring.

The context names the login, not the key (`claude-login`, not `claude-key`), so a Claude-key box can't be passed off
as a login, or a login as a key.

### 2. Whose account: the one the deployment names

The seed is an operator secret, like `CLAUDE_TOKEN`, so it's paired the same way. The engine has the secret
`CLAUDE_LOGIN` and the var `CLAUDE_LOGIN_ACCOUNT`, which is the id of the account whose agents may hold it (githost,
the org that owns the program's agents). The login is the owner's (c9r's). What makes using it the owner's choice is
the opt-in, which only the owner can set (runner-kit). The store's own rule is narrower: only a container whose
agent belongs to `CLAUDE_LOGIN_ACCOUNT` and is opted in.

### 3. Seeding, and knowing a newer `CLAUDE_LOGIN`: by digest

Comparing `expiresAt` can't tell a re-seed: a refreshed pair usually expires later than the seed did. So the row keeps
the SHA-256 of the `CLAUDE_LOGIN` text it was seeded from. On every `GET`, the engine sends `seed` (that digest) and
`seedBox` (the secret's `claudeAiOauth`, sealed) along with the request. auth, in the same call:

- with no row, or `seed` different from the row's, replaces `box` and `expiresAt` with the seed's and sets `seed`.
  The secret changed, so the owner re-seeded.
- otherwise it keeps the row, which is the refreshed, live pair.

So seeding takes no extra call, and setting a new `CLAUDE_LOGIN` and deploying is all a re-seed takes. That's also how
the owner recovers after a restore, or after a revoked login. A SHA-256 of a JSON holding two high-entropy OAuth
tokens says nothing about them.

### 4. The lease: one holder, renewed while the session lives

Two containers refreshing would revoke each other's refresh tokens, so one holds the login at a time.

- `GET` takes the lease when it's free, when it's past `leaseUntil`, or when the caller holds it already. A
  container started again in the same runner (`runnerId`, the DO name, which stays across a session's renew) gets it
  straight back. Anyone else gets 409, which says until when.
- The lease lasts `LEASE_MS` = 5 minutes. githostd renews it every minute while the session lives
  (`POST /claude-login/lease`, no body). A container killed without its `DELETE` frees the login within 5 minutes,
  not hours. runner-cloud suggested tying expiry to the token's refresh window, but a renewed lead in another runner
  could be locked out for most of an hour.
- `DELETE /claude-login/lease` frees it at once, from the holder only.
- `PUT` is accepted only from the holder, and it renews the lease too.

### 5. The door routes

These are answered from the container's props, with no token in the container, like `/disk`. The container is
identified only by `egress.of` (`runnerId`, `ownerId`, `agentId`, from the sealed boot).

| route | answer | engine subrequests |
|---|---|---|
| `GET /claude-login` | 200 `{claudeAiOauth}` and the lease; 404 not opted in or no `CLAUDE_LOGIN`; 409 `{until}` held elsewhere | 1 |
| `PUT /claude-login` `{claudeAiOauth}` | 204 kept, or 200 `{kept:false}` when not newer; 409 not the holder | 1 |
| `POST /claude-login/lease` | 204 renewed; 409 not the holder | 1 |
| `DELETE /claude-login/lease` | 204 | 1 |

Each makes one call from the engine, `POST/PUT/DELETE /api/runner/claude-login…` with the container claim, as
`/claude` does today. api makes one call to the owner's AccountDomain. So each is fixed at 1 and 1, whatever the
number of agents or refreshes.

The engine refuses with 404 before calling anything unless all of these hold:
- `CLAUDE_LOGIN` is set;
- `of.ownerId` equals `CLAUDE_LOGIN_ACCOUNT`;
- the props say `remoteControl`. runner-kit adds `remoteControl: true` to the sealed boot body for an opted-in job,
  and the engine copies it into `ContainerEgressProps`.

auth checks again, from the claim and not from what the engine says. `RunnerOps.containerAgentOf` requires
`iss: engine`, purpose `container`, `acting.for`. The agent must belong to this account and be opted in (read from
wherever runner-kit keeps the flag: **open, see below**).

The engine checks a PUT's body: it must be `claudeAiOauth` with string `accessToken` and `refreshToken` and a number
`expiresAt`, and at most 16 KB. Anything else is 400.

### 6. Never logged, echoed, exported or backed up

- No body or answer of these routes goes to a log. Errors name the route and the status, never a field.
- The engine answers with `Cache-Control: no-store`. The pair is never in an error's text.
- **Export and backup:** auth has no per-table export. Backups read auth only through named clients (account,
  plan, rate, identities, grant, tree; `admin-account-backup.ts`), and none of them reads the claude aspect, which is
  why the Claude key isn't backed up either. A test names `ClaudeLogin` and checks that no export or backup read
  returns it. It's sealed besides, so a mistake there leaks nothing usable. After a restore the row is gone, and the
  next `GET` seeds again from `CLAUDE_LOGIN`. If that's older than the last refresh, it's stale, and the owner
  re-seeds.
- `GET /claude-key` and every other route of the aspect never mention it. No page shows it.

### 7. A second opted-in agent: planned, not built

With two agents, either the lease passes between them, or githost refreshes the pair itself and hands each container
only an access token, never the refresh token. The second fits this store as it is: the refresh token never has to
leave it, and an access-token route would be a fifth door route. Only the single lease is built now.

## Open, and what I'm assuming

- **Where the opt-in is kept** (runner-kit's flag). auth's check needs to read it on the agent. If it's on the agent's
  record in auth (as `size` and `image` are carried on jobs, it may be on the Session in repo), auth reads it there.
  Otherwise the only check is the sealed boot's `remoteControl`, which repo seals and the engine checks. That's still
  owner-only, if runner-kit sets it only from the owner's start. **Asking runner-kit.**
- Assumed and unchecked: `runnerId` stays the same across a session's renew and resume, so a renewed lead in the same
  runner isn't locked out at all. If it doesn't, a renewed lead waits up to 5 minutes.
- Assumed: `expiresAt` in `.credentials.json` is in ms since the epoch (Claude Code's format). The store only compares
  it, so seconds would work too, as long as the format stays the same.

## Not done here

githostd's side (the 0600 file, `denyRead`, watching for refreshes, the renew loop): runner-box. The flag and the
link: runner-kit. The deploy: runner-cloud's plan, one deploy carrying the store and the flag.
