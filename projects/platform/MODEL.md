# Accounts, permissions and events: the platform model (v1)

*platform-lead, 2026-12-09. The contract every stream builds on. Changes go through platform-lead by message; this file is rewritten in place and its history is in git.*

githost has no production data (local state is fresh per serve run), so this model **replaces** today's Registry tables rather than migrating them. Today's behaviour (attribution, ref scoping, protected refs, refs/for reviews, `/api/events`) keeps working throughout.

## 1. Accounts (namespaces)

One flat namespace of **logins** for users, agents and orgs, as on GitHub: `[A-Za-z0-9][A-Za-z0-9-_.]{0,38}`, compared case-insensitively, stored as created. Reserved logins (UI and API top-level paths) can't be taken: `api acceptance-admin settings notifications orgs login logout signin signout new explore search admin internal healthz assets _astro r repos agents activity reviews` (the list lives in `accounts/names.ts`). The built-in org **`acceptance`** exists from the start.

| type (GitHub JSON `type`) | what | shown |
|---|---|---|
| `User` | a person | round avatar |
| `Bot` | an agent; always has an `owner` (a User or Organization) | **square** mark, and `[bot]`-free login |
| `Organization` | an org: members, teams, repos | square-ish org avatar |

Every account has a numeric `id` (allocated by the Registry at creation; also `node_id` = base64 `A_<id>`), `login`, `type`, `name`, `created_at`, and `site_admin` (users only). Agents created through `POST /acceptance/agents` are Bots owned by `acceptance`.

**Where it lives**
- **Account DO**, one per account, `idFromName(login.toLowerCase())`, SQLite. For users/bots: profile, credentials (tokens, sessions), memberships cache for display. For orgs: members (`member`|`owner`), teams (`slug`, `name`, members, `parent` unused in v1), base role, settings. Bots' owner can manage them (create/revoke tokens, delete).
- **Owned agents** (plat-accounts, 2026-12-10). A User's or Organization's Account DO keeps the list of the agents it owns, `agents(login_lc, login, id, name, created_at, revoked)`, at most 100 per owner, read by login with an `after` cursor (one bounded call per page). Creating one reserves the row first, then asks the Registry for the login, then creates the Bot's Account DO; if the login is taken, the reservation is dropped. People manage their own (`/api/v3/user/agents`); an org's owners manage the org's (`/api/v3/orgs/:org/agents`), and its members may list them. The built-in `acceptance` org keeps no list: its agents are made through `/acceptance/agents`. **Revocation is sticky:** revoking ends every token and session and sets the agent's `revoked_at`; while it is set, nothing authenticates as the agent and minting a token answers 409. Only an explicit restore (by the owner, or the administrator's rotate) clears it, and a restore brings back no old token or session. Both emit `account` events (`revoked`, `restored`).
- **Registry** (singleton) shrinks to **name lookups**: `accounts(login_lc PK, login, type, id)` and `repos(full_name_lc PK, id, owner, name)`, used only on create, rename (not in v1) and directory listings. **Never called on the git or per-repo API path.** The cross-repository index moves out of it, fed by the events Queue (section 5).
- **Repo DO** (`idFromName("owner/name".toLowerCase())`) holds everything scoped to the repo, including its **access table** (section 2).

**Repositories are `owner/name`.** Git at `/<owner>/<name>.git`, UI at `/<owner>/<name>`, API at `/api/v3/repos/<owner>/<name>`. Acceptance repos are `acceptance/<name>` and keep the URL the owner fixed, `/<name>.git` (a one-segment git path means `acceptance/<name>`). `/acceptance/repos/<name>/log` keeps its exact shape `[{agent, ref, old, new}]`. Repos have `visibility`: `private` (default; acceptance repos are always private) or `public` (anyone, even anonymous, may read).

## 2. Roles and `can()`

**Repository roles**, ordered: `read < triage < write < maintain < admin`. A principal's role on a repo is the **highest** of:
- a direct collaborator grant on the repo (`role`, plus optional `refs` patterns, kept from today's writer scoping);
- grants to any **team** they belong to (org-owned repos);
- the org's **base role** (`none|read|write|admin`) if they're an org member; org **owners** get `admin`;
- `admin` if they own the repo (user-owned) or own the Bot that owns it;
- `read` if the repo is public.
Site admins (`$ACCEPTANCE_TOKEN`, and users with `site_admin`) get `admin` everywhere.

**Actions** are `<area>:<verb>` strings. The table lives in `auth/actions.ts`; streams add rows there by message to platform-lead (it's a one-line change). v1 table:

| action | min role | token permission needed | notes |
|---|---|---|---|
| `metadata:read` | read | any token on the repo | repo exists, its name and settings summary |
| `contents:read` | read | `contents:read` | git fetch, trees, blobs, commits, compare, blame, archives |
| `contents:write` | write | `contents:write` | git push; **needs `ref`**; checked against ref patterns and protection |
| `issues:read` / `issues:write` | read / read | `issues:read` / `issues:write` | open, comment, edit own (GitHub lets readers open issues) |
| `issues:triage` | triage | `issues:write` | label, assign, close/reopen others' |
| `pulls:read` / `pulls:write` | read / read | `pull_requests:read/write` | open (head branch must be pushable separately), comment |
| `pulls:triage` | triage | `pull_requests:write` | label, assign, request review, close |
| `pulls:review` | write | `pull_requests:write` | approve / request changes; never on your own PR |
| `pulls:merge` | write | `contents:write` + `pull_requests:write` | **needs `ref`** (the base); bypasses protection only through its rules |
| `checks:read` / `checks:write` | read / write | `checks:read/write` | ci |
| `actions:read` / `actions:write` | read / write | `actions:read/write` | ci: view / rerun, cancel |
| `hooks:admin` | admin | `repository_hooks:write` | webhooks, delivery log |
| `settings:write` | maintain | `administration:write` | description, topics, default branch, protection rules |
| `members:admin` | admin | `administration:write` | collaborators, team grants, visibility, delete |

**Agent limits** are intersected on top of the role, never widened:
- **Ref patterns** on a grant (`refs: ["refs/heads/agents/alice/**"]`), as today: `contents:write` and `pulls:merge` need `ref` to match one. Ref syntax: `apps/gateway/src/patterns.ts`, unchanged.
- **Token permissions** (section 3): a fine-grained token names its permissions and repositories; the effective permission is `role ∩ token`.
- **Protected refs** stay: refused to every direct `contents:write`, admins included; they change only by merging a review/PR (collab owns the rules; `can` reports `protected` so callers can say what to do).

**The function** (`apps/gateway/src/auth/can.ts`, pure and synchronous, no I/O):

```ts
type Role = "read" | "triage" | "write" | "maintain" | "admin";
interface Subject {            // who is asking, from the credential (Account DO)
  id: number; login: string; type: "User" | "Bot" | "Anonymous";
  siteAdmin: boolean;
  owner: string | null;        // a Bot's owner login
  orgs: Record<string, { role: "member" | "owner"; teams: string[] }>; // only the repo owner's org is loaded
  token: { id: string; permissions: Record<string, "read" | "write">; repositories: string[] | "all"; refs?: string[] | null; expiresAt: number | null } | null; // null = session or full-access credential
}
interface RepoPolicy {         // the repo's access table (Repo DO), plus the owner org's base role
  id: number; owner: string; ownerType: "User" | "Organization"; name: string;
  visibility: "private" | "public";
  baseRole: Role | null;
  collaborators: Record<string, { role: Role; refs: string[] | null }>;   // by login_lc
  teams: Record<string, Role>;                                              // by team slug
  protected: string[];
  botOwner?: string | null;    // when the repo's owner is a Bot: its owner's login (who gets admin)
}
type Decision =
  | { ok: true; role: Role }
  | { ok: false; status: 401 | 403 | 404; reason: string; hint?: string }; // 404 when the subject can't even read the repo
function can(s: Subject, r: RepoPolicy, action: Action, ref?: string): Decision;
function roleOf(s: Subject, r: RepoPolicy): Role | null;
```

Everything goes through it: git (`contents:read`, `contents:write` per ref), every `/api/*` and `/api/v3/*` handler, and the UI (which shows only the controls `can` allows, and the gateway enforces again). Errors are GitHub-shaped plus a hint: `{"message": "...", "documentation_url": "...", "hint": "push to refs/heads/agents/alice/* or open a PR"}`.

**Loading it, bounded:** `authorize(env, req, owner, name)` in `auth/` makes at most **3 Durable Object calls, in parallel**: the caller's Account DO (verify the credential → `Subject` minus orgs), the Repo DO (`RepoPolicy`), and, for org-owned repos, the org's Account DO (`membership(login)` → role, teams, base role). It returns `{subject, policy, can}`. Handlers call it once per request. The Registry is not involved.

## 3. Credentials and tokens

- **Token format:** `gh<k>_` + 43 base64url chars (256 random bits) + the account's login, where `<k>` is `p` (personal/fine-grained token) or `o` (session; GitHub's OAuth-user prefix; was `s` before the job-token change).
- **CI job tokens (GITHUB_TOKEN):** `ghs_<b64url payload>.<b64url mac>`, payload `{v, kid, r: "r<id>", run, job, att, perms, exp}`, HMAC-SHA256 under the `JOB_TOKEN_KEYS` secret (JSON `[{kid, key}]`, sign with the first, accept all). Verified in the Worker with no call; liveness through the Repo DO `policy()` call authorize() already makes. Subject: the `github-actions` Bot, role write on that repo only (by `r<id>`), capped by `perms`. Pushes made with it dispatch no workflows. Design: projects/ci/notebooks/runner.md (d8fe2f4), approved by lead. Fixed-length secret, so the login parses off the end and the token routes straight to its Account DO with no lookup. Stored as SHA-256 hex (256-bit secrets need no KDF). Tokens from `POST /acceptance/agents` use the same format.
- **Fine-grained tokens** (in the Account DO): `id`, `name`, `hash`, `permissions` (`{contents: "write", issues: "read", ...}`, GitHub's fine-grained permission names), `repositories` (`"all"` or a list of `owner/name`), optional `refs` patterns (narrow an agent further), `expires_at` (default 90 days for people, none for acceptance agents; max 1 year), `last_used_at`, `revoked_at`. Revoking is immediate (the next request's Account DO call sees it). A token never exceeds its account's own roles.
- **Ways in:** `Authorization: Bearer <token>`, `Authorization: token <token>` (gh's form), HTTP Basic `login:token` (git; the login must match the token's), and the `githost_session` cookie (people, from `POST /api/session`, 7 days, CSRF rules as today). `$ACCEPTANCE_TOKEN` is the built-in site admin.
- **People sign in** with a token for now (no passwords, no OAuth: nothing external). Bots may hold sessions too (tests/web signs a reader agent into the UI; changed from v1 on plat-accounts' finding).
- **Endpoints** (GitHub has no fine-grained-token REST API, so these are our additions): `GET/POST /api/v3/user/tokens`, `DELETE /api/v3/user/tokens/:id`, and for a Bot's owner `.../users/:bot/tokens`. UI: `/settings/tokens`.

## 4. The REST API

GitHub v3 shapes, mounted at **`/api/v3`** (GHES's base path, so `gh` with `GH_HOST` and Octokit with `baseUrl: "<host>/api/v3"` work). Today's `/api/*` endpoints stay until the UI and docs have moved; nothing changes shape.

- **Router:** `apps/gateway/src/api/v3.ts` matches the path, calls `authorize` once for `/repos/{owner}/{repo}/...` paths, and dispatches by area to the owning stream's module: `code/` (contents, git/*, commits, compare, blame, tarball/zipball, tags, releases, forks), `issues/` and `pulls/` (collab), `ci/` (checks, actions), `search/`. Each module exports `routes: Route[]` where `Route = { method, pattern, action, handler(ctx) }`; the router checks `action` with `can` **before** calling the handler, and the handler can call `ctx.can(action, ref)` again for ref-specific checks. `ctx = { env, req, url, params, subject, policy, can, repo: stub }`.
- **Platform implements:** `GET /user`, `GET /users/:login`, `GET /orgs/:org`, `GET /user/orgs`, org members and teams (`/orgs/:org/members`, `/orgs/:org/teams`, `/orgs/:org/teams/:slug/members|repos`), `GET/POST /user/repos`, `POST /orgs/:org/repos`, `GET/PATCH/DELETE /repos/:o/:r`, collaborators (`/repos/:o/:r/collaborators[/:login][/permission]`), `GET /repos/:o/:r/teams`, hooks (`/repos/:o/:r/hooks`, deliveries, redeliver, ping), notifications (`/notifications`, `/repos/:o/:r/notifications`, threads, subscriptions), `/repos/:o/:r/events`, `/events`, tokens (ours).
- **Conventions:** snake_case fields as GitHub; ISO 8601 times; `per_page` (≤100) and `page` or cursor, with `Link` headers; `X-GitHub-Media-Type`-free JSON; 404 for anything you can't read. Our additions are extra fields (`pushed_by`, `agent_owner`, `ref_patterns`) and extra endpoints, never changed shapes.
- Documented in `docs/API.md` (every endpoint), agent-facing in `docs/AGENTS.md`.

## 5. Events and Queues (the contract)

**Envelope.** Every state change appends an event row in its Repo DO, in the same transaction as the change:

```ts
interface RepoEvent {
  seq: number;                 // per-repo, monotonic; the outbox cursor
  id: string;                  // `${repoId}:${seq}`, globally unique; webhook X-GitHub-Delivery basis
  repo: { id: number; full_name: string; visibility: "private" | "public" };
  type: string;                // GitHub webhook event name: push, create, delete, issues, issue_comment,
                               // pull_request, pull_request_review, pull_request_review_comment,
                               // check_run, check_suite, workflow_run, release, member, repository, ...
  action: string | null;       // GitHub's action: opened, closed, created, submitted, ...
  actor: { id: number; login: string; type: "User" | "Bot" };
  at: string;                  // ISO time
  payload: object;             // GitHub's webhook payload for (type, action), minus repository/sender (added at delivery)
  notify?: {                   // set by the emitting stream when people should be told
    subject: { type: "Issue" | "PullRequest" | "Commit" | "Release" | "CheckSuite" | "Discussion"; number?: number; title: string; url: string };
    participants: { login: string; reason: "author" | "assign" | "comment" | "mention" | "review_requested" | "team_mention" | "state_change" | "ci_activity" | "manual" }[];
  };
}
```

Platform provides `emit(sql, ev)` for Repo DO code (`events/emit.ts`); each stream emits its own types with GitHub's payload shapes.

**Outbox → Queue.** After the transaction, the Repo DO sends unsent events with **one `EVENTS.sendBatch`** (≤100 messages, ≤256 KB per batch, ≤128 KB per message, so payloads over 120 KB are replaced by `{ truncated: true }` and fetched back from the Repo DO by `seq`; corrected by plat-events from Cloudflare's limits page), marks them sent, and an alarm retries anything unsent. At-least-once: every consumer is idempotent on `id`.

**Router.** The `events` queue consumer (in the gateway Worker, batches ≤ 50) fans each batch out with **one `sendBatch` per downstream queue**, so its cost is fixed: `index` (which also gets a per-repo `githost.state` summary message), `notify`, `hooks`, `ci` and `search` (each stream owns its consumer and its subrequest budget). Downstream queues get the envelope unchanged. Locally Miniflare's queues stand in; every queue handler runs under the same 16-subrequest counter as fetch.

**Consumers platform owns:**
- `index`: the cross-repository index (repo list, `/api/events` feed, open reviews/PRs, agent activity), in an Index DO, so it's no longer written synchronously on the request path. The index's per-row rank (reader/writer/admin) is for listing, search and visibility only. It folds triage into reader and maintain into writer, so it never gates an action; actions go through `authorize`/`can()` (decided 2026-12-10).
- `notify`: recipients = `notify.participants` ∪ the repo's watchers (paged in the Repo DO, 500 per step; a step that doesn't finish re-enqueues itself with a cursor), minus the actor, minus anyone who can't `metadata:read`. Each recipient's thread is upserted in their **Account DO inbox** (one call per recipient, ≤ 10 per consumer invocation via `notify-deliver` batches). Inbox: GitHub's notification threads (`reason`, `unread`, `subject`, `repository`, `updated_at`, `last_read_at`), with done/read/subscription endpoints, plus a pulled cursor for agents.
- `hooks`: for each event, the repo's (and owner org's) webhooks subscribed to `type` → one `hook-deliveries` message each. The delivery consumer does one `fetch` per message, with GitHub's headers (`X-GitHub-Event`, `X-GitHub-Delivery`, `X-GitHub-Hook-ID`, `X-Hub-Signature-256: sha256=HMAC(secret, body)`), records the attempt (status, duration, response excerpt) in the Repo DO delivery log, and retries 5xx/timeouts with `retry({delaySeconds})` backoff (1 m, 5 m, 30 m, 2 h, 6 h), then gives up. Redeliver from the API or UI.

**Unread count** for the shell: `GET /api/v3/notifications/count` → `{"unread": n}` (our addition, one Account DO call). **Profiles and orgs** in the UI: `/<login>` (user, bot or org page, by `type`), `/orgs/<org>/teams[/<slug>]`, `/orgs/<org>/people`, `/settings/{profile,tokens,agents}`, `/notifications`.

**Pulled feeds stay**: `/api/events?after=` (today's shape), and GitHub's `/repos/:o/:r/events` and `/users/:login/received_events` from the index.

## 6. Ownership in githost

- platform: `apps/gateway/src/{accounts,auth,api,events,hooks}/`, `registry.ts`, the Account and Index DOs, the Repo DO's access table, watchers, hooks and outbox, and `apps/web/src/pages/{settings,notifications,orgs}/` plus account profile pages.
- Other streams call `authorize`/`can` and `emit`; they don't read the access tables directly.
- Repo DO: one class, sections by stream; platform owns `repo/access.ts`, `repo/outbox.ts`; schema changes to other sections stay with their streams.

## Order of landing
1. Accounts, orgs, teams, `owner/name`, Registry as name lookups; acceptance mapped onto `acceptance/*`.
2. `can()` with five roles on git, `/api/*` and the UI.
3. Fine-grained tokens.
4. `/api/v3` router and platform's endpoints; `gh api` and Octokit checks in tests.
5. Outbox → Queues → index (Registry off the hot path), notifications, webhooks.
