# mcp: the MCP Worker (plat-record, 2026-12-14, draft for the port)

*The target for `apps/mcp`, per system-design.md (which wins). It's written from an inventory of today's
`apps/gateway/src/mcp` (mcp.ts, tools.ts, supervise.ts, views/) and of the clients on githost
project/platform at f081c19b.*

## What it is

A thin public front. It speaks MCP's Streamable HTTP on its own host and maps each tool onto repo's and
auth's typed clients. It never calls api's routes and never builds GitHub v3 shapes. Today every tool
builds an `/api` or `/api/v3` Request and runs it in-process through the gateway's router, then reshapes
REST JSON. All of that goes.

- **Defines** `SessionDomain`, one object per MCP session.
- **Holds** `SERVICE_KEYS` (mcp) and `IMAGE_PROXY_KEYS`.
- **Binds** auth (AuthService, AccountDomain), repo (RepoService, Repo, Tenant and Inbox Domains), D1
  `directory` and `facts` (read only), and the rate limiters. This is `config/workers.ts`, unchanged.

## Routes (public, on the MCP host)

| Route | Purpose | Subrequests |
|---|---|---|
| `POST /mcp` | JSON-RPC: `initialize`, `server/discover`, `ping`, `tools/list`, `tools/call`, `resources/list`, `resources/read`. Plain JSON responses, no SSE. Protocol 2026-07-28 with its headers (`MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`), and the three 2025 versions via `initialize` | ≤ 2 + 1 + the tool's bound |
| `GET`/`DELETE /mcp` | 405, `Allow: POST` | 0 |
| `GET /.well-known/oauth-protected-resource[/mcp]` | the resource metadata naming auth's authorization server. Served by mcp on its own host (system-design) | 0 |

The transport's refusals carry over as they are: batches, content types other than JSON, bodies over
4 MiB, and Origin and Host checks against DNS rebinding.

## Authentication, once per request

1. **Shed first.** Every request without a verified credential counts against the per-IP anonymous
   limiter. A credential earns its own bucket only once it verifies, and a refused credential is charged
   to the IP (platform-lead's rule, so random credentials never escape shedding).
2. **No Authorization header:** 401 with
   `WWW-Authenticate: Bearer realm="githost", resource_metadata="<origin>/.well-known/oauth-protected-resource/mcp", scope="mcp"`.
   Cookies are ignored.
3. **A bearer credential** (connector OAuth token, PAT or agent token): look in lib's seal cache, keyed by
   sha256 of the credential. On a miss, auth verifies it: AuthService `POST /credentials/verify`, purpose
   `verify`, `aud` the Workers this request will call. As of f081c19b, auth's table has Account `/verify`
   instead; whichever auth settles on is the client mcp calls.
4. **A connector token is valid only at mcp.** Today an AsyncLocalStorage marker holds this. In the
   target, auth's seal names the connector's resource, and mcp refuses a connector seal whose resource
   isn't mcp's. Which seal field carries the resource is auth's to settle with plat-retire.
5. **Every Domain call** carries `S(mcp, <tool's purpose>)` `on` the seal, signed with mcp's
   SERVICE_KEYS. On `grant-stale`, mcp forgets the cached seal and re-verifies once, never more
   (architect's third check, tested).

## SessionDomain

It replaces today's sealed `Mcp-Session-Id`, which used the gateway's AUTH_SECRET.
- **Keyed by** a random session id from `initialize`, returned in `Mcp-Session-Id`.
- **Holds** `{principalId, kind, client name, drawsViews, created, lastSeen}`, plus the bindings the views
  use, which today are separate AUTH_SECRET seals (`view-decide`, 15 minutes; `view-mark-seen`). A view's
  binding becomes a row in the session, so mcp needs no symmetric key of its own.
- **A request** with a session id reads it: one call, counted in the "2". A session never authenticates.
  Every request still presents its bearer credential, and the session's principal must equal the seal's
  subject, or the request gets 404 for the session.
- **Its own alarm** expires idle sessions after 30 days. Today's tokens last 30 days, and agents get no
  session, as today.

## Tools: what each maps onto

Each tool declares its purpose and its bound: the number of client calls mcp makes, at most 4 (system-
design). What a Domain spends inside its own invocation is counted in that Domain's route bound, not in
mcp's.

| Group | Tools | Onto | Exists at f081c19b? |
|---|---|---|---|
| Code reads | read_file, list_tree, log, compare, connector `record` | RepoDomain `/code/*` (blob, tree, history, compare) | **no:** RepoDomain has no code, collab or record routes, and there's no Repo client |
| Record | record, program_status, project, board, schema, decision | RepoDomain record routes | **no** |
| File commits | commit_files, ask_decision, decide, record_reported_decision, view_decide | RepoDomain `commitFiles` (expected head, trailers, front-matter edits) | **no** |
| Pulls | pull_request, pull_files, open/update/review/merge_pull_request, cancel_merge | RepoDomain pulls routes; pull_request also Inbox `markSubjectsRead` | Inbox yes; Repo **no** |
| Issues | issues, issue, open_issue, comment, edit/delete_comment, promote | RepoDomain conversations routes; issue also Inbox | Inbox yes; Repo **no** |
| Overlaps, watches | overlaps, watch, unwatch, watches | RepoDomain overlaps and watches; Inbox `putWatch`/`deleteWatch`/`watches` | Inbox yes; Repo **no** |
| Code search | search | RepoService `/code/search` through the engine | **no** (reads `search` is repository search) |
| Inbox | notifications, read_notification, ack_delivery, send | Inbox `threads`, `markThreadRead`, `ack`, `message`. send also needs recipients resolved by login: D1 `directory` read | yes |
| Inbox long-poll | take_delivery | today's long-poll. The target has `GET /channel`, a WebSocket | **gap:** no request-response take. Either Inbox keeps a bounded `take` route, or the tool goes (agents use the channel) |
| Repositories | repos | reads `repos` | yes |
| Sessions, budget | session, whoami, report_usage | auth Account `/session`, `/session/list`, `/session/usage`, `/budget`; profile | routes yes; **no client** mcp can use (web's covers 4) |
| Supervisor | start_agent, agents, agent, stop/renew_agent, set_goal, budget, fund, retire_agent, transcript | auth Account `/agents`, `/session*`, `/budget*`, `/retire`, `/transcripts/:session` | routes yes; **no client** |
| Connector views | show_decision, show_for_you, show_project, view_decide, view_mark_seen | Repo record reads; Inbox `decisions` and `mark`; reads `reviews` | partly |

**Tools over the bound today, and how each fits:**
- **show_for_you (20):** Inbox `decisions` + reads `reviews` + Inbox `threads` = 3. It no longer prefetches
  up to 3 decision bodies. The view fetches one when it's opened, through `show_decision`.
- **show_project (16):** a Repo composite record read (project, plan, board) + Inbox `mark` = 2. That
  needs a Repo `GET /record/project-view` returning project, plan and board in one answer. This is a page
  read of the same kind as the Overview, which comes to me after lib.
- **decide (12) and view_decide (9):** a Repo `POST /record/decide` that reads the decision, checks
  `can_decide` from its own rows, and commits with its trailers. One call, and the Domain owns the
  authority it checks today through a payload field.
- **send (15):** D1 resolve of up to 5 logins, then Inbox `message` once per recipient. That's up to 6
  calls, so either the cap drops to 3 recipients or Inbox takes a batch `POST /messages` to many. I'd ask
  for the batch.
- **start_agent (19) and renew_agent (14):** a single auth Account `POST /agents` that creates the agent
  and starts its session. Account already owns both, and auth → repo carries the Tenant side.
- **whoami (13):** auth profile + session + budget, as one Account read `GET /whoami`, plus the goal's
  conversation (Repo) = 2.
- **transcript (12):** Account `/session/list` + `/transcripts/:session` = 2.
- **merge_pull_request (12), open_pull_request (10) and pull_request (9):** one Repo route each, plus Inbox
  for pull_request = ≤ 2. Their cost moves into Repo's own bounds.

**Dropped:**
- the `NOTHING` step (`GET /v3/rate_limit`), which existed only to keep route counts fixed;
- authority read from an inner route's 401 or from a payload's `viewer.can_*`. The Domain refuses.

## Views (MCP Apps)

The three `ui://githost/{decision,for-you,project}` resources move as they are. That covers the esbuild
bundle, the bridge, CSP `connectDomains: []`, `text/html;profile=mcp-app`, and resources only for
connector clients that draw views. The build step moves into apps/mcp.

## Rendering

Tools return Markdown and data, not HTML, so mcp signs no image markers today. `IMAGE_PROXY_KEYS` stays
declared, for when a tool returns rendered HTML, which views may.

## Tests

- **Unit, in workerd:** the transport (versions, headers, refusals), the 401 and metadata, connector-only
  at mcp, the shed with a random credential, the grant-stale re-verify happening once, SessionDomain
  (create, read, principal mismatch, expiry), and the tool table (every tool declares a purpose and a
  bound ≤ 4).
- **Contract:** each client mcp uses replays the callee's fixtures (repo's and auth's).
- **Assembly on the one-Miniflare serve:** tests/api/mcp.ts and oauth.ts's MCP checks, ported to call mcp's
  host.

## Asks

- **plat-actors and plat-git (repo):**
  - the Repo routes and client for code reads, record, file commits, pulls, conversations, overlaps and
    watches;
  - `GET /record/project-view` and `POST /record/decide`;
  - `/code/search` through the engine;
  - Inbox: a batch `POST /messages`, and a decision on `take`.
- **plat-retire (auth):**
  - a typed client mcp can import, for credentials verify, profile, sessions, usage, budget, fund, agents,
    retire and transcripts;
  - `POST /agents` creating and starting in one call;
  - `GET /whoami`;
  - how a connector seal names its resource;
  - settle `/credentials/verify` against Account `/verify`.

## Order

1. **Now:** the shell. Transport, auth, the shed, SessionDomain, metadata, views, tools/list, and the
   tools whose clients exist: repos, notifications, read_notification, ack_delivery, watches, send.
2. As repo's and auth's routes land, the rest of the tools, group by group, each with its contract replay.
3. Assembly on the serve once repo and auth are up.

## Settled since the draft (2026-12-14)

- **Shared REST composition** (platform-lead). Where a tool does what a REST route does (repos, issues,
  pulls, releases, collaborators, notifications, watches), mcp calls plat-fetch's `@githost/rest`
  functions, the same ones api and web call. Each function declares its bound, so a tool's bound is the
  sum. Tools without a REST twin go straight to the Domain clients: record, decisions, conversations,
  overlaps, sessions and the supervisor tools.
  - **rest's order:** Inbox; repositories, collaborators and invitations; orgs; tokens; releases; agents;
    code, issues, pulls and CI. It starts once gateway landing 2 is on main.
  - **Until rest has an area,** the shell's tools call the Domain clients directly and switch to rest when
    the area lands. If mcp needs an area first, I write it in packages/rest on rest's pattern and tell
    plat-fetch.
- **Verify:** auth's `POST /service/credentials/verify` (4c01fcd6) for OAuth bearers.
- **Repo's order** (plat-actors):
  1. meta and refs, then code reads (with plat-pack's engine half, `/code/search` included);
  2. commitFiles (`POST /commits`);
  3. pulls;
  4. conversations, overlaps and watches;
  5. the record, with project-view and decide.

  The tools port in that order.
- **Inbox** (plat-git):
  - `POST /deliveries/take` answers `{delivery | null}` with no wait. take_delivery calls it.
  - Several recipients go through RepoService `POST /messages`, with `{to: ≤5 accountIds, …}`, answering
    `{sent, refused}`. That's one call from mcp.
  - Both land after Inbox's body.

## Status: the shell (2026-12-14)

`proposal/plat-record/mcp-2` at 4a03f2805, five commits on project/platform c62155327, proposed. It's mcp-1
rebased, plus lib's `client-ip` and mcp's adoption of lib-3: `forget`, lib's HttpError, and lib's runtime
and runtime-modules types. On the rebased tree, root typecheck, lint, fmt:check, check:workers (36/36), the
sources check ([]), mcp's 38 tests and lib's 116 Node and 10 workerd tests are all clean.

- **Built:** POST /mcp (2026-07-28 with `=?base64?` headers, and three 2025 versions; GET and DELETE answer
  405 with `Allow: POST`); refusals for batches, non-JSON, bodies over 4 MiB, Origin and Host;
  notifications answer 202. Both protected-resource metadata paths. Auth once per request through auth's
  verify route, with lib's seal cache keyed by sha256. Grant-stale forgets the seal, verifies again once
  and retries once, and a second grant-stale is an MCP error. The shed: unverified credentials go to the
  per-IP anonymous limiter, verified ones to their own bucket. SessionDomain, opened at initialize for
  connectors only. The tool table: repos, notifications, read_notification, ack_delivery and watches,
  each with a purpose and a bound of 1. Views live in apps/mcp/src/views. Service claims S(mcp, purpose)
  are signed in src/claims/service-claims.ts, and oxlint confines claims-sign to that file.
- **Limits:** subrequests 9 (1 verify, 1 session, 1 sign spare, 2 grant-stale, bound 4). mcp is out of
  config/workers.ts's UNBOUNDED.
- **Tests:** 38 in the workers pool. They cover transport, caller (401 and its header, cookies ignored,
  the seal cache, the random-credential shed, the IPv6 /64, the grant-stale paths), SessionDomain (open,
  409, 404 on another principal, binding expiry, the alarm sweep and the idle delete), the tool table (a
  counting fake, with each call's claim checked) and contract replays of three repo fixtures.
  typecheck, lint, fmt:check and check:workers are clean. The sources check shows only two web double
  casts already on project/platform: apps/web/src/lib/code/shape.ts:14 and test/code-reads.test.ts:128.

### Departures, with reasons

- **`MCP_ORIGIN` var.** `PUBLIC_ORIGIN` names the apex and authorization server. mcp's resource and its
  Host check need mcp's own host. The production instance must set the var. The selfhost render sets
  only `PUBLIC_ORIGIN` today.
- **Seal aud `["mcp","repo"]`.** SessionDomain and mcp both open the seal: SessionDomain to check the
  principal, mcp to read it on a cache hit (one Ed25519 verify per request).
- **Every request with a bearer is verified**, ping and discover included. A bad token is 401 there now;
  the gateway answered it.
- **A request with no credential** is charged to its IP before the 401, so floods of bare requests shed
  too. The auth meter is charged only on a cache miss.
- **Tool results.** The Inbox tools return Inbox's values (ids, not the v3 shapes) until rest's Inbox area
  lands. They refuse `page` > 1, because Inbox pages by cursor. notifications filters `reason` on the
  client side. ack_delivery takes Inbox's delivery id format (`[A-Za-z0-9_-]{1,64}`), not 16 hex. repos
  clamps `limit` to 100, and `after` carries reads' opaque cursor. Descriptions and schemas are unchanged.
- **Domain refusals become tool errors** (`isError` results), 5xx and non-stale 401 included. Only a
  second grant-stale is a JSON-RPC error. Errors are lib's HttpError, now that repo's clients are on lib.
- **addressKey** (IPv4 whole, IPv6 /64) is now lib's `client-ip`. web's identity.ts still has its own copy,
  for plat-web to switch.
- **The views build** runs from cloudflare.config.ts and vitest.config.ts. scripts/system.ts is untouched.
- **SessionDomain has no actor queue**, because it has no async work. The session id is in the POST body
  and checked against `ctx.id.name`.
- **Repo fixtures** are imported by relative path (`../../repo/test/fixtures/`).
- **The local router** routes only `/.well-known/oauth-protected-resource/mcp` to mcp. The bare path is
  served by mcp but not routed to it locally.

### Open questions

- **Inbox accepts only a bare `principal`.** mcp sends S(mcp, inbox) on the seal. Inbox needs
  `service(FRONTS, "inbox")` the way reads has it. Until then the contract replay asserts mcp's claim,
  not the fixture's caller. (plat-git)
- **A connector seal is valid only at mcp.** Settled (plat-record, 2026-12-15): auth verifies a
  ghu_ token only when mcp asks for it, judged by the iss of mcp's own service claim. The seal carries
  mcp's usual aud. Still open: repo refusing a bare connector principal, one not inside mcp's claim.
  (plat-actors)
- **The connector token's resource:** settled. auth and mcp both read MCP_ORIGIN, which an instance
  sets from mcp's host, and check:workers holds them equal.
- **Supervisor tools** need `auth` in the seal's aud and an auth client. (plat-retire)
- **The switch to rest's composition**, per tool, as each area lands. (plat-fetch)

## Status: issues and pulls (plat-record, 2026-12-14)

- **Issue tools, merged into project/platform** (mcp-issues): issues, issue, open_issue, update_issue,
  comment, edit_comment and delete_comment, onto Repo's /issues with S(mcp, collab).
  - Database issues are the only issues in the target (collab-port, plat-actors). Issue files and
    `promote` come back with the record and conversations aspects.
  - Each tool resolves `owner/name` and the logins it names in one directory batch
    (`repoAndLogins`, new in @githost/directory/read). A read names its people with one more batch
    (`namedByIds`).
  - Bounds: issues 3, issue 4 (with the Inbox's subject mark on a first read), the writes 2. A
    tool's bound counts its directory reads as well as its client calls.
  - Mentions are the logins rest's bodies link (`candidates`). A bare `@name` is the repository
    owner's agent when there is one, else the person.
- **Pull tools, proposed** (mcp-pulls): pull_request 4, open_pull_request 4, update_pull_request 3,
  review_pull_request 2.
  - POST /pulls reads this repository's own tips in its transaction (collab-port/4), so
    open_pull_request names branches. A given oid that moved is 409. A fork's head is read from the
    fork's object through repo's new refs-client.
  - Waiting: pull_files and review line comments need the engine's diffs (plat-pack's code aspect).
    merge_pull_request and cancel_merge need the merge aspect (collab-port/3) and the merge path.
- **A check:workers miss, fixed forward:** mcp-issues' fakes imported `@githost/directory/d1`, which
  only its writers may import. The fakes now take `D1Like` from read. plat-md's crons review also
  relaxed the check to ignore type-only imports.
- **Next:** the supervisor and session tools, on auth's clients, which have landed, then code reads
  and commit_files as plat-pack's code aspect lands.
- **take_delivery and send, proposed** (mcp-inbox-2, stacked on mcp-pulls). take_delivery is Inbox's
  POST /deliveries/take and answers at once; `wait` is accepted and ignored. send takes 3
  recipients, down from the gateway's 5: one directory batch plus one Inbox /messages call each
  fits the bound of 4. A refusal names who refused and why, and doesn't stop the other recipients.
- **Waiting on auth:** the Account declares /whoami, /session*, /budget* and /session/usage in
  routes.ts and its clients, but doesn't dispatch them yet. whoami, session, report_usage and the
  supervisor tools wait for them, and then need `auth` in mcp's verify aud.
- **The route tables undersay what the fronts send:** Repo's issues, pulls, refs and Inbox routes, and
  the Account's, declare a bare `principal`. The fronts send S(front, purpose) on the seal, and both
  Domains unwrap it at runtime, so calls work but check:workers can't catch a mismatch. Each route
  should add service(FRONTS, purpose); I raised it with platform-lead.
- **whoami, merged; report_usage, proposed** (mcp-whoami, mcp-usage). whoami reads Account
  `GET /whoami` with S(mcp, profile). It names the chain and the session's people in one batch, and
  reads a goal issue's title from its Repo (bound 4). report_usage calls `POST /session/usage` with
  S(mcp, session) and checks input as the gateway did (bound 1). mcp's seals now name mcp, auth and
  repo. `send` is back to the gateway's five recipients (bound 6), and MAX_TOOL_BOUND is 6.
- **Held back:** merge_pull_request and cancel_merge wait for the merge path. Repo has auto-merge
  only, and nothing merges yet. `session` waits for Account GET /session (runner-server). budget,
  fund and the agents tools wait on plat-retire adding service(FRONTS, …) to those Account routes.

## Status: connectors and merging (plat-record, 2026-12-15)

- **Connectors work end to end at the seal** (merged: connector-via-1).
  - A ghu_ token used to be limited to aud exactly ["mcp"]. lib's openClaims checks a nested seal's
    aud at `self`, so repo refused every connector call from mcp.
  - Now who may verify the token is the limit. The service scope passes the front's iss from its
    opened claim, and the connector verifies only via mcp, with an aud that names mcp.
  - The resource `<MCP_ORIGIN>/mcp` has one definition in auth (connector-ops mcpResource). In an
    instance, config/worker-config.ts sets MCP_ORIGIN from mcp's host for every Worker that
    declares it, and refuses an instance var for it.
- **Proposed: connector-via-2.** The service scope calls the Account at POST /verify/front, which
  takes only auth's own service claim. A Worker bound to AccountDomain can no longer set `via` at the
  raw /verify. plat-retire suggested it.
- **Proposed: mcp-merge-2,** the merge tools.
  - merge_pull_request: `now` is MergePath with the reviewed sha. A gate refusal reads the merge box
    once more for each blocker and its hint (bound 3). `auto` arms auto-merge, which enters the base's
    queue itself when there is one. `queue` enqueues with sha as expectedHead, and refuses method and
    commit fields.
  - cancel_merge: disarms auto-merge, or `from: queue` dequeues.
  - The auto-merge and queue routes now accept S(FRONTS, collab), approved by plat-actors and
    collab-port.
  - A first cut said githost had no queue. collab-port/8 had just added one, and platform-lead
    caught it.
- **Waiting:** team mentions. collab-kit passes `@<owner>/<slug>` candidates as `teams` once plat-md's
  rest-teams-1 and team-mentions-1 merge. repo's client body types need a `teams` field for that.
- **Next:** the supervisor tools on auth's clients. The session, transcript, budget and agents routes
  accept S(FRONTS, purpose). POST /retire takes a bare principal only, so retire_agent waits.
- **Supervisor tools, proposed** (mcp-supervise-1, stacked on mcp-merge-2): agents, agent,
  start_agent, set_goal, stop_agent, renew_agent, transcript, budget, fund. Each tool reads the
  directory once for the report, then calls the report's own Account with S(mcp, session), budget or
  agents. auth's start and fund fixtures replay through start_agent and fund. Waiting: start_agent's
  `grant` and retire_agent (POST /retire takes a bare principal only).
- **First assembly run, by hand on serve:system** (acceptance agent and repo, JSON-RPC to /mcp through
  the router):
  - Work: whoami, open_issue, issues, notifications.
  - Found and fixed (inbox-fts-1): keepInvolved's `DELETE … RETURNING` on FTS5 broke every Inbox
    delivery. Merged with tests/system/mcp.test.ts, which fails without it. vitest's workerd
    reproduces it too: every Inbox test sent `involved: null`. plat-git's inbox-involved-test-1
    covers it.
  - Open: `repos` gets 404 because repo doesn't dispatch /reads/* yet. `agents` gets 403 for an
    agent caller because auth's listAgents ignores `creator` (sent to plat-retire).
  - Next: make the run a test under tests/system.
