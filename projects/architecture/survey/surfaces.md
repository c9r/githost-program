# Survey: surfaces and the instance

Area: apps/web/src, apps/api/src (admin, acceptance, runner, rest), apps/mcp/src outside tools, apps/gateway,
apps/git, config/, selfhost/backup/admin, docs/api/{v3,gh,graphql,mcp,repositories,archived-refs,rate-limits}.md.
Surveyed against githost main as cloned on 2026-12-17. Verdicts: `github`, `github-renamed`, `duplicate`,
`per-case`, `addition` (BRIEF.md). "Unsure" marks what I didn't confirm in code.

<!-- SECTIONS -->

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

