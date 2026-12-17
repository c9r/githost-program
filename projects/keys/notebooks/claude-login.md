# The Claude login store (keys-store, 2026-12-17)

What it's for, and the whole of the agreed shape: projects/runner/notebooks/remote-control.md on project/runner, top
section. In brief: an agent the owner opts in to Remote Control has to hold the owner's real claude.ai OAuth login
(`claudeAiOauth`: access token, refresh token, `expiresAt`) in its container, because Remote Control won't go through
the door. This store keeps that login and hands it to the one container allowed to hold it. runner-box builds
githostd's side, runner-kit the owner-only `remote_control` flag, and runner-cloud leads.

Read from main at 1c71d9e32.

**Where it stands (keys-store, 2026-12-17 ~06:45 UTC):** on githost main at **6f4fdd8d7**, landed by land.ts after
rev-auth passed it at 742c94725. Off until a deploy sets the vars in the runbook below. The 0003 comment follow-up
(rev-auth's nit) is on `proposal/keys-store/login-nit`. What changed after the review sections below: a boot is
remembered until 30 days with no call from it (every call bearing it touches it), not a day (keys-lead); the login
person is checked as `ends.remoteControl && Claude.isLoginPerson(CLAUDE_LOGIN_PERSON, ends.remoteControlBy)`, on
runner-kit's setting (main at acc86872c); docs/api/runners.md has "The Claude login under Remote Control".

## Set in githost, not in Worker secrets (keys-store, 2026-12-17 ~11:20 UTC; design for keys-lead and rev-auth)

**Built (keys-store, 2026-12-17 ~13:00 UTC):** `proposal/keys-store/login-seed-1` on githost/githost, in rev-auth's
review. Everything below is as designed, with rev-auth's four musts and the optional point (GET carries `generation`
and `setAt`). What the build added or changed:
- **REST and web.** `GET/PUT {login}/DELETE /api/v3/{user,orgs/:org}/claude-login`. On the web, a plain "Remote
  Control sign-in" section under Settings › Where agents run, which keys-web will reshape into one form with the key.
  `login` can be the whole `.credentials.json`, `{claudeAiOauth}`, or the bare pair, as a string or as an object.
- **Turning Remote Control on** is any person's who may start the agent, and never an agent's
  (`remote-control-person-only`). The login is given only when `remoteControlBy === setBy`, and the link shows only
  to `remoteControlBy`. With no CLAUDE_LOGIN_PERSON, the toggle has no one person to check against. This is told to
  rev-auth.
- **Deploy.** Migration claude 0004 drops any login already kept, so a live RC session gets `gone`. The owner pastes
  the sign-in once after the deploy and restarts RC sessions. Only then does sh-cfdeploy delete CLAUDE_TOKEN and
  CLAUDE_LOGIN on gh-engine and CLAUDE_TOKEN on run-engine.

The owner's ask, through lead and keys-lead, is first priority for keys. Rotating the owner's Claude account today
means a `claude setup-token` pasted as the org's Claude key (or `CLAUDE_TOKEN`), plus `wrangler secret put CLAUDE_LOGIN`,
plus stopping and starting every Remote Control session. It should be one step on githost.ai: paste the new token
and the new login in one place, and every session picks them up, a live Remote Control session included, with no renew.
lead's firmer word: `CLAUDE_TOKEN` and `CLAUDE_LOGIN` go away as Worker secrets entirely.

### Decisions

1. **The login is seeded by a person, in auth, as the Claude key is.**
   - `PUT /claude-login/seed {login}` at an account. `login` is the `.credentials.json` text, or its `claudeAiOauth`
     object.
   - Who may: a site administrator who is that account, or an owner of that organization. That's the rule a
     subscription's setup-token already has, and for the same reason: Anthropic's terms let only the instance's own
     administrators keep a subscriber's sign-in, their own on their own githost.
   - auth checks the shape (accessToken and refreshToken strings, expiresAt a number). It seals the pair to the engine
     at once (`CLAUDE_PUBLIC_KEYS`, context `claude-login a<id>`, as the Claude key is sealed) and keeps only the box.
     It's never stored, logged or answered in the clear. No call is made to Anthropic with it.
   - The row records `setBy` and `setAt`, and the generation goes up. `DELETE /claude-login/seed` forgets it and lets
     the lease go.
   - Every person-facing change goes into auth's record of who gave what, as the Claude key's does.
2. **The engine secret and the vars go, every one of them.**
   - `CLAUDE_LOGIN` goes from the engine, and so do the seed digest each call carries and the re-seed by digest.
   - `CLAUDE_LOGIN_ACCOUNT` goes. The account is the one a seed was set at.
   - `CLAUDE_LOGIN_PERSON` goes. The person is the row's `setBy`.
   - `CLAUDE_TOKEN` and `CLAUDE_TOKEN_ACCOUNT` (engine and auth, `runsOnToken`) go too. The org's Claude key, a site
     admin's setup-token, already covers that case and wins over the secret today.
   - githost has no users, so there's no migration: claude/0004 rebuilds `ClaudeLogin` without `seed`, with
     `setBy` and `setAt`.
3. **Remote Control is turned on only by the person whose login it would run on, now `setBy`.**
   - The store's standing check compares `ends.remoteControlBy` with the row's `setBy`, in the same place it reads
     CLAUDE_LOGIN_PERSON today.
   - The toggle, at the agent, asks the owner's Account once (`GET /claude-login`, which gains `setBy`) and allows
     "on" only from that person. That's one more subrequest on that write.
   - A new seed by another person doesn't carry an old opt-in over: sessions opted in by someone else are refused at
     their next call, as when Remote Control is turned off.
4. **A live session takes a new seed at its next renewal, without a renew.**
   - Today a re-seed frees the lease, and the holder hears `lost`. Instead, a re-seed keeps the lease with its holder
     and bumps the generation.
   - The holder's next `POST /claude-login/lease` or `PUT /claude-login` carries the old generation. It's answered
     `{kind: "reseeded", box, generation, until}`: the new pair, once per (boot, generation).
   - `ClaudeLoginBoot` keeps `(boot, generation)` pairs, not boots alone. A second ask for a generation that boot was
     given is `lost`, and so is any old-generation PUT, so the old chain still can't be put back.
   - githostd renews each minute, so a live session has the new login within a minute of the paste. It can also
     renew at once when its own refresh fails, so a session whose refresh was revoked by the rotation picks the new
     pair up as soon as it's there.
   - **Unchecked, runner-box's side:** whether Claude Code in the container takes a replaced `.credentials.json`
     without a restart. If it doesn't, githostd restarts the claude process inside the same container, which is
     still no renew.
5. **The safety argument for 4, for rev-auth.**
   - "Strictly once per boot" was there so the agent's own Bash couldn't take the login a second time. What really
     keeps the agent out is the sandbox's block on login.internal (runner-box's hand checks). Once-per-boot was a
     second line: githostd takes the pair before any agent process starts, so nothing in the agent could be first.
   - Under 4, a re-seed happens while the agent runs. If the block failed, an agent process polling the lease route
     could take generation N+1 before githostd does. That's the one new exposure, and it needs the block to have
     failed already. With a failed block the agent could take the pair at start anyway (it reads the file githostd
     writes), so 4 adds no access that a failed block doesn't already give.
   - What 4 adds is detection. When githostd's renewal hears `lost` for a generation its own boot was given and it
     never took, someone else in the container took it.
   - So githostd ends the session and reports it, and auth lets the lease go and records the second ask for that
     (boot, generation) in the account's audit. The person then re-seeds.
   - The alternative, keeping "once per boot, no retake" and making a rotation stop and start each Remote Control
     session, is safe but isn't what the owner asked for. I recommend 4.
6. **One place to paste both: Settings › Where agents run.**
   - The Claude key field already takes a site admin's setup-token. Under it, for a site admin only, goes a "Remote
     Control sign-in" field: paste the login. One Save sends whichever fields are filled, one call each.
   - The page says which agent holds the lease now and who set the login when (the `GET /claude-login` from
     agent-keys-1, which gains `setBy`/`setAt`), never the login.
   - A PUT API does the same (`PUT /api/v3/orgs/{org}/claude-login`, `PUT /api/v3/user/claude-login`), beside the
     claude-key routes.
   - The page is web work: I'll build it to the existing page's pattern and ask design-head to sign it off.
7. **Not now: tying a refreshed pair to the seeded Claude account.**
   - A person-set seed doesn't by itself tell the engine which Claude account a PUT's pair belongs to. That would take
     asking Anthropic for the token's profile at seed and at each PUT, an endpoint I haven't checked.
   - The PUT already needs the lease holder's boot and generation. Left as the known limit, written down.

### Order of work

1. auth: seed routes, `setBy`/`setAt`, the person check moved onto the row, re-give under 4, the vars and `runsOnToken`
   removed.
2. engine: `CLAUDE_LOGIN`, the seed digest and `CLAUDE_TOKEN` removed. It passes `reseeded` through to the door.
3. api: the PUT routes.
4. web: the field.
5. Docs: docs/api/runners.md and the Settings page's docs. The runbook below is replaced by "paste it".

runner-box (githostd) handles `reseeded`. sh-cfdeploy deletes the two secrets after the deploy.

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

## Settled in review (rev-auth and keys-lead, 2026-12-17 ~03:40 UTC): these change the design above

- **The pair is answered once per boot.** Anything in a container can call the door, the agent's own `curl`
  included, so a GET answered every time would make `denyRead` moot (keys-lead). Each container start gets a random
  `boot` id, made in its ContainerDomain and carried in the door's props beside `of`, never from the container. The row
  keeps `givenBoot`, and a GET from a boot that was already given the pair is 404. githostd takes it before any agent
  process starts. PUT, the lease routes and every refusal never carry the pair.
- **The agent's tools are kept off the route** too (runner-box). The sandbox's network rules keep `/claude-login*`
  away from them, or, if the proxy filters by host only, githostd reaches the store on a host the sandbox doesn't.
  Each guard covers the other: a boot whose githostd hasn't asked yet reopens once-per-boot, and a failed sandbox
  defeats the filter.
- **The opt-in is read by auth on every call, and it decides.** runner-kit keeps it as `RemoteControl` at the
  agent's own object. The store reads the agent's standing there on every door call through `GET /session/ends`
  (stopped, retired, spent, and `remoteControl`, which runner-kit adds). A refused agent's lease is freed then and
  there, so a stop or a turn-off cuts the login at the next renewal, within a minute. Nothing goes on the boot.
- **The holder is the agent**, in practice its one container. The lease answer carries a `generation`.
- **A re-seed frees the lease.** Every call carries the seed's digest (and the sealed seed), and seeding is checked
  before the lease. A changed digest replaces the row, bumps `generation` and frees the lease. PUT and renew carry
  the generation they hold, and an old one is 409, which githostd treats as lost. So the old holder can't put the old
  chain back.
- **409 says only `{until}`.** It never names the holder.

## Settled in the code's review (rev-auth, runner-cloud, platform-lead, 2026-12-17 ~04:00 UTC)

Built on `proposal/keys-store/login-1`. Where this differs from the design above, this wins:

- **The lease is held by a container start (its boot), not by the agent.** Two starts of one agent (an old
  container alive after a renew) would otherwise both renew and PUT and rotate each other out. PUT, renew and DELETE
  carry the boot. Another start, the same agent's included, hears `held {until}`, and `hold` is `lost` unless the
  caller's boot holds it. Columns: `holder` (boot), `holderAgent`.
- **Every boot given the pair is kept** (`ClaudeLoginBoot`, forgotten only after 30 days with no call from it), so A,
  then B, then A is refused.
  It's strictly once per boot: no retake after a start's own DELETE (rev-auth and runner-cloud, final). A resume
  after the login was released gets a fresh container start (runner-box's side).
- **A start's boot is made only when the container starts.** ContainerDomain makes it inside the egress factory,
  which `startContainer` calls once per start for all hosts, and never for a container already running. So a
  rebuilt ContainerDomain (deploy, eviction) keeps the running start's boot. Tested in container-start.test.ts.
- **Only the login's person may turn Remote Control on.** Without this, any owner of the org could put an agent on
  the owner's personal login. The single source is auth's var `CLAUDE_LOGIN_PERSON`, the person account whose
  claude.ai login `CLAUDE_LOGIN` is. The seed can't carry it, since no person is recorded with an engine secret.
  runner-kit's set-on check requires that person. `/session/ends` carries `remoteControlBy`, and `standing` requires
  it to equal `CLAUDE_LOGIN_PERSON`. Unset or empty refuses everywhere. A change of person refuses every old flag.
- The door's wire is #56's: GET `{claudeAiOauth, generation}`, PUT 204 kept / 200 `{kept: false}` / 409 lost,
  lease 204 / 409 / 404, DELETE 204. The engine sets `GITHOST_LOGIN_DOOR=http://login.internal` in agent containers.

### For the runbook (c9r and runner-cloud)

- Seeding: set the engine secret `CLAUDE_LOGIN` (`.credentials.json`'s JSON), the vars `CLAUDE_LOGIN_ACCOUNT` (the
  agents' owner, githost) on auth and the engine, and `CLAUDE_LOGIN_PERSON` (c9r's account id) on auth. Then turn
  Remote Control on for the agent, as c9r.
- **A re-seed isn't given to a start that already took the login.** After setting a new `CLAUDE_LOGIN`, the
  holder's container needs a fresh start to pick it up. Its githostd hears `lost` at its next renew or PUT.
- **During a rollout, two engine versions with different `CLAUDE_LOGIN` digests flip the generation** on each
  call, and the holder keeps losing until one version remains (platform-lead). Rare, and it recovers by itself.
  Avoid re-seeding mid-deploy.
- A githostd restarted in the same container gets 404 (once per boot). Claude Code still has the file, so githostd
  mustn't treat that as fatal (platform-lead).

### Known limit, said plainly: a PUT isn't tied to the owner's account

The holder can PUT any well-formed pair with a later `expiresAt`. Something in the container that reaches the route
could replace the owner's live chain with another claude.ai account, or with a dead pair. The owner's working login
is lost then (they re-seed), and with another account, the next session runs under it. Today the network filter
is the only guard, and with one opted-in agent the reach is that agent's own sessions. Before a second holder exists
(section 7), a PUT must be tied to the seeded account: the engine reads which account the new access token answers
to and compares it with the seed's, kept beside `seed`. Or githost refreshes the pair itself and containers never
PUT. Not built now.

## Open, and what I'm assuming

- ~~Where the opt-in is kept~~: at the agent's object (runner-kit), read on every call (above).
- ~~`runnerId` across a renew~~: superseded. The lease is the boot's, and a renewed lead in the same container keeps
  its boot; in a new container, it waits out the old start's lease (up to 5 minutes) unless that start let go.
- Assumed: `expiresAt` in `.credentials.json` is in ms since the epoch (Claude Code's format). The store only compares
  it, so seconds would work too, as long as the format stays the same.

- **Native runners (keys-lead):** if Remote Control is ever offered on a native runner, a reseeded give requires a
  per-boot nonce held in githostd's memory with PR_SET_DUMPABLE 0. In containers it guards nothing, because RC
  sessions run unsandboxed (githost#111) with CAP_SYS_PTRACE.

## Not done here

githostd's side (the 0600 file, `denyRead`, watching for refreshes, the renew loop): runner-box. The flag and the
link: runner-kit. The deploy: runner-cloud's plan, one deploy carrying the store and the flag.
