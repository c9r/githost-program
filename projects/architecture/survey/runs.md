# Survey: runs, machines, liveness, secrets and automation

*Surveyed 2026-12-17 against githost `main` at 29f951fd7. Paths are relative to the githost clone. I read the code. I
checked the most surprising claims myself (no Remote Control exemption from sleep, codespace secrets never injected),
and three read-only passes gathered the rest with file:line citations. Where I'm unsure, I say so.*

Verdicts: `github`, `github-renamed`, `duplicate`, `per-case` and `addition`, as defined in BRIEF.md.

## 0. The shape in one paragraph

githost runs three kinds of work:
- **Actions workflow runs:** `.github/workflows`. Each job gets its own throwaway Container (`JobDomain`).
- **Agent sessions:** a Claude Code process, run either by `githostd` on a person's registered machine ("local" runner)
  or in a per-agent Cloudflare Container ("container" runner). Liveness is driven by the RunnerQueue DO, auth's `Session`,
  and the idle sweep in `githostd`.
- **Mods:** `.githost/register.ts` on the default branch. They run in a Worker Loader sandbox (`apps/hooks`) on
  pre-receive, on any webhook event, or on a schedule.

"Codespaces" exists today only as GitHub-shaped *secrets* plus devcontainer handling inside an agent's container. There
is no codespace resource (`/user/codespaces` create/list/stop is absent).

Five secret stores sit side by side:
- Actions secrets;
- Codespaces secrets;
- KeysDomain "saved keys";
- the `ClaudeKey` store;
- the `ClaudeLogin` store.

Two operator env credentials sit beside them: `CLAUDE_TOKEN` and `CLAUDE_LOGIN`.

---

## 1. Actions (CI)

Code: `apps/repo/src/ci/*`, `crates/workflow`, `crates/runner`, `apps/engine/src/{job-domain,runner-egress,runner-start}.ts`, `apps/api/src/rest/ci-*.ts`.

| Item | Where | What | GitHub | Verdict |
|---|---|---|---|---|
| Workflow runs, jobs, check suites/runs, statuses | `ci.ts:7,15` `CiStatus`/`CiConclusion`; tables `ci_runs`, `ci_checks`, `ci_suites`, `ci_statuses` | Run/job/check model with GitHub's status and conclusion sets verbatim | Actions runs/jobs, Checks API, commit statuses | `github` |
| Workflow state | `ci.ts:31` | `active`, `disabled_manually`, `disabled_inactivity`, `disabled_fork` (no `deleted`) | workflow `state` | `github` (subset) |
| Webhook events | `events/events.ts:65-79` | `runs.*`, `jobs.*`, `suites.completed`, `checks.*`, `statuses.created`, mapped to `workflow_run`/`workflow_job`/`check_run`/`check_suite`/`status` | same events | `github-renamed` internally, `github` on the wire. **`runs.approved` is "Ours"**: an extra `workflow_run` action. |
| Triggers | `ci-asks.ts:19-49`; `crates/workflow/src/filter.rs:161`; `ci-triggers.ts:170` | `push`, `pull_request(_target)`, `merge_group`, `workflow_dispatch`, `schedule`, `release`, `issues`, `issue_comment`. Others parse and never fire. | `on:` events | `github`, plus three githost-only `issues` types: `typed`, `untyped`, and `deleted`-as-file. `workflow_run`, reusable workflows and `environment:` are unsupported. |
| "Asks" in CI | `ci-asks.ts`, `ci_workflows.asks` | The `[event, types]` a workflow's `on:` lists, used to compute `unsupported_events`/`can_start` | none (fields are ours) | `addition`, small, general. The name collides with KeyAsk "asks" (§4). |
| Pull ref | `ci-dispatch-ops.ts:108` | Pull runs check out `refs/pull/<n>/head`, not `/merge`; `headRef` may be a githost "proposal" ref | `refs/pull/n/merge` | `github-renamed` (a behavior difference) |
| Runners / `runs-on` | `crates/workflow/src/runs_on.rs`; `runner-start.ts:16` | Hosted only: one Container per job. Accepts `ubuntu-*`, `linux`, `x64`, `githost`, and size labels `standard-1..4` (default `standard-2`). Refuses `self-hosted`, macOS, Windows, ARM and groups. | GitHub-hosted runners, larger runners (labels), self-hosted runners | `github-renamed`: `standard-N` sizes are ours where GitHub names larger runners by label. **No Actions self-hosted runners**: `/api/v3/user/runners` is the *agent* runner registry (§2). `RUNNER_ENVIRONMENT=self-hosted` is set inside hosted jobs (`crates/runner/src/job.rs:900`), which is odd. |
| Retired `RunnerDomain` | `apps/engine/src/runner-domain.ts` | Old per-dispatch DO that now answers 422 | none | dead code |
| GITHUB_TOKEN | `repo/mint.ts:98`; `claims.ts:106,174` | A signed claims seal `sub{kind:"job",…}` (not a `ghs_` string per the CI pass, though another pass lists `ghs_` as the CI job token kind, so unsure). Permissions capped to contents, issues, pull_requests, checks, actions, metadata. `statuses` maps to `checks`; `id-token`, `deployments` and `packages` are dropped. | `GITHUB_TOKEN`, `permissions:` | `github-renamed`. The format differs, and dropping `deployments`/`statuses` diverges from GitHub. |
| Runner credentials | `runner-start.ts:46` (`RUNNER_SECRET` HMAC, `x-githost-secret`); `report-claims.ts`; log/artifact/cache grants | Internal job-to-host credentials, injected at egress, never held by the container | `ACTIONS_RUNTIME_TOKEN` | `addition`, internal, justified by the Container egress model |
| Places | Tenant `places`, `place_waits`, `place_limits` (kind `'job'\|'session'`, default 20); `ci-pump-ops.ts:227` | Per-account concurrency for CI jobs **and agent sessions** | Actions concurrent-job limits (per plan) | `addition`, general: one mechanism for both kinds of run, which is good |
| Pump limits | `ci-pump-ops.ts:51-63` | 15 min silent, 6 h no machine, 10 min mute, then fail; 6 min after stop, cancelled | job timeouts | `addition`, internal |
| Agent cut-off | `repo/can.ts:415`; `ci-pump-ops.ts:269-288` | Unstarted jobs of a run started by a since-stopped, revoked or retired agent fail before getting secrets | none | `addition`. A case of "a credential's holder was revoked", applied to runs. General. |
| Concurrency, cancel, rerun, cron, artifacts, caches, logs, retention, step summary | `ci-concurrency-*`, `ci-cancel-ops`, `ci-rerun`, `ci-cron`, `ci-artifacts-*`, `ci-caches-*`, `ci-logs-*`, `ci_retention`, `ci_summaries` | As GitHub. Schedules are disabled after 60 idle days; the schedule actor is "whoever last pushed it". | same | `github` |
| `pull_request_target` hold | `ci_pull_target`, `ci-target-ops.ts`, internal `/ci/pull-target` | In public repositories, `pull_request_target` waits until an admin allows it. Web setting only, no REST. | none (GitHub runs it) | `addition`, a safety setting kept in code and on the web where a GitHub-shaped setting would live under `actions/permissions` |
| Job API rate limit | `ci_job_rates`, `ci-job-rate-ops.ts:12` | 1000/h per job token, plus write caps | GitHub's `GITHUB_TOKEN` rate limit (1000/h/repo) | `github` in spirit |
| CI minutes | `ci-charge-ops.ts`; Tenant `ci_charges`, `ci_notices` (80/100%); 403 `ci_minutes_limit` | Per-attempt minute charge | Actions billing / spending limit | `github-renamed`. **Shared with agent container minutes** (`containerAdmit`, `usage-ops.ts:497`; runner-queue `/ran`), so one allowance covers two kinds of run under the name "CI minutes". GitHub bills Codespaces compute separately from Actions. |
| Notifications | `ci-jobs-ops.ts:306-329` `ci_activity`; `run_approval` decision; usage notices | Failed-run notice to the actor; approval decision; quota notices | notification reason `ci_activity` | `github` (`ci_activity`); decision is `addition` (another area) |
| Actions secrets / variables | §4 | | | |
| githost-only CI routes | `…/actions/jobs/:id/summary`, `…/logs/live`, `…/commits/:ref/check-annotations`, `…/commits/:ref/rollup`, `…/actions/commit-states`; extra fields (`cancel_requested`, `approved_by`, `waitsFor`, `can_start`, `agent_owner`, plain-text secret PUT) | Reading conveniences | none | `addition`. Each is small, but they are worth listing against "least it can". The plain `{"value"}` secret PUT bypasses GitHub's sealed box. |

## 2. Agent sessions and machines

Code: `apps/repo/src/runner-queue/**`, `apps/auth/src/{session,stop,runner,usage,claude}`, `crates/githostd`, `apps/engine/src/{agent-*,container-*,door,stand-in}.ts`, `apps/mcp/src/tools/supervisor-tools.ts`.

| Item | Where | What | GitHub | Verdict |
|---|---|---|---|---|
| Agent session | auth `Session`, `SessionState`; RunnerQueue `sessions`; `/api/v3/users/:agent/sessions[...]` | One Claude Code conversation running for an agent on a runner | none. Nearest are a Codespace (a machine for a user) and the Copilot coding agent's "sessions". | `addition`, the core of what githost is for. A session is neither a workflow run nor a codespace, and is shaped like neither. |
| Session states | `packages/lib/src/inbound.ts:80` | `starting`, `running`, `asleep`, `stopping`, `ended` | Codespace `state`: `Available`, `Shutdown`, `Starting`, `ShuttingDown`, … | `github-renamed` if a session is held to be a codespace. Otherwise `addition`. |
| Runner kinds | `runner-queue.ts:22` `RUNNER_KINDS = ["local","container"]`; `CONTAINER_RUNNER` id `githost` (`auth/runner/runner-ops.ts:465-560` `pickRunner`) | `local` = a person's machine running `githostd`; `container` = a per-agent Cloudflare Container | self-hosted runner / Codespace machine | `github-renamed`. "Runner" is GitHub's word for an *Actions* runner, and here it means an agent machine. `/api/v3/user/runners` and `/orgs/:org/runners` take GitHub-like paths for a different resource. GitHub's org paths are `/orgs/{org}/actions/runners`, so no collision on the wire, but one word now names two things. |
| Runner registration | `ghn_` token (`auth/credential/credential.ts:13-31`); `githostd register` → `POST /api/v3/user/runners`; `githostd join`; `RunnerAllowed` (who may run here) | Registering a machine; allow-list of agents per runner | Runner registration token; runner groups | `github-renamed` |
| Runner protocol | `/api/runner/{jobs/take,jobs/:id/ack,report,ran,ended,sessions/:id/{state,token,transcript},claude,claude/used,claude-login[/lease],keys,keys/use}`; RunnerQueue `GET /channel` WS | Long-poll for jobs (50 s), reports every 60–300 s, online if heard within 3 min (`ONLINE_MS`) | Actions runner ↔ broker protocol (private) | `addition`, internal. The `claude*` routes are per-vendor (§5). |
| Job kinds (runner queue) | `runner-queue.ts:59` `start`, `wake`, `fresh`, `stop`, `retire`, `resume`, `remove`; githostd also handles `open` (`runner.rs:2573`), which has no server side here | Commands to a machine | Codespace start/stop | `addition`, internal |
| Enqueue refusals | `runner-queue.ts:179` | `revoked`, `wrong-owner`, `wrong-agent`, `jobs-full`, `sessions-full`, `busy`, `no-session`, `session-exists`, `ended`, `no-plugin` | none | `addition`, internal |
| Session ending causes | `auth/session/ending.ts:13-60` | 20 causes, including `claude-limit` and `claude-login` (vendor-named), `machine-minutes`, `disk-full`, `wake-refused`; each with `next` ∈ `restart\|fund\|wait\|none`, folded within 15 min | none | `addition`. Two causes are `per-case` (Claude): they are cases of "the model provider refused: rate limit" and "the provider credential is gone". |
| Harness | `auth/session/session.ts:34` `HARNESS = "claude-code"`; `crates/githostd/src/harness.rs` (`claude --bg`, `--resume`, `stop`, `respawn`, `agents --json`) | Sessions are Claude Code processes, and nothing else exists | none | `per-case` by construction: a single vendor hard-wired. A constant, not an enum, so a second harness would be a refactor. |
| Container defaults | `githostd/config.rs:160-163` | model `claude-opus-5-5`, effort `medium`, `permission_mode` `dontAsk` | none | `per-case`, settings in code |
| Devcontainer | `githostd/devcontainer.rs`; creation log at `/workspaces/.codespaces/.persistedshare/creation.log` | Applies `devcontainer.json` features and lifecycle commands inside an agent's container | Dev Containers spec / Codespaces | `github` (the convention that governs). Good. |
| Doors | `machine_door.rs` (:7703, `x-githost-door`, `/ls`, `/file`, `/tar`, `/shell` pty); `web_door.rs` (:7702, `ghb_` code → `ghw_` cookie, so the agent's browser is signed in as it); `login.internal` | Person-opens-machine; agent-signs-in-its-browser; Claude login door | `gh codespace ssh` / Codespaces web; none; none | machine door: `github-renamed` (codespace ssh/web), and its server side isn't in this tree. Web door: `addition`, general. Login door: `per-case` (§5). |
| Egress proxies | `apps/engine/src/agent-egress.ts` (`gateway.internal`: `/api/runner`, `/claude/v1/messages`, `/disk`), `door.ts`, `key-egress.ts`, `runner-egress.ts`, `egress.ts`, `reader-egress.ts`, `backup-egress.ts` | Each Container reaches out only through a proxy that adds the credential | none | `addition`. `door.ts` is the one general mechanism (one origin, an allow-list, one injected header). agent-egress has a hard-coded `/claude/` path: `per-case`. |
| Token kinds | `gha_` (session, 1 h), `ghw_` (agent web cookie), `ghb_` (browser code), `ghn_` (runner), `gee_` (engine egress), job claims | Credentials | GitHub: `ghp_`/`gho_`/`ghu_`/`ghs_`/`ghr_` | `github-renamed`. The prefixes follow GitHub's pattern with new letters. Belongs to the auth survey more than this one. |
| Machine minutes | runner-queue `/ran`, hourly; `AGENT_MAX_MINUTES` 1440 | Container agent time charged to the CI-minutes allowance | Codespaces compute billing | `duplicate`-ish: shares CI's allowance (see §1, "CI minutes") |
| Disk | `runner-queue/disk/disk-ops.ts` | Warnings at 15%/5% free | none | `addition` |
| Backup container | `backup-domain.ts` | Instance backups | none | `addition`, operator, out of scope |

## 3. Liveness: stop, suspend, sleep, wake

| Item | Where | What | GitHub | Verdict |
|---|---|---|---|---|
| **stop** (a session) | MCP `stop_agent`; `POST /api/v3/users/:agent/sessions/:id/stop`; auth `DELETE /session`; `STOP_BOUND_MS` 25 min | Push unpushed work and end the session; the agent stays usable | `POST /user/codespaces/{name}/stop` | `github-renamed` |
| **suspend** (the agent) | MCP `suspend_agent`; REST **`PUT /api/v3/users/:agent/stop`** (and `DELETE` = lift); auth `StopMark`, `StopRank = agent\|person\|owner` | Agent read-only everywhere (plus saving to `ended/`); can't start; only a person lifts a person's | `PUT /users/{u}/suspended` (Enterprise "suspend user") | **`github-renamed`, and the names conflict.** MCP calls it *suspend*, REST and the table call it *stop*, and "stop" also means ending one session. GitHub's own name is `suspended`. |
| lift suspension | MCP `lift_suspension`; `DELETE /api/v3/users/:agent/stop` | Clears `StopMark` | `DELETE /users/{u}/suspended` | `github-renamed` |
| retire | MCP `retire_agent`; `POST /api/v3/users/:agent/retire`; `boot/forget` keeps the folder 30 days if unpushed | Ends the agent for good, with an heir | delete user / org member removal | `addition` (heir, holdings handover) |
| renew | MCP `renew_agent`; `POST …/sessions/:id/renew` | A fresh session in the same folder, replacing the live one | none (nearest is a codespace rebuild) | `addition` |
| while-stopped | `apps/repo/src/while-stopped.ts` | Allow-list of routes a suspended agent may still call | none | `addition`, internal |
| Idle sleep (githostd) | `runner.rs:3895-3928`; `harness.rs:82-93` `may_sleep`; `WAITING_SECS` 30 min; `BEGIN_SECS` 600; `idle_sleep_secs` 300 local / 120 container (`GITHOSTD_IDLE_SECS`); `held_at_budget` | A quiet session is `claude stop`ped and becomes `asleep`. `sweep.rs` kills leftover processes. | Codespace `idle_timeout_minutes` (default 30, per user, `PATCH /user/codespaces/{name}`) | `github-renamed`. The timeout lives in daemon config and env, where GitHub keeps it as a per-user/per-codespace setting. |
| Container end | `engine/container-life.ts:32-73` (`IDLE_CHECKS` 5×60 s, `SPENT_MS` 30 min, `FINISH_MS` 10 min, `SILENT_MS` 20 min, `INACTIVE_MS` 10 min); githostd exits when nothing runs and no visit (`VISIT_IDLE` 10 min); `AGENT_MAX_MINUTES` 24 h; `MAX_CUTS` 3 auto re-wakes | The machine ends after its sessions sleep | Codespace shutdown / retention | `addition`. The constants are all in code. |
| Claude limit sleep | `runner.rs:1012-1045` (string-matches `rate_limit`, "hit your", "usage limit", "limit reached"); `LIMIT_WAIT_SECS` 3600; auth `MAX_WAIT_MS` 8 days; `LIMIT_RETRY_MS`, `LIMIT_WAITS_MAX` 24 | A session that hit the provider's limit sleeps until reset | none | `per-case` (Claude Code's output text). The general thing it is a case of: "asleep until a time" (`waitsUntil`), which is general. |
| Wake | `auth/session/session-ops.ts:3628-3720` wake-check; Inbound `githost-wake` queue; `ready_for_you` delivery untaken 1 min, then retries at 1/2/4/8/16 min; `POST …/sessions/:id/wake`; refusal whys `no-session`, `not-trusted`, `budget`, `running`, `waiting` | A notification or message wakes a sleeping agent, if its sender may | none | `addition`, the core and general. The sender rules (chain, owner, writer, or anyone for a direct message) are policy in code. `watch_done` has its own rule, a small per-kind case. |
| **Remote Control** | `runner-queue.ts:92-95,321-327` (`remote_control`, link regex `^https://claude.ai/code/…`); auth `RemoteControl` table, `Session.remoteControlUrl`; `runner.rs` ~30 branches (`ready_for_remote_control`, `stop_remote_control`, `remote_control_denies`, `let_go_of_login`); `harness.rs:398-410` `respawn`; `trust.rs consent_to_remote_control`; only `CLAUDE_LOGIN_PERSON` may turn it on (`session-ops.ts:459-483`) | Runs an agent's session on the operator's claude.ai login, so a person can talk to it from the Claude app | none (Anthropic's feature) | **`per-case` (vendor and channel)**. See the note below. |

**The Remote Control exemption from sleep, as the brief describes it, is not in the code now.** I checked `may_sleep`,
the idle tick (`runner.rs:3895-3928`), `sweep.rs`, `container-life.ts` and `container-domain.ts`. None looks at
`remote_control`. `git log -S remote_control` on `sweep.rs` and `container-life.ts` finds nothing, so either it never
landed or it was in a file I didn't trace. A Remote Control session sleeps like any other. What Remote Control does
special-case:
- **Wake:** `claude respawn` instead of resume, so the link survives.
- **Sign-in:** the operator's one shared claude.ai login is leased to one container at a time (5-minute lease,
  `claude_login.rs`, `ClaudeLogin*`). A session not under Remote Control never starts beside that login.
- **Spend:** counted afterwards from usage reports, not metered at the door, so "a turn can go past its budget".
- **Sandbox:** its own permission denies.
- **Settings:** its own login-lost behavior and an "only this one person" switch (`CLAUDE_LOGIN_PERSON` env).

It is a channel-specific branch running through the daemon, auth, the runner queue and MCP. The general thing it is a
case of is "a session a person can attach to live", which githost otherwise lacks.

## 4. Secrets and credentials (every store)

| Store | Where | Sealed to / opened by | Scope | Routes | Env name in the session/job | GitHub | Verdict |
|---|---|---|---|---|---|---|---|
| **Actions secrets** | `ci_secrets`, `ci_secrets_key`; `ci-secrets-ops.ts` | `DATA_KEYS` HKDF "githost ci secret v1" (same helper as webhook secrets); opened by the Repo DO at job start, never for forks | repo only (no org, env or Dependabot) | `/api/v3/repos/:o/:r/actions/secrets[...]`, plus plain `{"value"}` PUT | the secret's name, via `secrets.*` | Actions secrets | `github` (subset) |
| Actions variables | `ci_variables` | plaintext | repo | `/actions/variables` | `vars.*` | Actions variables | `github`. Readable by "the owner's agent" without a role: a small agent branch. |
| **Codespaces secrets** | `codespaces_secrets`, `codespaces_selected`, `codespaces_key` in the keys DO (`r<repo>` / `a<account>`); `apps/repo/src/codespaces`, `apps/auth/src/codespaces` | engine `KEYS_PUBLIC_KEYS`; context `codespace-secret <scope> <NAME>` | user, org, repo, with visibility `all\|private\|selected` | `/api/v3/{user,orgs/:org,repos/:o/:r}/codespaces/secrets[...]` | the secret's name, via `GITHOST_SECRET_ENV` (`githostd/secrets.rs`) into `CLAUDE_ENV_FILE`. Nothing calls `POST /codespaces/start` or sets `GITHOST_SECRET_ENV` (checked by grep), so **these secrets are stored but not yet delivered.** | Codespaces user/org/repo secrets | `github`, plus githost's `place` column. A non-null `place` sends the value through the key door instead of the environment. That is the KeysDomain mechanism grafted on: a `duplicate` of §4's saved keys. |
| Reserved codespace secret names | `auth/codespaces/codespaces-ops.ts:9-26`; `codespaces-repo-http.ts:7-29`; `githostd/secrets.rs:35-40` | — | — | — | `CLAUDE_CODE_OAUTH_TOKEN` and `REMOTE_CONTROL_CREDENTIALS_JSON` are admin-only (the latter only on one's own account) and refused at repo level. `GITHUB_*`, `GITHOST*`, `CLAUDE_ENV_FILE` and other `CLAUDE*` are reserved. The error points people to `ANTHROPIC_API_KEY`. | GitHub reserves `GITHUB_*` | `per-case` (Claude). `REMOTE_CONTROL_CREDENTIALS_JSON` is a name githost made up, against the principle. |
| **Saved keys (KeysDomain)** | `apps/repo/src/keys/*`; `keys_saved`, `keys_users`, `keys_workflows`, `keys_mirror`, `keys_used` (90 d), `keys_asks`, `keys_jobs`; Tenant `agent_keys` | engine `KEYS_PUBLIC_KEYS`; box bound to hosts and headers (`packages/lib/src/key-place.ts:367`); opened per request by `key-egress.ts`. A comment says `CLAUDE_KEYS` opens it "until they share a ring", while stand-ins derive from `KEYS_PRIVATE_KEYS`, so which ring actually opens it is unclear. | repo; given per agent (`keys_users`, with `until`, `may_pass_on`), to workflows, to the mirror | githost-only `/api/repos/:o/:r/keys/:name[/agents/:login\|/workflows\|/mirror]`, `/keys/asks[/:id]`; `/api/runner/keys[/use]` | a **stand-in** under the key's name (`agent-keys.ts:303`), plus CA env (`NODE_EXTRA_CA_CERTS` etc.). The real value is swapped in at the HTTPS proxy for allowed hosts only. | none. GitHub's place for this is Codespaces/Actions secrets. | **`duplicate`** of Codespaces secrets (for agents) and Actions secrets (for workflows, via `keys_workflows`; a same-named Actions secret wins and the key is "shadowed"). What it adds over them is real and general: never-in-env values released only to named hosts (`place`). Per the principle, that belongs as an attribute of a Codespaces/Actions secret, not a third store. The agent-scoped grants (`keys_users`) are also a second access model beside "visibility/selected repositories". |
| KeyAsk | `keys-asks-tell.ts:36,162`; `inbox/inbox.ts:65,110`; subject type `KeyAsk`, reason `key_ask`; `keys_asks`; URL `/<repo>/settings/keys/asks/<id>` | — | — | `/keys/asks` | — | none | **`per-case`**: a notification type for one request kind. The general thing it is a case of is an issue or comment mentioning the person ("please add a secret named X"). That is what PRINCIPLES.md says agents should use. |
| Claude refusal in saved keys | `keys-ops.ts:336-344` (`keys.ts:32` `CLAUDE_HOST`) | — | — | 422 `claude-key` | — | — | `per-case`: a saved key for `api.anthropic.com` is refused and sent to the Claude page |
| **ClaudeKey** | `apps/auth/src/claude/*`, table `ClaudeKey(accountId, box, kind 'key'\|'token')` | engine `CLAUDE_PUBLIC_KEYS`; opened by the engine with `CLAUDE_KEYS` on every model call (`agent-githost.ts spendOf`, `POST /api/runner/claude`) | user, org | githost-only `/api/v3/user/claude-key`, `/api/v3/orgs/:org/claude-key` | never in env. The session gets `ANTHROPIC_BASE_URL=<gateway>/claude` plus `apiKeyHelper "echo githost-adds-the-key"` or `CLAUDE_CODE_OAUTH_TOKEN="githost-adds-the-token"` (`GITHOST_CLAUDE=key\|token`), and the door injects `x-api-key`/`Authorization`. | none | **`duplicate` + `per-case`**. The vendor's key gets its own store, routes and page. PRINCIPLES.md (2026-12-17) already says this is a Codespaces secret named `ANTHROPIC_API_KEY`/`CLAUDE_CODE_OAUTH_TOKEN`. The *metering* it enables (the door reads `usage` from Messages API answers, `claude-usage.ts`) is what earns the door its place. That is general to "a metered model provider" and needn't be a store. |
| ClaudeLogin | auth `ClaudeLogin`, `ClaudeLoginBoot`; seeded from engine env `CLAUDE_LOGIN` at `CLAUDE_LOGIN_ACCOUNT`; `agent-login.ts`; `githostd/claude_login.rs` writes `~/.claude/.credentials.json`, 5-min lease | `CLAUDE_PUBLIC_KEYS` / `CLAUDE_KEYS` | one per instance (operator) | `/api/runner/claude-login[/lease]` | `~/.claude/.credentials.json` (Claude Code's own file) | none | **`per-case`** (Remote Control, one operator) |
| Operator credentials | engine env `CLAUDE_TOKEN`, `CLAUDE_TOKEN_ACCOUNT`; auth `AGENT_CONTAINERS` | — | instance | — | — | none | `per-case`: "the owner's Claude token pays for containers", a setting in env. `pickRunner` picks a container only if the owner has a ClaudeKey or is `CLAUDE_TOKEN_ACCOUNT`. |
| Session env hygiene | `githostd/session_env.rs`, `kit.rs:38-41`, `devcontainer.rs:127`, `secrets.rs:101-117`; `runner.rs:659` `CLAUDE_SIGN_IN = [ANTHROPIC_API_KEY, CLAUDE_CODE_OAUTH_TOKEN, ANTHROPIC_AUTH_TOKEN]` | — | — | — | Strips `ANTHROPIC_*` and `CLAUDE*` from kits, devcontainers and secrets. Sign-in names reach the agent only through `CLAUDE_ENV_FILE`. | Anthropic's env names | `github` (Anthropic's convention governs the names). The stripping is `per-case` but defensible. |
| Internal service secrets | `egress-auth.ts` (`GITHOST_ENGINE_SECRET`, `GITHOST_PROXY_KEY`, `gee_`), `RUNNER_SECRET`, `SERVICE_KEYS`, `DATA_KEYS`, `KEYS_*`, `CLAUDE_*` key rings | — | instance | — | — | — | `addition`, internal. **Four key rings** (`DATA_KEYS`, `SERVICE_KEYS`, `KEYS_*`, `CLAUDE_*`), and the code itself expects `KEYS_*` and `CLAUDE_*` to merge. |

**Where one secret can sit.** A person's Claude credential can live in five places today:
1. `ClaudeKey`;
2. a Codespaces secret `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` (stored, not yet delivered);
3. `ClaudeLogin`;
4. the operator's `CLAUDE_TOKEN`;
5. never a saved key: those refuse `api.anthropic.com`.

I found no precedence code between 1, 2 and 4. Any other API key can be a saved key, an Actions secret, and a Codespaces
secret with or without a `place`. Saved keys and Codespaces secrets live in the same DO but in separate tables, with no
name cross-check.

## 5. Claude / Anthropic-specific branches (consolidated)

All are `per-case` unless noted. The general mechanism each is a case of is in brackets.

1. `HARNESS = "claude-code"` constant; `harness.rs` is Claude-only. [a session's program]
2. ClaudeKey store and `/user/claude-key` routes. [Codespaces secret]
3. ClaudeLogin store, login door, lease, `REMOTE_CONTROL_CREDENTIALS_JSON`. [Codespaces secret + a lease]
4. Remote Control flag, link regex `claude.ai/code`, `RemoteControl` table, `CLAUDE_LOGIN_PERSON`. [live attach to a session]
5. agent-egress `/claude/v1/{messages,messages/count_tokens,models}`, `ANTHROPIC = https://api.anthropic.com`,
   `onlyToAnthropic`, `keyRefused` probing `/v1/models`. [a metered provider door]
6. `claude-usage.ts`, which reads Messages API `usage` as spend (the authoritative meter). [provider usage metering]
7. Ending causes `claude-limit` and `claude-login`; limit detection by matching Claude Code's text. [provider-refused / asleep-until]
8. `keys-ops.ts:336` refuses saved keys for `api.anthropic.com`. [none; this exists only because of item 2]
9. Reserved codespace secret names `CLAUDE_CODE_OAUTH_TOKEN` (site-admin only) and `CLAUDE*`.
10. `job-domain.ts:323`: the CI key door never intercepts `CLAUDE_API`.
11. Container defaults: model `claude-opus-5-5`, `dontAsk`; `GITHOST_CLAUDE=key|token`.
12. `CLAUDE_TOKEN_ACCOUNT` / `AGENT_CONTAINERS` gate container runners in `pickRunner`.

Not Claude-related, despite the scope list: `docs/api/push.md` is Web Push for notifications, not push hooks.

## 6. Mods (push hooks) vs Actions workflows vs GitHub pre-receive hooks

Code: `apps/repo/src/pushhooks/*` (named "push hooks" throughout the code and tables; "mods" in `docs/using/mods.md` and
`EventStanding`), `apps/hooks/*`, `apps/auth/src/session/mod-start-queue.ts`.

| Item | Where | What | GitHub | Verdict |
|---|---|---|---|---|
| Mod file | `.githost/register.ts` on the default branch; `.githost/config` `builtins:` | TypeScript `register(on)`. Each `on(event, matcher?, hook)` is one hook. Stripped by sucrase, run in a Worker Loader sandbox with no network or secrets. | Pre-receive hooks (GHES, admin-installed scripts); Actions workflows (`.github/workflows`) | `addition`, and partly `duplicate`. See below. |
| HookEvent | `apps/hooks/src/types.ts:21` | `pre-receive`, `schedule` (`hour\|day\|week`), or any webhook event or `event.action` | `pre-receive`; webhook events; `on: schedule` | `github` names for events |
| pre-receive verdict | `types.ts:224,351`; Outcome `pass\|refuse\|threw\|cut\|timeout\|skipped\|not-reached`; `-o githost.hooks=skip` (admin) | Synchronous pass/refuse, applied to every way a branch moves (push, API commit, merge, auto-merge, merge queue) | GHES pre-receive hooks; rulesets / branch protection | `addition`: pre-receive under GitHub's name, but repo-committed and judging API writes too, which GHES hooks don't. Earns its place: nothing else in GitHub runs repository code synchronously inside a push. |
| Event/schedule effects | `types.ts:394`: `notify{to,text,key}`, `comment{on,body}`, `start{agent?,goal,message}`; `EFFECT_CAPS` (50 recipients, 5 notices, 3 comments, 1 start); queue `githost-mod-start`; auth `ModStart`, `Session.cause` | Off-queue reactions to events, acting as whoever landed `register.ts` | Actions workflows on the same events (`issues`, `issue_comment`, `schedule`, …) | **`duplicate` of Actions workflows** for reacting to events and schedules. What earns it its place: it costs no runner or minutes, it's instant, and it can start an agent session. Actions can't start one, because a session isn't an Actions concept. PRINCIPLES.md ("The program writes its own workflows… with nothing to register") claims it on those grounds. The overlap with `on: schedule`/`on: issues` workflows is real, so githost now has two ways to write "when X, do Y". The `notify` effect is a third notification path besides mentions and watches. |
| Notifications | Inbox subject `Hook`, reason `hook` | A mod's `notify` | none | `addition`. A new notification type, where a comment mention would serve. |
| Standing `mod` | `events/events.ts:232` `EventStanding = writer\|limited\|stranger\|mod`; `ci_runs.standing` | A mod's own writes set off no further mods | none | `addition`, internal (loop guard) |
| Built-in hooks | `keep-comments` (`pushhooks.ts` BUILTIN) | githost-provided hook | none | `addition` |
| Routes | public `GET /api/v3/repos/:o/:r/push-hooks` (githost-only); internal `/push-hooks`, `/push-hooks/start-answer` | Listing a repo's registered hooks | `GET /repos/{o}/{r}/hooks` lists *webhooks* | `addition`. The path name sits next to GitHub's `hooks` (webhooks), which is confusing. |
| Claude Code plugin mod | `plugins/githost/hooks/register.ts` + `hooks.json` | A *Claude Code* plugin that shares only the `register(on)` shape. It handles `session.start`, `prompt.*`, `turn.*`, `tool.offer`, long-polls deliveries and meters budget per model request. | Claude Code plugin hooks (Anthropic's convention) | `github` in the sense that another tool's convention governs, and it is Claude-only by nature. **One word ("mod", `register.ts`) names two different things.** |
| "rules" | — | There is no "rules" concept in mods. "rule" hits are branch-protection rulesets and `decisions-rules.ts` (another area). | — | — |

## 7. Things the code doesn't have yet (said as missing)

- A Codespace resource (`/user/codespaces` create/list/start/stop) and the server side of the machine door and of
  `open` jobs.
- Delivery of Codespaces secrets into sessions (nothing calls `POST /codespaces/start`).
- Actions org and environment secrets, environments, `workflow_run`, reusable workflows, self-hosted Actions runners.
- A precedence rule among Claude credentials.

## 8. Uncertainties

- The GITHUB_TOKEN's wire format. One pass says it's a claims seal, another lists `ghs_` as the CI token prefix. Check
  `repo/mint.ts` and `auth/credential`.
- Which ring opens saved-key boxes (`KEYS_PRIVATE_KEYS` vs `CLAUDE_KEYS`).
- Whether a Remote Control sleep exemption ever existed in another file (e.g. web or MCP). I found none in daemon,
  engine or runner-queue code, or in their history.
- I did not read `pushhooks-judge.ts`/`pushhooks-landing.ts`, all of `ci-http.ts`, or `job.rs` line by line.
