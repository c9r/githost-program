# Survey: surfaces and the instance

Area: apps/web/src, apps/api/src (admin, acceptance, runner, rest), apps/mcp/src outside tools, apps/gateway,
apps/git, config/, selfhost/backup/admin, docs/api/{v3,gh,graphql,mcp,repositories,archived-refs,rate-limits}.md.
Surveyed against githost main as cloned on 2026-12-17. Verdicts: `github`, `github-renamed`, `duplicate`,
`per-case`, `addition` (BRIEF.md). "Unsure" marks what I didn't confirm in code.

The ranked findings are at the end ("Most important findings").

## Two API conventions side by side (docs/api/index.md, v3.md)

- **`/api/*`, "githost's own endpoints"** (docs/api/index.md "Conventions"): camelCase, times in ms since epoch,
  errors `{"error"}`, `:repo` as an encoded `owner%2Fname` or a bare acceptance name; **beside `/api/v3`**, GitHub's
  shapes (snake_case, ISO times, `{"message","documentation_url"}`, `Link` paging). GitHub equivalent: `/api/v3`
  itself. Verdict: **duplicate**. Every concept reachable from both (e.g. `GET /api/me` vs `GET /api/v3/user`;
  `/api/repos/:repo/teams/:slug` vs GitHub's `PUT /orgs/{org}/teams/{slug}/repos/{owner}/{repo}`; `/api/repos/:repo/imports`,
  `/export`, `/restore`, `/keys`, `/record`) is a second convention to learn. rate-limits.md already calls them "the
  legacy `/api/*` routes". The general mechanism is "extra endpoints and extra fields under `/api/v3`", which v3.md
  states as the rule ("Our additions are extra fields ... and extra endpoints, never changed shapes"); `/api/*` should
  fold into it.
- **"Ours" fields on GitHub shapes** (v3.md): `agent_owner` on users/Bots, `role_name`, `sources`, `ref_patterns`, `paths`,
  `limits`, `protected_refs`, `limited_by`, `inviter` on memberships, `X-Githost-Members: trimmed`, `githost_version` on
  `/meta`, `reason`/`provenance` on `push` webhooks, `workflow_run.approved`, notification additions (below).
  Verdict: **addition**, general (extra fields never change GitHub's shape); each earns its place only where it carries
  agents' accountability (`agent_owner`, `provenance`, `limits`). `role_name` is GitHub's own field (GitHub returns it on
  collaborator permission), so that one is `github`.
- **Five-role model mapped onto older three names** (repositories.md, `PUT /api/repos/:repo/teams/:slug`): `permission`
  in five roles, `role` in `reader`/`writer`/... Verdict: **duplicate** (two role vocabularies; GitHub's is
  `pull/triage/push/maintain/admin` plus `role_name`). The three-name `role` is a leftover of `/api/*`.
- **Path and ref limits on a grant** (`PUT …/collaborators/:username {refs?, paths?}`): limit a collaborator's writes
  to ref patterns and paths. GitHub: rulesets (`push` rulesets restrict file paths; branch rulesets with bypass actors)
  rather than per-collaborator limits. Verdict: **addition** on a GitHub route; general. Worth asking whether rulesets
  with a per-actor condition would carry it under GitHub's name. Unsure whether this is better as rulesets.

## Notifications vocabulary on the wire (v3.md "Notifications", mcp.md)

- `reason` filter on `GET /notifications` (ours) and a `watch` reason; thread additions `subject.html_url`, `watch`,
  `actor`, `summary` ("what changed since you last read it"), `tier`, `said` (what was written since you last read
  it, quoted by author), `message: {"text"}`, `retired_mention`. GitHub: notification threads with `reason`
  (`assign`, `mention`, `subscribed`, ...) and `subject`. Verdict: **addition** (fields) plus `watch` as a new
  **reason** (GitHub has `subscribed` and repo watching; githost's "watch" is a once-ringing path/commit/run watch, so
  the name collides with GitHub's repository *watching*, which means subscribing to a repo). Call that out:
  **github-renamed collision**: "watch" in githost = a one-shot wait or a path watch, while GitHub's "watch" =
  repository subscription (`/repos/{o}/{r}/subscription`). MCP's `watch` tool on an issue alone maps to GitHub's
  issue subscription, with `why` it becomes the one-shot kind: one name, two mechanisms.
- **`take_delivery` / `ack_delivery`** (`GET /api/v3/notifications?wait=`, `POST /api/v3/notifications/deliveries/{id}/ack`):
  long-poll delivery into a session for githost's plugin. GitHub: none (webhooks; notifications polling with
  `X-Poll-Interval`). Verdict: **addition**, general: it is the "way to be told" PRINCIPLES says agents need; it earns
  its place because a session has no webhook endpoint.
- **`tier`** (how a notification "asks to be heard"): Verdict: **addition**; unsure where its enum lives (not in
  my area); check it is not keyed by kind.

## MCP server outside tools (apps/mcp/src)

- **Transport** (`transport/transport.ts`, `transport-ops.ts`, `routes.ts`): stateless Streamable HTTP, `POST /mcp`
  only, versions 2026-07-28 plus 2025 handshake. Governing convention: MCP spec. Verdict: **github** (in the sense of
  "the governing convention").
- **Protected resource metadata** (`metadata/metadata.ts`, `/.well-known/oauth-protected-resource[/mcp]`, RFC 9728),
  scopes `mcp`, `offline_access`. Verdict: governing convention (RFC). The `mcp.<host>` second origin kept for
  "enrolled agents and connectors" that still use it: **per-case** (a legacy address; githost has no users, so
  CHARTER says delete it).
- **Principal kind `connector`** (`packages/lib/src/claims.ts` `ClaimsPrincipalKind = "user"|"agent"|"connector"`;
  `caller/caller.ts isConnector`): a person's OAuth client acting as them. GitHub: an OAuth App / GitHub App
  user-to-server token is just a token of the user with scopes, not a third kind of principal. Verdict:
  **github-renamed** (should be a token kind of a user, not a principal kind). It drives a different tool list and
  different instructions (below).
- **Two tool catalogs and two instruction texts by caller kind** (`tools/tools.ts` `toolsFor(connector, views)`:
  `AGENT_TOOLS + SUPERVISOR_TOOLS` vs `CONNECTOR_TOOLS (+ VIEW_TOOLS)`; `transport.ts` `INSTRUCTIONS` vs
  `CONNECTOR_INSTRUCTIONS`): `record`, `send`, `start_agent` each exist twice under one name ("an agent's and a
  connection's"); the connector gets `program_status`, `restart_agent`-as-`start_agent`, `personSend`. Verdict:
  **per-case** (keyed by principal kind). The general thing: one tool set filtered by the credential's permissions,
  as GitHub scopes a token. Unsure how much of the split is permission vs presentation.
- **`DRAWS_VIEWS = new Set(["claude-ai"])`** (`transport/transport.ts:21`): a client counts as drawing MCP Apps views
  if it advertises `io.modelcontextprotocol/ui` *or* its clientInfo name is `claude-ai`. Verdict: **per-case**
  (vendor-keyed by client name); the general mechanism is the capability the MCP Apps extension defines, which the
  code already reads.
- **Instructions name "githost's Claude Code plugin"** and "older Claude Code cuts it at 2,048 characters"
  (transport.ts `INSTRUCTIONS`). Verdict: **per-case** in wording (a vendor's plugin named in the server's
  instructions); harmless but it is the one delivery channel named.
- **MCP sessions** (`session/session-domain.ts`, `session-sql.ts`, `SessionDomain` Durable Object; routes `POST /`,
  `/seen`, `PUT|GET /bindings/:bindingId`): one row per session (principal, kind, client name, draws_views,
  last_seen), 30-day idle expiry (`SESSION_IDLE_MS`), and **view bindings** with one use, `BindingUse =
  "view-mark-seen"`. docs/api/mcp.md says "No `Mcp-Session-Id` is ever minted or read"; the code does mint one
  (`transport-ops.ts:208`, `SESSION_HEADER = "mcp-session-id"`) for a connector on the 2025 handshake, only to remember
  whether its client draws views (the 2026 revision says it per request). GitHub: none; MCP spec's optional session.
  Verdict: **per-case** (a Durable Object class kept for one bit for older connector clients); the doc is stale. "Session" also names an agent's runner session (`/users/<agent>/sessions`), a browser session
  cookie, and this: **three things called session**.
- **MCP Apps views** (`ui/ui.ts`: `ui://githost/open` "What's open", `ui://githost/project` "A project";
  tools `show_open`, `show_project`, `view_mark_seen`). Governing convention: MCP Apps extension. Verdict: **addition**
  (web projections inside a chat client). `view_mark_seen` writes the web's "seen" marks (see web: marks).
- **grant-pending / grant-stale refusals** (`transport-ops.ts`, `caller-ops.ts`; also apps/git `serve.ts`
  `Charged`/`Verified`): internal 503/401 types for a seal cached across a grant change. Verdict: internal
  **addition**, general (one mechanism on every front). `refused: "ended"` (an ended agent's credential) likewise.

## apps/gateway

- Only three tracked HTML files remain (`apps/gateway/src/mcp/views/{decision,for-you,project}.html`); no
  package.json, no code. `scripts/build.ts` comment still names them as the views' sources; `apps/mcp/src/views/build.ts`
  says they were ported "as it was". Verdict: **dead remnant**. The names are vocabulary from before: a "decision"
  view (delegated decisions, `decisions-ops.ts`) and a "for-you" view (the "ready for you" idea) that the mcp Worker
  replaced with `open`/`project`. Delete.

## apps/git (beyond smart HTTP)

- **Routes** (`apps/git/src/routes.ts`): only GitHub's smart HTTP paths (`info/refs`, `git-upload-pack`,
  `git-receive-pack`) at `/:owner/:repo(.git)`. Verdict: **github**.
- **Acceptance org's one-segment path** `/<name>.git` (comments in `routes.ts:21`, `serve.ts:51`, and docs/api/v3.md
  "the acceptance ones are `acceptance/<name>`, cloned at `/<name>.git`"): the regex `GIT_PATH` requires two
  segments, so the git Worker does not serve it. Either another front rewrites it (I found none) or the docs and
  comments are stale. Verdict: **per-case** (a special path for one org); unsure whether anything still serves it.
- **Anonymous per-IP limiters** (`GitStartLimiter`, `GitLimiter`, `AnonLimiter`, `CredentialLimiter`): Verdict:
  **addition** (operational), general.
- **Refusal kinds** `refused: "credential"|"ended"|"rate"|"grant-stale"` and pushes to `refs/archive/` refused with a
  hint (archived-refs.md). Verdict: internal; `ended` is the stopped/retired agent case (see "stop vs suspend").

## Kept tips / archived refs (docs/api/archived-refs.md, repositories.md)

- **Kept tips** under `refs/archive/<ref>/<UTC>-<n>`, 90 days, for every non-fast-forward or deletion; list
  `GET /api/v3/repos/:o/:r/archived-refs`, restore, `DELETE …?archive=` to purge; hidden from advertisement; pushes to
  `refs/archive/` refused. GitHub: no equivalent ref namespace; the nearest are the Activity view
  (`GET /repos/{o}/{r}/activity`, which githost also has) and "restore branch" on a merged PR; purging is a GitHub
  Support request. Verdict: **addition**, general (any ref, anyone, no per-case keys); earns its place because a force
  push by an agent must never lose work. Two names for one thing ("kept tips" in prose, `archived-refs` on the wire):
  pick one.
- **`ended/…` branches** (v3.md "Saved work"): where a stopped agent's unfinished work is pushed. GitHub: none.
  Verdict: **addition**, but it is a ref namespace with meaning keyed to agent lifecycle; consider whether kept tips or
  an ordinary branch plus a status say the same.
- **Ref-log `reason`** on `GET …/activity` (`push|merge|queue|review|release|fork|suggestion|restore|bypass`) beside
  GitHub's `activity_type`. Verdict: **addition** (extra field on a GitHub shape), but it overlaps `activity_type`
  (both say merge/queue/push); a second enum for nearly the same thing: **duplicate** in part.

## Repositories (docs/api/repositories.md)

- **Deleted repositories** (`GET /api/v3/user/deleted-repos`, `/orgs/:org/deleted-repos`, `POST
  /api/v3/deleted-repos/:id/restore`, `DELETE …/:id`), 90 days. GitHub: restore deleted repository exists in settings
  (90 days) with no public REST API. Verdict: **addition** of routes for a GitHub concept; fine.
- **Export / restore** (`/api/repos/:repo/export`, `/restore`; `pnpm backup export|restore|backup|restore-all`). GitHub:
  Migrations API (`/user/migrations`, `/orgs/{org}/migrations`) and GHES backup-utils. Verdict: **github-renamed**
  (own shape, `/api/*` convention).
- **Imports** (`/api/repos/:repo/imports`, bundle or pack in parts). GitHub: Source Imports API (retired) and
  GitHub Enterprise Importer; neither does this. Verdict: **addition**, general; earns its place because a Worker
  can't take a >100 MB push.
- **Repository keys** (`/api/repos/:owner/:repo/keys/:name`, stand-ins swapped at the egress, per-agent and
  per-workflow use, sealed to the Actions secrets public key). GitHub: Actions/Codespaces/Dependabot secrets
  (`/repos/{o}/{r}/actions/secrets`, `/codespaces/secrets`). Verdict: **duplicate** (the "saved-keys store" the
  brief names), on `/api/*`, borrowing GitHub's sealing key. The stand-in-at-egress part is a real addition, but it is
  a property of how a secret is delivered, not a second store. (API-side detail in the api section below.)
- **Team grant** `PUT /api/repos/:repo/teams/:slug {"role"}`: GitHub has `PUT /orgs/{org}/teams/{slug}/repos/{o}/{r}`.
  Verdict: **duplicate** (on `/api/*`, own shape).
- **`require_merger_approval`** in branch protection (ours). GitHub: none exactly (rulesets'
  `require_last_push_approval` is close). Verdict: **addition**; unsure whether it is the same thing.

## gh, GraphQL, rate limits (docs/api/gh.md, graphql.md, rate-limits.md)

- **gh device flow** gives a fine-grained token named `gh, approved <date>, asked from <place>`. GitHub: the device
  flow issues an OAuth token. Verdict: **github** on the wire; the token kind differs but gh can't tell.
- **GraphQL**: the subset gh sends; additions `Bot.agentOwner`, `PullRequestReview.delegatedBy`; header
  `x-githost-graphql-plan`; limit "≤ 3 repositories per request" and "≤ 10 worst-case subrequests". Verdict:
  **github** plus additions. `delegatedBy` carries the **delegated decisions** concept (decisions-ops) into GitHub's
  review: check whether that concept is itself a duplicate of review requests (`requested_reviewers`).
- **Rate limits**: GitHub's buckets and headers (`github`), plus **owner's shared bucket** for all their agents
  (100,000/h), per-agent caps an owner sets (`PATCH /api/v3/user/agents/:login {rate_limit}`), site-admin caps
  (`PATCH /api/v3/admin/users/:login/rate_limit`, under GHES's `/admin` prefix), anonymous 60/min (not GitHub's 60/h,
  a Workers limiter constraint), and a 2,000 pages/hour web limit. Verdict: **addition**, general (it's the budget
  primitive for requests); earns its place because agents multiply an account's allowance. The site-admin route is a
  sensible GHES-shaped **addition** (GHES has no such route; it configures rate limits in the Management Console).

## config/ and settings held in env vars

Settings an operator sets per instance live as Worker vars (apps/*/resources.ts) or `githost.config.jsonc`
(scripts/selfhost). GitHub Enterprise Server keeps them in the Management Console / `ghe-config` and
site-admin (`/enterprise/settings`, `/admin` API). None of these are visible through an API.

| Var (where) | What it sets | Verdict |
| --- | --- | --- |
| `CLAUDE_TOKEN_ACCOUNT` (auth, engine; `claude.ts runsOnToken`) | the one account id whose agents run on the operator's Claude sign-in token | **per-case**: a vendor and one account in an env var. General thing: an org/instance-level Codespaces secret (`CLAUDE_CODE_OAUTH_TOKEN`) visible to that account's agents. |
| `CLAUDE_LOGIN_PERSON`, `CLAUDE_LOGIN_ACCOUNT` (auth, engine; `claude-login-ops.ts`) | the one person whose claude.ai login is held for Remote Control, and the account whose agents may lease it | **per-case** (vendor, one person, one channel: Remote Control). A third Claude credential store (beside the Claude key store and repo keys). |
| `AGENT_CONTAINERS` (auth; "on") | whether this instance runs agent containers at all; with it off `claude-key-ops` answers 501 | **addition** (an instance feature switch), but named by mechanism rather than GitHub's "Codespaces enabled" policy. |
| `CLAUDE_API` (auth, engine) | Anthropic API origin used to check a key / reach Claude | **per-case** (vendor URL as a setting); acceptable as Anthropic's convention (`ANTHROPIC_BASE_URL` is Anthropic's own name for it: **github-renamed** against that convention). |
| `AGENT_MAX_MINUTES` (engine; default a day) | an agent container's longest life | **addition**; GitHub's equivalent is the Codespaces "maximum idle timeout"/retention policy (org policy, not env). Should be an org/instance policy. |
| `ENGINE_IDLE_MS` (engine; 2 min), `ENGINE_CLASS_OBJECTS`, `ENGINE_CLASS_BYTES`, `ENGINE_READERS` (repo) | engine container sleep and sizing thresholds | **addition**, operational; fine as config. |
| `GITHOSTD_IDLE_SECS` (120), `GITHOSTD_TICK_SECS`, `GITHOSTD_REPORT_SECS`, `GITHOSTD_SAVE_SECS`, `GITHOST_CLAUDE` (`key`\|`token`), `GITHOST_LOGIN_DOOR`, `GITHOST_PASS_ENV` (crates/githostd/src/config.rs `in_container`) | the runner in a container: when it sleeps, reports, saves; which Claude credential kind; where the Remote Control login door is; saved-key stand-ins | idle/tick/save: operational **addition**. `GITHOST_CLAUDE` and `GITHOST_LOGIN_DOOR` are **per-case** (vendor credential kind and the Remote Control channel). Model `claude-opus-5-5` and effort `medium` are hard-coded in config.rs: a **setting in code**. |
| `PLANS` (auth; JSON) | plans, limits, prices, Stripe price ids; off unless set | **addition** (GHES has licensing, github.com has billing plans); fine as operator config, but it is a setting with no API to read it except the plan routes. |
| `STRIPE_*`, `AUTH_GITHUB_URL`, `AUTH_GITHUB_API_URL`, `AUTH_OIDC_ISSUER`, `AUTH_OIDC_NAME`, `*_CLIENT_ID/SECRET` | billing and sign-in providers | governing conventions (OIDC, Stripe); fine. GHES: Management Console authentication settings. |
| `ADMIN_CLAIM` (auth; signin-flow.ts) | one-time secret that makes whoever presents it a site administrator | **addition**; GHES makes the first admin at setup. Fine. |
| `ACCEPTANCE_TOKEN` (api) | a token that is a synthetic `admin` with `site_admin: true` and no account; `/acceptance/*` 404s without it | **per-case** (a second administrator identity outside the account model, for one harness). See acceptance below. |
| `PUBLIC_ORIGIN`, `MCP_ORIGIN`, `OWN_HOSTS`, `PUSH_ORIGINS`, `VAPID_SUBJECT`, `RUNNER_URL`, `RUNNER_GATEWAY`, `ENGINE_URL` | addresses | operational; fine. `MCP_ORIGIN` plus the `mcp.<host>` fallback is the legacy address noted above. |
| `ROLLBACK_FLOOR` (config/rollback-floor.ts) | the oldest commit a deploy may go back to, with the destructive migrations that set it | **addition**, operational and general; it is a deploy tool's input, fine as a file. |
| Key rings (config/keys.ts): `SERVICE_KEYS`, `PRINCIPAL_KEYS`, `AUTH_SEAL_KEYS`, `DATA_KEYS`, `IMAGE_PROXY_KEYS`, `RUNNER_SECRET`, `CLAUDE_KEYS`/`CLAUDE_PUBLIC_KEYS`, `KEYS_PRIVATE_KEYS`/`KEYS_PUBLIC_KEYS`, `CI_SECRETS_KEYS` (stored envelopes `c1…`), `VAPID_KEYS` | one ring per store that seals something | **duplicate**: separate sealing rings for Claude keys, saved keys, and CI secrets are the code-level trace of parallel secret stores. One secrets store (GitHub's Actions/Codespaces/Dependabot secrets, sealed to one public key per scope) would need one ring. |
| `DEPLOYMENTS_REPO` | (named in the brief) | **not found** anywhere in the tree on this commit. |
| Feature flags | none found as such; `AGENT_CONTAINERS` and `PLANS` act as the instance's two feature switches | — |

config/check.ts, config-reach.ts, directory-writers.ts, workers.ts, worker-config.ts are build gates and
per-Worker wiring, not settings: **addition**, internal, fine.

## Selfhost, deploy record, backup

- **Deploy record** (`scripts/selfhost/deploy-record.ts` → `POST /api/admin/instance/deploy {version, outcome:
  held|rolled_back, why}`, read in `GET /api/admin/instance`, kept by the engine's `BackupDomain`). GitHub: Deployments
  API (`POST /repos/{o}/{r}/deployments`, deployment statuses `success|failure|inactive|...`, environments). Verdict:
  **duplicate** (the brief's "home-made deploy record"). The general thing is a deployment with statuses on the
  repository the instance deploys from (githost/githost, environment `githost.ai`).
- **Scheduled backup** (`apps/engine/src/backup-domain.ts`, `scripts/backup-scheduled.ts`, `backup-upload.ts`; R2
  `githost-backups`; `GET /api/admin/backup`). GitHub: GHES backup-utils (out of band, operator-run). Verdict:
  **addition**, general; it earns its place (the instance must survive itself). It holds the instance's deploy
  line too, which is unrelated state in the same object: an odd home.
- **`pnpm backup` commands** (`scripts/backup.ts`: export, restore, backup, restore-all, accounts, verify, pitr).
  `pitr` wraps Durable Object point-in-time recovery. GitHub: migrations API + backup-utils. Verdict:
  **github-renamed** / addition (operator tooling); fine.
- **What a restore doesn't bring back** (backup.md): budgets and spending, sessions, goals, transcripts, runners,
  inboxes. Not a mechanism, but a list of stores outside the backup: the agent-side state lives in stores the repo
  export doesn't cover.


## apps/api/src: admin, acceptance, runner, rest

622 routes in `apps/api/src/routes.ts`; ~240 under `/api/v3/repos/:owner/:repo` are GitHub's and not listed.

### Admin (`apps/api/src/admin/`, `ADMIN_ROUTES`)

- **Instance lists** (`admin-lists.ts`): `GET /api/admin/repos?limit&after`, `GET /api/admin/export/accounts`. GitHub:
  `GET /repositories?since=`, `GET /users?since=`. **github-renamed**.
- **Backup run** (`admin-backup.ts`): `GET|POST /api/admin/backup[?force=1]` over the engine's BackupDomain. GitHub: GHES
  backup-utils (out of API). **addition**, operational, general.
- **Instance line + deploy record** (`admin-backup.ts`): `GET /api/admin/instance`, `POST /api/admin/instance/deploy
  {version, outcome: held|rolled_back, why}`. GitHub: Deployments + deployment statuses; GHES `/manage/v1/version`.
  **duplicate** of Deployments (the brief's home-made deploy record).
- **PITR** (`admin-pitr.ts`): `POST /api/admin/pitr {object: repo|account, name, at|bookmark}`. **addition**, ops.
- **Restore-only twins of normal writes** (`admin-accounts.ts`, `admin-grants.ts`, `admin-signin.ts`,
  `admin-account-backup.ts`, `admin-restored-repo.ts`, `rest/legacy-accounts-ops.ts`): `POST /api/admin/accounts/:login/identities`,
  `PUT /api/admin/repos/:repo/grants/:login`, `PUT /api/admin/orgs/:org/members/:login`, `POST /api/admin/signin/invites`,
  `GET /api/admin/accounts/:name`, `POST /api/admin/repos`, `DELETE /api/principals/:name/token`, `POST /api/principals`,
  `POST /api/orgs`: each a normal write with "restore, no invitation", kept for `scripts/backup.ts`. GitHub: Migrations
  API / ghe-migrator, `POST /admin/users`, `POST /admin/organizations`, collaborator PUT, org membership PUT.
  **duplicate** (each mirrors a GitHub-path route githost already serves; legacy-accounts-ops.ts says so).
- **Plan assignment** `GET|PUT /api/v3/admin/accounts/:login/plan`. **addition** (GitHub's `plan` is read-only on
  `/user`, `/orgs`).
- **Caps** (`admin-caps.ts`): `GET|PUT /api/v3/admin/accounts/:login/caps {organizations, agents, tokens, runners,
  repositories, requests}`. **addition**, general (limits on what one account makes).
- **Places** (`admin-places.ts`): `GET|PUT /api/v3/admin/accounts/:login/places {jobs, sessions}`: concurrency slots.
  GitHub: Actions concurrent-job limits per plan (not in the API). **addition**; holds CI jobs and agent sessions side by
  side, which is the right generalization.
- **Refused events** (`admin-refused.ts`): `GET …/accounts/:login/refused`, `POST …/refused/replay`: failed tenant ingest
  events. **addition** (ops internals on REST).
- **Repo maintenance** (`admin-repos.ts`): `POST /api/admin/repos/:repo/kept/expire`, `GET|POST …/reclaim`, `GET …/check`.
  GitHub: GHES `ghe-repo-gc`/fsck. **addition**, ops.
- **Sign-in settings** (`admin-ops.ts`, `admin-signin.ts`): `POST|DELETE /api/admin/signin/links[/:login]`,
  `GET|PUT /api/admin/signin {join, domains, verifiedEmail}`, `PUT /api/admin/instance {name}`. GitHub: GHES Management
  Console (`/manage/v1/config/settings`). **github-renamed** / addition. Note: instance settings here live in a store,
  while the settings in the config table above live in env vars: **two homes for instance settings**.
- **Notification stats** (`admin-notify-stats.ts`): `GET /api/v3/admin/users/:login/notification-stats?hours=`, channels
  `{inbox, push, plugin}`. **addition**, diagnostic; channel enum general.
- **Instance-export token** (`export-token.ts`): fine-grained token whose only permission is `instance_export: read`.
  **per-case** (a permission for one job). The backup container claim (`instance-export.ts`, `S(engine,
  instance-export)` with an `EXPORT_READS` allow-list, acting as the first site admin) is **per-case** of the general
  "container holds no credential; the engine's egress signs a claim" pattern, which also recurs as `key`, `job-key`,
  `mirror-key`, `claude` claims.
- **GHES routes, GitHub shape** (`principals-ops.ts`): `POST /api/v3/admin/users`, `POST /api/v3/admin/organizations`,
  `PUT|DELETE /api/v3/users/:username/site_admin`. **github**.
- `POST /api/v3/admin/users/:username/authorizations`: GHES's mints an impersonation token for another user; githost's
  only for yourself, on a web session, scopes ignored. **github-renamed** (GitHub's path, different meaning).
- **`/api/me`** beside `GET /api/v3/user` (adds `kind`, `chain`, `session`): **duplicate**. **`/api/instance` and
  `/api/signin`** (`instance-ops.ts`) answer the same at two paths, partly overlapping `/api/v3/meta`: **duplicate**.
- **Export/restore/imports path doubling**: `/api/repos/:owner/:repo/{export,restore,imports}/*` and again under the
  one-segment `/api/repos/:repo/…` (acceptance bare names). **duplicate** (and **per-case** for the acceptance org).

### Acceptance (`apps/api/src/acceptance/`)

- `POST /acceptance/agents`, `POST /acceptance/repos {name, writers, readers, admins?}`, `GET /acceptance/repos/:name/log`;
  bearer `ACCEPTANCE_TOKEN` (constant-time compare; 404 when unset), a built-in `acceptance-agents` org, claim purpose
  `S(api, acceptance)`, error shape `{error}`. The same token is a synthetic `admin` with `site_admin: true` and no
  account (`GET /api/v3/user`, v3.md). Repos are `acceptance/<name>` with bare-name paths in `/api/repos/:repo` and (per
  docs, not served by git: see apps/git) `/<name>.git`. GitHub: none; agent and repo creation are `POST /user/agents`,
  `POST /orgs/:org/repos`; the log is the ref log/events. **per-case**: one harness with its own identity, org, paths
  and error format. General thing: an org with an admin token. Unsure whether an external harness pins this shape.

### Runner (`apps/api/src/runner/`, `RUNNER_ROUTES`)

- **Runner protocol** (`runner-protocol.ts`, `ghn_` credential): `GET /api/runner`, `POST /api/runner/jobs/take`,
  `…/jobs/:id/ack`, `POST /api/runner/sessions/:id/state {running|asleep, why, until}`, `POST /api/runner/report`,
  `…/sessions/:id/token`, `PUT …/sessions/:id/transcript`; job kinds `start|resume|wake|…`. GitHub: Actions
  self-hosted runners (private broker protocol). **addition**, but the word **collides**: these "runners" run agents
  only (`kind` must be `local`, `runners-ops.ts:174`), while CI runs on the engine.
- **Runner registration** (`runners-ops.ts`): `/api/v3/user/runners[/:id[/allowed[/:login]]]`, `/api/v3/orgs/:org/runners…`.
  GitHub: `/orgs/{org}/actions/runners`, `/repos/{o}/{r}/actions/runners`, registration tokens, runner groups.
  **github-renamed** (own paths, a `/user` level, `allowed` instead of runner groups, `capacity`).
- **Claude-only routes**: `POST /api/runner/claude` (may this agent call Claude now; the owner's key sealed to the engine
  and a `max_tokens` cap), `POST /api/runner/claude/used` (spend), `POST|PUT /api/runner/claude-login`, `POST|DELETE
  …/claude-login/lease` (lend one claude.ai login to one container under Remote Control; env `CLAUDE_LOGIN`,
  `CLAUDE_LOGIN_PERSON`, `CLAUDE_LOGIN_ACCOUNT`). GitHub: none; Anthropic's convention is `ANTHROPIC_API_KEY` /
  `CLAUDE_CODE_OAUTH_TOKEN` in the environment. **per-case (vendor)**. General things: model-provider egress with budget
  metering; a secret leased to one holder.
- `POST /api/runner/ran`, `POST /api/runner/ended` (container minutes, container end): internal **addition**.
- **CI job home calls** (`runner-ops.ts`): `/api/runner/ci/jobs/:repoId/:jobId[/log|/log/parts/:seq|/summary|/artifacts…|/caches…]`.
  GitHub: the Actions runtime/results service (artifact v4, cache service). **github-renamed** (own wire). Unsure how
  stock `actions/cache` and `upload-artifact` reach it.
- **Saved-key stand-ins** (`key-ops.ts`): `GET /api/runner/keys[?repo]`, `POST /api/runner/keys/use`, claim purposes
  `key` (agent session), `job-key` (CI job), `mirror-key` (mirror). GitHub: secrets injected as env. **duplicate** of
  secret delivery; the runtime half of repo keys.

### REST: credentials (four parallel stores)

- **Codespaces secrets** (`codespaces-secrets-ops.ts`, `/api/v3/{user,orgs/:org,repos/:o/:r}/codespaces/secrets…`):
  **github**, plus githost's `where` (allowed hosts, so the value never enters the environment).
- **Actions secrets/variables** (`ci-secrets-ops.ts`): **github**.
- **Claude key** (`claude-key-ops.ts`, `GET|PUT|DELETE /api/v3/user/claude-key`, `/api/v3/orgs/:org/claude-key`; kinds
  `key|token`; answer carries `containers` from `AGENT_CONTAINERS`). **duplicate** of a Codespaces secret named
  `ANTHROPIC_API_KEY`/`CLAUDE_CODE_OAUTH_TOKEN`, and **per-case (vendor)**. PRINCIPLES (2026-12-17) already rules it out.
- **Repo keys** (`repo-keys-ops.ts`, `/api/repos/:o/:r/keys/:name` with `/uses`, `/workflows`, `/mirror`,
  `/agents/:login`; sealed to the Actions secrets public key; `where: {hosts, headers, calls}`). **duplicate** of Actions
  and Codespaces secrets with its own per-consumer grants where GitHub has visibility and `selected_repository_ids`.
- **Key asks** (`/api/repos/:o/:r/keys/asks[/:id]`; notification reason `key_ask`, subject type `KeyAsk`;
  `apps/repo/src/inbox/inbox.ts:110`). **per-case**: the general thing is an issue or a comment with a mention.

### REST: agents and accounts

- **Agents** (`principals-ops.ts`): `POST /api/v3/user/agents`, `POST /api/v3/orgs/:org/agents`,
  `/api/v3/agents/:owner/:name/{revoke,restore,token,grant}`. **addition** (sanctioned; Bots are GitHub's).
- **Same acts at a second path** (`user-agents-ops.ts`): `GET /api/v3/user/agents`, `DELETE /api/v3/user/agents/:login`,
  `PATCH …/:login {rate_limit}`, `POST …/:login/restore`. **duplicate**. Revoke a third time as admin `DELETE
  /api/principals/:name/token`; mint-token twice (`/agents/:o/:n/token`, `POST /users/:login/tokens`).
- **Rate caps at three paths**: `PATCH /api/v3/admin/users/:login/rate_limit`, `PATCH /api/v3/user/agents/:login`,
  `PATCH /api/v3/orgs/:org/agents/:name`. **duplicate** (one mechanism, three routes).
- **Placeholder agents** `POST /api/v3/orgs/:org/agents/placeholders`: a retired agent standing for a pre-githost identity
  from an import. **github-renamed**: GitHub Enterprise Importer's *mannequins*.
- **Retire, reassign, adopt, remove** `POST /api/v3/users/:agent/{retire,reassign,adopt,remove}`. **addition**. With
  revoke, suspend ("stop") and session stop, there are five end-ish verbs.
- **Sessions** (`sessions-ops.ts`): `/api/v3/users/:agent/sessions[/:id[/renew|stop|wake|transcript|transcript.jsonl|usage]]`;
  start takes `{runner, goal, message, role, program, repos, fresh, size, image, remote_control}`; states
  `starting|running|asleep|…`; failure causes `turn|wake-refused|start`. GitHub: Codespaces (`/user/codespaces/{name}/start|stop`,
  `machine`), Copilot agent tasks. **addition**; `size`/`image` are Codespaces' `machine`/devcontainer (**github-renamed**);
  `remote_control` is **per-case (vendor)**.
- **"stop" means two things**: `POST|DELETE /api/v3/users/:agent/stop` suspends the agent everywhere (GHES:
  `PUT|DELETE /users/{username}/suspended`); `POST …/sessions/:id/stop` ends one session. **github-renamed**, with one
  word for two acts (`sessions-ops.ts:7-9`). MCP's `suspend_agent` calls the former, `stop_agent` the latter.
- **Web sessions** `POST /api/v3/user/web-session`, `POST /api/v3/user/sessions/:id/web-session` (one-time browser
  sign-in URL). **addition**.
- **Budget/usage** `GET|POST|PUT /api/v3/users/:agent/budget`, `GET …/usage`, `GET …/usage/goals`. **addition** (a
  primitive).
- **Reach** (`reach-ops.ts`): `GET /api/v3/users/:agent/reach?repo=` → `{state, goal, owner, funder, may_now, manage}`,
  `ReachState = working|elsewhere|asleep|stopped|exhausted`. **addition** for the comment box; a third agent-state
  vocabulary beside session states and suspension. Unsure it needs its own enum rather than session state + budget.
- **Statuses** (`statuses-ops.ts`): `POST /api/v3/user/statuses`, `/users/:agent/statuses`,
  `/users/:login/statuses/{agents,latest}`, `/repos/:o/:r/agent-statuses`. **addition** (sanctioned). Name collides
  with commit statuses; GitHub's nearest is user status (GraphQL `UserStatus`).
- **Timeline** (`timeline-ops.ts`): `/users/:agent/timeline`, `/users/:login/timeline/agents`; kinds
  `message|status|push|act|session`, `told=steering`. **addition**.
- **Messages** (`messages-ops.ts`): `POST /api/v3/users/:login/messages`, `GET …/messages/:id` (receipt); reason
  `message`. GitHub: none. **addition**, arguably **duplicate** of a mention in a comment (PRINCIPLES: asking is an
  issue, a comment and a mention). Earns a place only as the way to wake a session directly. Unsure.
- **Tokens** (`tokens-ops.ts`): `/api/v3/user/tokens[/:id[/agents|/runners]]`, `/api/v3/users/:login/tokens[/:id]`.
  GitHub has no REST for fine-grained PATs. **addition**.
- **Token formats** (`apps/auth/src/credential/credential.ts` `PREFIX_OF_KIND`): `ghp_` every personal token
  (fine-grained included; GitHub uses `github_pat_` for fine-grained: **github-renamed**); `gho_` web session (GitHub's
  OAuth prefix reused for something else); `ghu_`/`ghr_`/`ghc_` connector OAuth access/refresh/code; `ghs_` CI job
  token (**github**); own: `gha_` agent session token, `ghn_` runner, `ghw_` agent browser cookie, `ghb_` one-time
  browser code. Four of nine kinds exist for agents and runners.
- **Deleted repositories** (`deleted-repos-ops.ts`): see Repositories above. **addition**.
- **Strangers** (`strangers.ts`): strips owner, chain and access fields from every unauthenticated `/api/` JSON answer.
  **addition**, general.

### REST: repositories and collaboration

- **Mirror** (`repo-mirror-ops.ts`): `GET|PUT|DELETE /api/repos/:o/:r/mirror`, `POST …/mirror/push`: pushes the default
  branch and `v*` tags to a remote with a repo key. GitHub: none (GitLab push mirrors). **addition**, rests on the
  repo-keys duplicate. Unsure whether it targets GitHub only in practice.
- **Team grant** (`repo-team-grant-ops.ts`) `PUT /api/repos/:repo/teams/:slug {role}`: **duplicate** of
  `PUT /api/v3/orgs/:org/teams/:slug/repos/:o/:r`, also served. Likewise `/api/orgs/:org/members|teams…`.
- **Decisions** (`decisions-ops.ts`): `/api/v3/repos/:o/:r/decisions[/:id]`, `/api/user/decisions`; kinds
  `merge|review|run_approval`, delegation (≤3 hops), take-back, events `decisions.*`; GraphQL `delegatedBy`. GitHub:
  `requested_reviewers`, re-request review, Actions `pending_deployments`/run `approve`. **duplicate**.
- **Push hooks** (`pushhooks-ops.ts`): `GET /api/v3/repos/:o/:r/push-hooks`: `.githost/register.ts` registrations and runs
  ("mods"). GitHub: Actions `on: push`, webhooks. **duplicate** (the brief's "rule format of our own").
- **Webhooks** (`webhooks-ops.ts`): **github**.
- **Provenance** (`provenance-ops.ts`): `POST /repos/:o/:r/provenance/sessions`, `GET …/provenance/:ref`, `pushed_by`/
  `provenance` on commits. GitHub: none. **addition**, general (who pushed for whom).
- **Record, projects, issue files** (`record-ops.ts`): `GET /api/repos/:o/:r/record`, `GET|POST /api/repos/:o/:r/projects`,
  `POST …/conversations` (opens an issue file), `…/board/columns`, `…/issues/schema|counts`, `POST /repos/:o/:r/issues/import
  {path}`. The record is a projection of files: **addition**. Issue files and board columns are **duplicates** of Issues
  and of Projects v2's Status field; PRINCIPLES ("an issue is a conversation, not a file… two kinds cost more than they
  gave") suggests these are leftovers, yet MCP's `open_issue`/`comment` still write files where a repository keeps
  issues as files. Unsure which is intended.
- **Watches, subscription, mutes, marks, push** (`watches-ops.ts`, `user-inbox-ops.ts`): path watches
  `…/watches[/:id]`, `GET /user/watches` (**addition**); GitHub's `GET|PUT|DELETE /repos/:o/:r/subscription`
  reinterpreted as a **mute** (**github-renamed**, different meaning at GitHub's path); mutes `/user/mutes` kinds
  `repo|thread|subject`; read marks `PUT /user/marks/*thing` (**duplicate**-ish of thread `last_read_at`/mark-read; the
  web's "since you last looked"); Web Push devices `/user/push[/devices…]` with quiet hours (**addition**).
- **Notification extras**: `GET /api/v3/user/notices` (threads with no repository), `GET /notifications/count`,
  `POST /notifications/deliveries/:id/ack`, `POST /notifications/read`. Own reasons
  `watch, next, goal_closed, goal, watch_done, key_ask, message`; subject types include `KeyAsk`, `session`. `key_ask` is
  **per-case**; `goal`/`goal_closed`/`next` are agent-lifecycle reasons (unsure all are needed beside `assign`).
- **Event feed** `/api/events`: long-poll, githost types (`decisions.*`, `overlap.found`, `record.file_changed`,
  `provenance.session_attached`, `runs.*`, `merge_queue.*`). GitHub: `/repos/{}/events`, `/users/{}/received_events`,
  `WorkflowRunEvent`. **github-renamed**/addition: `runs.*` renames `workflow_run`; a second event vocabulary beside
  the webhook events githost already sends with GitHub's names.
- **REST for GraphQL- or UI-only GitHub features**: merge queue (`PUT /pulls/:n/queue`, `GET /merge-queue`), auto-merge,
  `GET …/commits/:ref/rollup`, `GET …/actions/commit-states`, `GET …/blame/*path`, `…/pulls/:n/threads…`,
  `POST …/reviews/:id/comments`, `POST …/pulls/:n/suggestions`. **github-renamed** (REST shapes of GitHub concepts).
  `archived-refs` and `overlaps` are **additions**.
- **Rate limits** (`rate-http.ts`): **github** headers and refusals; buckets `core`, `graphql`, plus `writes_per_minute`,
  `writes_per_hour`; anonymous 60/60 s in code.
- **Credential headers** (`credential-http.ts`): `X-OAuth-Scopes`, `GitHub-Authentication-Token-Expiration` **github**;
  `X-Githost-Token-Permissions` small general **addition**.

### Caller and claims

- `caller/caller.ts`, `caller-ops.ts`: `Bearer`, `token`, Basic; verified at auth, cached 60 s. **github**.
- `caller/job-caller.ts`: CI job `GITHUB_TOKEN`. **github**.
- `claims/service-claims.ts`: `S(api, purpose)` with about 20 purposes (`admin, create, reach, instance-export, reads,
  rate, verify, transcript-link, sign-in, places, key, kept-expire, imports, export, collab, code, acceptance`; engine
  issues `key`, `job-key`, `mirror-key`, `instance-export`). Internal **addition**; several purposes serve one route
  each (`instance-export`, `acceptance`, `kept-expire`, `transcript-link`): scoping that grows one purpose per case.

## apps/web/src

Paths relative to apps/web/src.

### How web reaches the system

- **Web calls domain objects directly, not the API.** 112 of 141 page files use `locals.services`
  (`lib/services/request.ts`), which calls auth's Account, the Tenant, Repo, Inbox, the directory and RunnerQueue directly:
  `s.budget.spend("directory|auth|tenant|repo|inbox|runner …")` appears about 216 times in pages and lib. `lib/api.ts`
  (1,909 lines, headed "The UI reads and writes only through this") is now mostly types plus `ApiError`/`overCap`; no
  page calls its `api()` client. GitHub's equivalent: none needed (github.com's UI isn't a REST client either), but
  githost's docs promise "githost's web UI is built on this API" (docs/api/index.md). Verdict: **duplicate**: a second
  path to every read and write, beside REST, GraphQL and MCP. This is why so much below is "web-only": anything a page
  composes from domains has no API counterpart unless someone adds one. Example: `lib/sessions.ts` has unused REST
  helpers (`startSession`, `stopSession`, `setGoal`, `listRunners`), while pages act through auth's `SessionClient`
  (`lib/account/profile.ts` `AgentAct`).
- **Read-your-writes bookmark** (`lib/bookmark.ts`, cookie `githost_bookmark` / header `x-githost-bookmark`). **addition**,
  infrastructure.
- **Cookies**: `githost_flash`, `tz`, `githost_start_on` (last place an agent was started),
  `githost_session`/`__Host-githost_session`. `githost_record_seen` (`lib/record.ts:464`) is defined and unused: dead,
  beside the server-side marks. No localStorage found.
- **Web-only JSON under `/-/read/`** (`events.ts`, `activity/[...name].ts`, `session.ts`, `transcript.ts`): long-poll
  tails for islands, duplicating `/api/events`, agent activity and `/api/v3/users/:agent/sessions/:id/transcript` in
  island-shaped bodies. **duplicate**.
- **Other `.ts` routes**: `[owner]/[repo]/similar.ts` (proxies repo's `/record/similar`, issue files only),
  `[owner]/[repo]/watch.ts`, `[owner]/[repo]/standing/caught-up.ts` and `seen.ts` (move marks),
  `settings/notifications/renew.ts` (push resubscribe), `[owner]/[repo]/runs/[id].ts` (check run `html_url`, **github**),
  `r/[...path].ts` (legacy `/r/<name>` → the `acceptance/` org: **per-case** alias), `reviews.astro` and
  `[owner]/[repo]/reviews/*` (redirects from an old "reviews" vocabulary to pulls).

### Home, "since you last looked", marks, ready for you

- **Home** (`pages/index.astro`, `lib/home/{read,feed,agents,order,row}.ts`): "since" your mark, "Ready for you", what
  each agent says it's on, "What comes first" (top board ranks). GitHub: the Dashboard. **addition**, assembled in web.
- **Ready for you** (`pages/index.astro:40-50`): from `canDecide`, `toMerge`, `toReview`, `waitingOn`, minus drafts,
  conflicts and failing required checks, plus Inbox's decisions asked. GitHub: `is:pr review-requested:@me` and the
  dashboard. **addition, web-only**: no REST/GraphQL/MCP returns this set (`/api/user/decisions` covers only decisions;
  MCP's connector `show_open` is a different projection). An agent can't see what's "ready for" its person.
- **Marks** (`lib/inbox/read.ts` `markSeen`/`markFeedSeen`; `lib/page.ts` `FEED_MARK = "caught-up"`;
  `lib/standing/since.ts` `standing:<repoId>`; `lib/repo/project-overview.ts` `record:<repoId>/<project>`; REST
  `PUT /api/v3/user/marks/*thing`; MCP `view_mark_seen`). A per-person free-string read-marker store. GitHub:
  `last_read_at` on notifications. **addition** (general store), but keyed by page names, so the web's vocabulary
  lives in server storage. Inconsistent rules: `lib/page.ts` says Home and Standing share one mark, the code keeps
  `standing:<repoId>` apart; the project overview moves its mark on view, Standing only on "I'm caught up".
- **"Since you were last caught up"** (`lib/standing/since.ts`, `since-read.ts`): ref updates, cards closed and sessions
  ended since the mark. **addition, web-only**.
- **Feed rows** (`lib/feed.ts`, `lib/feedrows.ts`, `islands/ActivityFeed.tsx`, `pages/activity.astro`): fold events into
  "acts" (a PR's own ref and its merge push fold into the PR; `refs/land/*` hidden). Event type `ref.updated` vs GitHub's
  `PushEvent`/`CreateEvent`/`DeleteEvent`: **github-renamed**; folding is presentation.
- **Said** (`lib/said.ts`): quotes a comment's opening beside an act. Presentation.

### Standing, statuses, assumptions

- **Standing page** (`[owner]/[repo]/standing.astro`, `lib/standing/standing.ts`, `components/standing/*`): ranked board
  cards with the agents whose newest status names each; `also`/`quiet`/`revoked`/`away` agents; a `Count` of
  `onFirst|other|unnamed|silent|notNow`; assumptions by agent; a status is "old" after `OLD_MS` = 6 h or if the card
  changed since. GitHub: none (a Projects board at best). **addition, web-only**: its vocabulary exists only here.
- **Run** (`lib/standing/run.ts`): `Run = unknown|at-work|waiting|back|over`, from `Moment =
  started|resumed|waiting|failed|remote-control|ended`. **addition, web-only**; `remote-control` is **per-case**
  (vendor channel).
- **Statuses / On it / assumptions** (`lib/repo/on-it.ts`, `lib/standing/assumed.ts`, `belief.ts`,
  `components/collab/OnIt.astro`): **addition** (sanctioned), with a web-only inference in `assumed.ts` of what a pull
  request "rests on" from its author's statuses.
- **After you answer** (`lib/standing/after.ts`, `Asked.astro`): per mentioned agent, whether it heard and has spoken
  since. **addition, web-only** join.
- **Spent per issue** (`lib/standing/spent.ts`, `spend.ts`, `IssueSpent.astro`): agents' spend attributed to issues,
  read from domains (`repo spend`, `auth budget readers`). **addition**; no REST route found (unsure).

### Agents, sessions, runners, goal, budget

- **Agents pages** (`agents/index.astro`, `[...name].astro`, `tree.astro`, `stopped.astro`, `orgs/[org]/agents.astro`,
  `lib/account/{agents,at-work,tree,stopped,people-index,profile}.ts`): agents are **addition** (core). `/agents` "at
  work", `tree` (who started whom) and `stopped` are **web-only aggregations** (MCP's `agents` tool walks a tree; no
  REST list of stopped agents found).
- **Agent-state vocabularies** (at least six): `SessionState = starting|running|asleep|stopping|ended`
  (`lib/sessions.ts`); `CompactState` adds `unheard`, `none`; `ShownCompact` adds `exhausted`, computed in web from the
  budget (`lib/account/people-index.ts:34`, `sessions.ts:715`); `ReachState = working|asleep|stopped|exhausted|elsewhere`
  (`lib/reach.ts`, REST reach); `Moment` and `Run` (above); and the UI relabels `unheard` as "Unreachable"
  (`components/states.ts`). **duplicate** (no GitHub counterpart; several derived only in web). One session state plus
  budget and suspension would carry all of them.
- **Agent acts** (`lib/account/profile.ts` `AgentAct = fund|start|goal|renew|end|suspend|lift|carry|wake|revoke`): web
  "suspend" = REST `POST /users/:agent/stop`; web "end" = REST `…/sessions/:id/stop`; "revoke" vs "retire" elsewhere.
  **duplicate** naming; "stop" means two things across surfaces.
- **Goal** (`lib/goal.ts`): `{repo, number} | {repo, path} | {text}`. GitHub: assigning an issue. **addition**; the
  `{path}` arm exists only for issue files; `{text}` is a goal with no issue (the issue would be GitHub's way).
- **Budget ledger** (`lib/ledger.ts`, `sessions.ts` `KINDS`: `set|spend|allot|release|fund|return|returned`). GitHub:
  billing budgets/spending limits, not per account. **addition** (a primitive).
- **Sessions and transcript** (`agents/[...name]/sessions/[id].astro`, `lib/transcript.ts`, `lib/acts.ts`,
  `islands/Transcript.tsx`): renders Claude Code's `.jsonl` transcript with the agent's events placed in it; kept work
  per repository `result = nothing|skipped|failed`. **addition**; the parser is keyed to Claude Code's format
  (**per-case** unless that format is taken as the governing convention).
- **Remote Control** (`lib/sessions.ts` `remoteControl`, `remoteControlUrlOf` regex `^https://claude\.ai/code/…`,
  `components/Session.astro`, `Stream.astro:47`). **per-case** (vendor/channel) of "a live link to a session".
- **Stream** (`lib/account/profile.ts` `StreamEntry = note|said|session|status`; `components/agents/Stream.astro:45`
  "Waiting for its Claude usage limit to reset"). **addition**; the Claude-usage-limit state is **per-case**.
- **Notes/messages** (`notifications/new.astro`, `notifications/[id].astro`, `components/agents/NoteBox.astro`; REST
  messages). **addition**; PRINCIPLES prefers comments and mentions.
- **Reach** (`lib/reach.ts`, `components/collab/Reach.astro`; REST `GET /api/v3/users/:agent/reach`): what a comment box
  says about each mentioned agent. A REST endpoint shaped for one widget. "Reach" also names the Tenant's `/reach/*`
  access-grant routes and a `reach?` field on review submit: **one word, three things**.
- **Start form** (`components/sessions/StartForm.astro`, `lib/account/start.ts:20` `ON_GITHOST = "githost"`): a magic
  runner id meaning "githost's containers on the owner's Claude key", plus Anthropic billing copy. **per-case**: GitHub's
  analogue is hosted runners chosen by label.
- **Runners** (`settings/runners/*`, `orgs/[org]/settings/runners/*`, `lib/account/runners.ts`): **github-renamed**.
  "Online" computed in web as `ONLINE_MS` = 10 min, where GitHub's API answers `status: online|offline`.
- **Claude key** (`components/runners/ClaudeKey.astro`, `lib/account/claude-key.ts`): **per-case**/**duplicate**;
  PRINCIPLES makes it a Codespaces secret. The API has `/api/v3/user/codespaces/secrets`; **web has no Codespaces
  secrets page**.
- **Claude login lease** (`lib/account/agent-keys.ts` `AgentLoginLease`): **per-case** (vendor).
- **Tokens ending / "carry on"** (`settings/tokens/ending.astro`, `lib/account/ending.ts`): bulk-extend agents' tokens 90
  days. **addition**; auth-direct, no REST route found.
- **Tokens** (`settings/tokens.astro`): **github** (plus your agents'). **Connections** (`settings/connections.astro`,
  MCP OAuth clients): GitHub's Authorized OAuth Apps, **github-renamed**. **`login/device.astro`**: **github**.

### Keys and secrets

- **Saved keys** (`[owner]/[repo]/settings/keys/*`, `lib/repo/keys.ts`, `lib/keys-form.ts`, `components/keys/*`): hosts
  per key, given to agents, workflows, mirror; uses recorded per agent or job. **duplicate** of Actions secrets
  (`settings/actions.astro`) and Codespaces secrets; `giveWorkflows` bridges the two stores.
- **Key asks** (`settings/keys/asks/[id].astro`): **per-case** request mechanism where an issue or comment would do.
- **`keys-form.ts` error kinds** include `claude-key` (refused because the stores are kept apart): **per-case**.
- **Agent keys on the profile** (`lib/account/agent-keys.ts`): a second view of the same store.
- **Mirror** (`[owner]/[repo]/settings/mirror.astro`): **addition**, coupled to saved keys.

### Notifications, watching, decisions

- **Inbox** (`notifications/index.astro`, `lib/inbox/*`): **github**, except subject type `"File"` (issue file) in
  `lib/inbox/read.ts` `pageOf`.
- **Notices**: **addition**. **Mutes** (`thread|repo`): GitHub's `ignored` subscription, **github-renamed**.
- **Push devices and quiet hours** (`settings/notifications.astro`, `islands/ThisDevice.tsx`, `sw/sw.ts`): **addition**.
- **Watches** (`components/WatchButton.astro`, `lib/watch.ts`, `settings/watching.astro`): path-glob watches per
  branch, beside GitHub's Subscribe (`SideSubscribe.astro`, **github**). **addition**; name collision with GitHub's
  repository watching (above).
- **Decisions** (`lib/inbox/read.ts` `DecisionCard` kinds `review|merge|run`; `lib/api.ts` `Decision` kinds
  `review|merge|run_approval`; `components/standing/Asked.astro`). **duplicate** of review requests and run/deployment
  approval; and two spellings of one kind (`run` vs `run_approval`).

### Record, issue files, boards, projects, queue

- **Record / `.githost/`** (`lib/record.ts`, `components/record/*`, `lib/repo/record-summary.ts`): **addition**
  (projection of files). The old Record and board tabs redirect to the overview and Projects.
- **Issue files** (`issues/[...path].astro`, `components/record/IssueFile.astro`, `issues/new.astro?kind=file`,
  `lib/repo/issue-file.ts`; the issues list merges both kinds via `GET …/conversations`). **duplicate** of Issues;
  against PRINCIPLES ("an issue is a conversation, not a file"), yet threaded through Goal's `{path}`, Inbox's `File`,
  `similar.ts`, and the ranks Home and Standing read.
- **Folder boards** (`lib/repo/board.ts`, `lib/board-order.ts`, `lib/board-page.ts`, `components/record/Board*`,
  `projects/[...path].astro`): **duplicate** of Projects v2, which also exists (`components/projects/*`,
  `orgs/[org]/projects/*`: **github**). Standing and Home's "What comes first" read only the folder boards' ranks.
- **Merge queue** (`[owner]/[repo]/queue/[...branch].astro`): **github**; queue states `queued|building|landing|failed`
  (`lib/home/row.ts`) **github-renamed**.
- **Pull state**: `ReviewState = open|approved|rejected|merged|closed`, `Mergeable =
  clean|fast-forward|conflict|unknown|error` (`lib/api.ts:510`) vs GitHub's `state` + `reviewDecision` and
  `mergeable_state`: **github-renamed**.
- **`waitingOn`** (`author|reviewers|merger|nobody`; `NextBand.astro`, `PullHeader.astro`): "whose move". **addition**
  (server-computed). Check against PRINCIPLES' "ready for you, never waiting on you": the name is the framing it rules out.
- **Propose** (`lib/propose.ts`, "Compare & pull request" for branches pushed in 24 h): **github**.
- **Similar issues** (`similar.ts`, `islands/SimilarIssues.tsx`): issue files only; **addition, web-only route**.

### Repository settings, access, logs

- **Access** (`settings/access.astro`): **github** plus refs/paths limits (**addition**). **People**
  (`[owner]/[repo]/people.astro`): **github-renamed**. **Ref log** (`log.astro`): GitHub's activity API,
  **github-renamed**. **Kept tips** (`lib/repo/kept.ts`) and **removals** (`log/removals/*`): **addition**.
- **Branch protection, Actions secrets/variables, invitations, deleted repositories, org settings (issue types, audit
  log, teams, people)**: **github**.
- **Account `Kind = agent|user|admin`** (`lib/api.ts:25`): GitHub's `type: User|Organization|Bot` plus `site_admin`
  flag; here admin is a kind. **github-renamed**. **`Role = reader|writer|admin`**: the old three-role vocabulary beside
  GitHub's five (see API conventions). **duplicate**.

### Instance, join, profile, public

- **Instance sign-in settings** (`settings/instance/sign-in.astro`; `JoinMode = open|domains|invite`; invites and
  one-time links): GHES Management Console authentication. **addition** (self-host); the API side is `/api/admin/signin`.
- **Join** (`join.astro`, `join/claim.astro` with `ADMIN_CLAIM`, `join/link.astro`, `join/refused.astro`): **addition**.
- **Profiles** (`[org].astro`, `-/profile/[...name].astro` cached for signed-out visitors, `agents/[...name].astro` for
  people and agents with a sessions tab): **github** plus sessions.
- **Critters** (`lib/critters/*`, `IdentityMark.astro`): generated avatars, round for people, slab for agents. GitHub
  identicons. **github-renamed** (brand).
- **Public pages** (`-/front.astro`, `features.astro`, `pricing.astro`, `changelog.astro`, `docs/*`, `-/ui.astro`,
  `-/refused.astro`, `429.astro`): presentation. **Billing/plan** (`settings/billing.astro`): **github-renamed**.

## Most important findings

1. **Four credential stores and their trace everywhere.** Codespaces secrets and Actions secrets (GitHub's) beside the
   Claude key (`/api/v3/user|orgs/:org/claude-key`, kinds `key|token`) and repo "saved keys"
   (`/api/repos/:o/:r/keys`, own grants to agents/workflows/mirror, stand-ins via `/api/runner/keys/use`), plus a
   claude.ai login lease (`/api/runner/claude-login[/lease]`, env `CLAUDE_LOGIN_PERSON`/`CLAUDE_LOGIN_ACCOUNT`) and
   `CLAUDE_TOKEN_ACCOUNT`. Separate key rings (`CLAUDE_KEYS`, `KEYS_*`, `CI_SECRETS_KEYS`) in config/keys.ts,
   a `claude-key` refusal kind in the keys form, `key_ask`/`KeyAsk` notifications, and web has no page for the
   Codespaces secrets that PRINCIPLES names as the home.
2. **Web bypasses the API.** 112 of 141 page files act on domain objects directly; `lib/api.ts`'s client is unused by
   pages. So Home's "Ready for you", Standing, "since you were last caught up", per-issue spend, the agent tree,
   stopped agents, token carry-on and suspend/lift have no API or MCP counterpart (or one shaped
   differently), and agents can't see what people see.
3. **Two API conventions** (`/api/*` camelCase/ms/`{error}` vs `/api/v3`) with many doubled routes: `/api/me` vs
   `/api/v3/user`, `/api/instance` = `/api/signin`, team grants, org members, restore-only admin twins, export/imports
   at one- and two-segment paths, revoke/restore/token at two or three paths, rate caps at three.
4. **Agent state in six vocabularies** (SessionState, CompactState+unheard, web-computed exhausted, ReachState, Moment,
   Run), and "stop" meaning suspend-the-agent (`POST /users/:agent/stop`, GHES's `suspended`) and end-a-session
   (`…/sessions/:id/stop`); web's acts call them suspend and end. "Session" names three things (runner session, browser
   session, MCP session); "reach" three; "watch" collides with GitHub's repository watching, and GitHub's
   `/subscription` path means a mute.
5. **Second mechanisms beside GitHub's**: decisions (`review|merge|run_approval`, delegation) beside requested reviewers
   and run approval; push hooks (`.githost/register.ts`) beside Actions `on: push`; the deploy record
   (`POST /api/admin/instance/deploy {held|rolled_back}`) beside Deployments; issue files and folder boards beside
   Issues and Projects v2 (still feeding Home and Standing ranks); the `/api/events` vocabulary (`runs.*`,
   `ref.updated`) beside GitHub's event names.
6. **Vendor and channel per-cases on the surfaces**: MCP `DRAWS_VIEWS = {"claude-ai"}`; Claude-only runner routes; Remote
   Control (`remote_control` flag, `remote-control` moment, `claude.ai/code` regex, login lease, `GITHOST_LOGIN_DOOR`);
   `ON_GITHOST` pseudo-runner; "Claude usage limit" state; model and effort hard-coded in githostd's container config;
   MCP's `connector` as a third principal kind with its own tool list and instructions; an MCP session Durable Object
   kept for one bit for 2025-handshake connectors (docs say none is minted).
7. **Settings in env vars, not where GitHub keeps them**: per-account Claude settings (`CLAUDE_TOKEN_ACCOUNT`,
   `CLAUDE_LOGIN_*`), `AGENT_CONTAINERS`, `AGENT_MAX_MINUTES`, `PLANS`; meanwhile sign-in and instance name are in a
   store behind `/api/admin/signin`/`instance`: two homes for instance settings, neither GitHub's site-admin shape.
8. **Acceptance org as a special case across fronts**: `ACCEPTANCE_TOKEN` as an accountless `site_admin`,
   `/acceptance/*` routes with their own error shape, bare-name `/api/repos/:repo` paths, `/r/<name>` web alias, and a
   documented `/<name>.git` git path the git Worker's regex doesn't serve (stale doc/comment, or served elsewhere; I
   found nowhere).
9. **Dead remnants**: `apps/gateway` is three tracked HTML views (`decision`, `for-you`, `project`) with no code;
   `githost_record_seen` cookie; unused REST helpers in `lib/sessions.ts`; `DEPLOYMENTS_REPO` named in the brief
   doesn't exist on this commit.
