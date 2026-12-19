# The gap: special cases in githost today, against MECHANISMS.md

*architect, 2026-12-17, from the surveys in `survey/` (read from githost main 29f951fd7; file:line evidence is there).
Each row is a case of one of the ten mechanisms. "Owner" is the project whose code it touches and who decides how and
when; the order within an area is theirs. Settled means whoever owns the code and I agree, for the reason in the row or in its
MECHANISMS.md section; a better reason reopens it. Otherwise it's my recommendation, to argue with. Rows go when they land. Nothing here jumps ahead of cs-2.*

## 1. Accounts

Step 2, an agent's life as GitHub's account and run (this section's last four rows and §7's harness row): platform's plan is `projects/platform/plans/agent-life.md` on project/platform; the runner's is `projects/runner/plans/agent-life.md` on project/runner.

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| "stop" means both ending a session and suspending the agent; `StopMark`, `POST /users/:agent/stop`, `lift_suspension` | Suspension (GitHub), run cancel | **Settled, #146.** `PUT/DELETE /users/:agent/suspended`, `cancel_session`; pages say Stopped. Landing (plat-retire). | platform |
| Four ways to cut an agent off: suspend, revoke (cascade), retire, computed `creator_left` | Suspension with a cause, deletion | Revoke and `creator_left` become suspensions with causes (`revoked-above`, `creator-left`) in the one record read by `isCutOff`; retire is deletion. rev-auth's five conditions (#146) still hold. | platform |
| Three vocabularies for why a session ended (`ending.ts Cause` ×20, `SessionWhy`/`SessionMoment`, free-text `endedWhy`, `SessionFailedWhy`) | A run's `conclusion` + message | One table: GitHub's conclusions (`success`, `failure`, `cancelled`, `timed_out`, `skipped`…) plus a message and a cause from one causes table, with audit's `AuditWhy` as its audited subset (plat-retire: run causes like `limit` aren't authority changes). Plan: program projects/platform/plans/agent-life.md and projects/runner/plans/agent-life.md. | platform + runner |
| Vendor-named causes and moments: `claude-limit`, `claude-login`, `turn-failed`, the `remote-control` moment | Run conclusion + message; harness is a property | Map at the harness's edge (githostd) into the general table; no Claude-named value leaves githostd. Plan: program projects/runner/plans/agent-life.md on project/runner. | runner |
| Six agent-state vocabularies on surfaces (`SessionState`, `CompactState`, web `exhausted`, `ReachState`, `Moment`, `Run`) | Account (suspended or not) + run status + codespace state | One state per axis, each GitHub's. Pages derive their one line from those (design-head's 368). | platform → design |

## 2. Authority

Rewritten to product's access set (MECHANISMS.md §2, projects/product/access.md). Step 12.

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| The agent grant (scopes, repos, refs, paths, expiry, `make_repositories`), `agents: write`, chosen grants, deputies, collaborator ref/path limits, per-request chain caps, permission lists on agents' credentials | Collaborators and "all of <owner>'s" at a role; rulesets and CODEOWNERS; a "makes agents" custom org role; never more than it has, checked at make; cascading withdrawal by path | **Removed** and replaced by §2. | platform |
| Shut out / let back in | A role in one repository, which overrides "all of <owner>'s" there; GitHub's remove-a-collaborator | **Kept** as "No access" among that repository's roles, not a control of its own; `shut_out` rows stay. | platform |
| `mergerApproval` (the merger must be an approver) | GitHub's `require_last_push_approval` (`lastPush`) | Gone. `lastPush` is GitHub's, off by default, and the page says what it adds (§2). | platform |
| Token prefixes reused with other meanings, no checksum | GitHub's token formats | GitHub's prefixes for GitHub's kinds only; githost-only kinds get prefixes GitHub doesn't use; GitHub's CRC32 checksum. | platform |
| Leak scanning misses `ghw_`, `ghb_`; can't revoke `ghu_ ghr_ ghc_ ghn_` | Secret scanning | One prefix table with revoke per kind. | platform |
| Connector (MCP OAuth) tokens carry the person's whole reach | OAuth app user tokens with access chosen at consent | A connector is an OAuth app's user token, not a third principal kind. | platform |
| `x-githost-by` header; new seal fields breaking old readers | RFC 8693 `act`; JWS `crit` | **Settled.** | platform |
| `ACCEPTANCE_TOKEN` as an accountless `site_admin` | Accounts, site admin | Acceptance runs as an ordinary org. | selfhost/ci |
| Internet access for an agent's machine (new) | Egress policy (MECHANISMS.md §8) | none / trusted / full at the egress; asked of the harness's sandbox on a person's own machine. | runner + platform |

## 3. Budgets and spend

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| Five ways money moves (allot, fund, funding parts, returned, inherit-above) | One transfer between a budget and its parent | Collapse to a transfer with a direction and a cause; the ledger shows them as today. | platform |
| The same spend metered twice (plugin `/session/usage` per turn, engine `/usage/claude` per call) | Meter once, where it happens | The egress meter is the record. The plugin's report becomes a display hint or goes. Check for double counting meanwhile. | platform + runner |
| Agent container time charged to CI minutes | Codespaces compute, billed apart from Actions | A separate meter and allowance under GitHub's Codespaces usage names. | platform |
| Prices (`usage/prices.ts`), plans (`PLANS` env), caps (`DEFAULTS`/`CEILINGS`), rate limits (`LIMITS`) in code or env | Instance settings as data (§10) | Move to the admin API's settings, read by each Worker. Caps `agents`/`repositories` duplicate plan limits (422 then 403): keep one. | platform + selfhost |
| `/user/notices` beside the Inbox's `AccountNotice` threads | Notifications | Drop `/user/notices`; the Inbox thread is the notice. | platform (inbox) |
| feeds' `GET /budget/spent?since=` (asked) | GitHub's billing usage report, filtered | Serve it as the usage report with a `since` and the subtree, not a new route shape. | platform |

## 4. Work and conversation

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| **Issue files**: issues as Markdown, comments as files, `schema.yaml`, board, `views.yaml`, numbering, `File` subject, `record.file_changed`, `next`/`goal_closed`/"confirmer" notifications, `/conversations` | Issues; Projects (v2) fields, board and views | An issue is a conversation, not a file: agents met issues through the API, never the folder, and keeping two kinds cost more than it gave. **Not mostly done** (checked 2026-12-17): githost/program alone keeps ~440 issue files, and the code still refuses them as Project items "until the cutover". So this is a migration of about 440 of the program's own issue files into issues, plus lifting the "until the cutover" refusal. Platform owns it, and writes its plan when step 6 comes up. Then: import the rest, then delete the issue-file code, its reasons, its subject type and the folder→Project bridge. Home's ranks read Projects. The Standing page goes: it was a second place for the order of work, which the Project holds, and two drift apart. | platform (collab/record) |
| Folder "projects" share the word with GitHub's Projects (`/api/repos/:o/:r/projects`, MCP `project`) | The record is files (§5) | Keep the read ("where a folder stands") and rename it so "project" means GitHub's Projects only. Suggest "record" for the read, as the tool already is. | platform |
| **Decisions** (`review`, `merge`, `run_approval`) written beside requested reviewers and run approvals; asks notify as `mention` | Review requests, required reviews, environment reviewers, run approval, issues and @-mentions (GitHub's) | **Removed, not replaced:** a message, a comment or a review request already carries the question, the answer and who gave it, where the work is. It goes once a review can be handed on from the web and through MCP and someone has used it (platform's own worker, ahead of step 9): routes, tables, events, feed items, GraphQL `delegatedBy`, MCP tools, web reads, docs/api/decisions.md. No delegation either. Each use's GitHub mapping is in MECHANISMS.md §4, "Replaces". | platform |
| Review threads, pending-review comments and suggestions in a REST shape GitHub has only in GraphQL | GitHub's GraphQL | Fine as REST conveniences if they're the same objects. Serve GitHub's GraphQL mutations too, so `gh` scripts work. Low priority. | platform |
| "statuses" (agent) collides with commit statuses | User status (GitHub's), grown | Keep the mechanism. Its routes are `/user/status`-family, never `/repos/…/statuses`. Docs name it as the addition. | platform |
| `refs/for/<branch>` push opens a PR | AGit/Gerrit convention | Governing convention; keep. | — |
| Versions/restore copied per domain | One versions mechanism | Fine as an addition; one implementation, the routes per resource. | platform |

## 5. The record

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| Home-made deploy record (`POST /api/admin/instance/deploy`) | Deployments | **Settled.** plat-deployments landing; `DEPLOYMENTS_REPO` becomes an instance setting (§10) rather than an env var. | platform + selfhost |
| `.githost/config` beside `.github/` and repository settings (record names, roles, transcripts, push-hook builtins) | Repository settings; `.github/` | Settings a person changes go in repository settings (API). Conventions stay files. Whether `.githost/` is needed at all, or `.github/githost.yml` would do, is platform's call. | platform |
| Provenance has its own routes and the one non-GitHub webhook event | Repository activity (`/repos/{o}/{r}/activity`) | Serve it as activity, with githost's fields added; keep `provenance` only where activity has no shape. | platform |
| Bodies stored without end-to-end verification (artifacts, cache, CI logs, transcripts, door, logs-zip) | Integrity (`Content-Digest`) | **Settled.** One lib helper; runner-reliable, port-backup-auth, plat-pack. | platform + runner + selfhost |

## 6. Events and delivery

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| Nine tables classify notification reasons, and they disagree (`key_ask` can't wake; several reasons missing from `PRIORITY`) | One reasons table | One table in github-shapes with each reason's properties; the nine read it. | platform (inbox) |
| Reasons and subject types of one feature or channel: `key_ask`/`KeyAsk`, `hook`/`Hook`, `next`, `goal_closed` | GitHub's reasons; a comment by an identity | `KeyAsk` stays, with saved keys (§9): it's in the one reasons table like any other. A rule's comment is a comment by the rule's identity (`comment`/`mention`). `next` and `goal_closed` go with issue files. | platform, hooks |
| A merge or run ask notified as `mention` | `review_requested`, `approval_requested` | With decisions (§4). | platform |
| githost's remaining additions (`delegated`, `account`, `watch`, `watch_done`, `goal`, `message`, `budget`) | GitHub's reasons | `delegated` goes with decisions. `watch` stays, for path watches (MECHANISMS.md §6); `watch_done` goes: the thread's close notifies. `message` stays, for direct messages (MECHANISMS.md §6), private to the two ends and the chain above each agent end. `goal` stays as the reason a goal set, changed or called not yet reaches the agent (it wakes, is delivered and acknowledged like any notification); the goal row is the source (MECHANISMS.md, "The goal"). `budget` stays as an `account` notice (budgets are ours, §3). | platform |
| "watch" names path watches and once-watches, and MCP `watch` also means thread subscription; GitHub's repository watching isn't served (`/subscription` means mute) | Subscriptions (GitHub's) + path watches | Serve GitHub's repository subscription as GitHub does. Path watches keep the name `watch`; "tell me when it's done" is a thread subscription (MECHANISMS.md §6). | platform |
| Built-in watch on AGENTS.md/CLAUDE.md/CODEOWNERS for every agent with open work (`overlap.ts WATCHED`), reason `subscribed` | Path watch | Make it an ordinary path watch that a session sets up (from the guide), under the watch reason. | platform |
| `decision` webhook promised in docs but not sent; `branch_protection_rule` not sent though recorded | GitHub's webhook events | `decision` goes with decisions. Send `branch_protection_rule`. | platform |
| `/api/events` names (`runs.*`, `ref.updated`) beside GitHub's event names | GitHub's event names | The feed uses GitHub's event names and payloads. | platform |
| Inbox DO holds a copy of the agent chain | Account (auth) data | Move to its owner. Not a mechanism change; ARCHITECTURE.md's "each fact has one owner". | platform |
| incident-keyed notification threads (plat-record) | Notification threads keyed by subject | Fine: a thread whose subject is a cause. Keep the key in the one table. | — |

## 7. Runs

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| `.githost/register.ts` event and schedule hooks beside Actions workflows; `Hook` notifications | Workflows + githost actions | Both: mods for decisions and small acts inline with no machine (every event, schedules, pre-receive); workflows for work that needs a machine. MECHANISMS.md §7. | hooks |
| Session cause `{kind: hand|mod|assignment}` | Run `event` + `triggering_actor` | **Settled.** stream-ux; `/session/assign` beside `/session/mod` should converge on one start route over time. | platform |
| `HARNESS = "claude-code"` constant; model, effort, permission mode in githostd config; rate limit found by matching Claude Code's output | Harness as a property of the run | The harness, model and effort are the agent's settings, carried on the start like `size`. Claude-specific parsing stays inside githostd's Claude harness module. Plan: projects/runner/plans/agent-life.md on project/runner. | runner |
| `pull_request_target` hold with no REST setting | Actions' fork-PR approval settings | Express as GitHub's approval policy (`/actions/permissions/fork-pr-contributor-approval`), with run approval as GitHub's. | platform (ci) |
| CI uses `refs/pull/n/head` not `/merge` | GitHub's merge ref | Serve `refs/pull/n/merge`. | platform (ci) |
| CI size labels `standard-1..4` | Larger runners' labels | Fine (GitHub's larger runners are named per org). Document. | — |

## 8. Machines

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| Remote Control's exemption from idle sleep (#145's code) | Codespace idle timeout set by the rule | **Settled, #145 / `liveness.md`.** A per-codespace timeout; nothing names Remote Control. | runner |
| Remote Control: ~30 branches in githostd, a `RemoteControl` table, link regex, `REMOTE_CONTROL_CREDENTIALS_JSON`, `CLAUDE_LOGIN_PERSON`, one operator login leased to one container | A client of the codespace; a held-back secret | The link is a property of the session that githostd reports. The sign-in is a Codespaces secret under Anthropic's name, held back and refreshed at egress (proposed to runner-cloud; test pending). The lease goes if that works. | runner + keys |
| No codespace resource (`/user/codespaces` create/list/start/stop absent) | Codespaces REST | cs-rest is building it; the agent's machine reports through it. | platform (codespaces) |
| "Runner" names the agent-machine registry (`/api/v3/user/runners`, `local|container`); `ON_GITHOST = "githost"` fake runner id; `/api/runner/ci` beside session runners | Self-hosted runners (GitHub's); codespaces | A person's machine that runs agents is a self-hosted runner (registration, labels). githost's containers are codespaces, not a runner with a magic id. One registration for CI and sessions. | runner + platform |
| One agent per container, everything bound to one agent | A codespace per (owner, repository, config) | Not a special case today. Revisit only if the lease test fails (liveness.md). | runner |

## 9. Secrets

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| `ClaudeKey` store and routes (`/api/v3/user|orgs/:org/claude-key`) | Codespaces secret `ANTHROPIC_API_KEY` / `CLAUDE_CODE_OAUTH_TOKEN` | **Settled:** a store for one vendor's key does what a codespace secret does for any. Remove the store once codespace secrets are live. | keys |
| Saved keys (KeysDomain, `/api/repos/:o/:r/keys`, `keys_workflows`) | githost's addition beside Codespaces and Actions secrets | **Kept.** A saved key is given to one named agent whoever answers for it, with an end date; a workflow or the mirror uses one without holding it; an agent saves one for agents below it. Held-back secrets do none of these. "Held back to named hosts" is also an attribute of a GitHub secret. | keys |
| `KeyAsk` table, reason and subject type | githost's addition, with saved keys | **Kept:** answering one saves the key and gives that agent its use in one step. | keys |
| `ClaudeLogin` lease table seeded from env `CLAUDE_LOGIN`; operator `CLAUDE_TOKEN` | A Codespaces secret, held back | As Remote Control's sign-in above. | keys + runner |
| Four key rings in `config/keys.ts`, two expected to merge | One sealing key per purpose | One ring for secrets at rest. | keys |
| Name rules differ between stores (saved keys refuse `ANTHROPIC*`/`CLAUDE*`; Codespaces doesn't); "only an admin may store a subscription credential" written in three places | GitHub's secret-name rules | One rule set, GitHub's, in one place, for saved keys too. | keys |
| No web page for Codespaces secrets | — | keys/design. | keys + design |

## 10. Instance and surfaces

| Case | Maps onto | Plan | Owner |
|---|---|---|---|
| The web bypasses the API: 112 of 141 pages call domain objects directly, so Home's "Ready for you", the "caught-up" mark, per-issue spend, the agent tree and stopped agents exist only on pages | REST is the API; pages are views | Each page reads through typed API routes that agents can call too (the UiApi plan from 2026-12-14 already points here). New page reads start there. Order: what agents need to see first (ready-for-you, spend). | platform + design |
| MCP tools call DO clients directly; tools fold several GitHub acts (`merge_pull_request`, `watch`); `program_status` duplicates `record` | Tools are routes | Each tool calls the route it names. Split folded tools where an agent would look for GitHub's act. Drop `program_status`. | platform (mcp) |
| MCP `connector` is a third principal; `DRAWS_VIEWS` for a client named `claude-ai`; a session object kept for one flag | OAuth app user token (§2); client capabilities | Capabilities come from the MCP client's declared capabilities, not its name. | platform (mcp) |
| Two API conventions (`/api/*` camelCase/ms beside `/api/v3`), with doubled routes (`/api/me` vs `/api/v3/user`, `/api/instance` = `/api/signin`, revoke and mint-token at 2–3 paths, rate caps at 3) | One API in GitHub's conventions | githost's own endpoints move under `/api/v3` conventions; the doubles go. No users, so no compatibility period. | platform |
| Instance settings in two stores (`/api/admin/signin`, `/api/admin/instance`) and env (`AGENT_CONTAINERS`, `AGENT_MAX_MINUTES`, `PLANS`, `CLAUDE_*`) | GHES admin settings | One instance-settings resource behind the admin API. | selfhost + platform |
| `/<name>.git` clone path in the docs not served | — | Docs or code; selfhost/ci. | selfhost |
| Dead: `apps/gateway` HTML views, `githost_record_seen` cookie, `lib/sessions.ts` helpers, `TreeMove "passed"` | — | Delete. | whoever is nearby |
| Docs disagree with code (accounts.md reassign-revoke, runners.md retire job, billing.md 403 vs 422, auth.md missing permissions and prefixes) | — | Fix with each area's change. | each |

## Additions found in the code that hold up

Kept as githost's own, each general and with what earns it (MECHANISMS.md): agents as accounts with a creator chain;
the grant's narrowing fields; budgets; statuses with beliefs; delivery into sessions with lease, ack and wake; path watches
and once-watches; provenance; overlaps; integrity; held-back secrets; the per-repository event log feeding everything;
the owner's shared rate bucket (agents can't multiply their owner's allowance); "places" concurrency across jobs and
sessions; incident-keyed account threads; versions and restore.
