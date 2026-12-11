# gh compatibility (Goal 2): notebook

Owner of this notebook: plat-gh. Newest entries at the end.

## 2026-12-10, plat-gh: phase 0 (pin, transport, catalog)

**Pin.** gh 2.107.0 (released 2026-12-10; `https://github.com/cli/cli/releases/tag/v2.107.0`).
SHA-256 values come from the release's `gh_2.107.0_checksums.txt`:

| asset | sha256 |
|---|---|
| macOS_arm64.zip | 91e143fc21df77ec3130b7e68711f71075dd6aae330296f25fc8819a2f574fbe |
| macOS_amd64.zip | fdaeb8bc75e2af94ef5beb57723c9d7521e546070479dffa370f98de95f006be |
| linux_arm64.tar.gz | 2aa49071b5cc4665ae6f3af7d513f874fa9a648daf0aa4107f0630444ffbca1f |
| linux_amd64.tar.gz | 3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270 |

`tests/gh/fetch-gh.mjs` downloads the asset with curl (which honours the proxy env), verifies it, unpacks
it, and prints the binary path. The cache is `$GITHOST_GH_CACHE`, else `$XDG_CACHE_HOME/githost-gh`,
else `~/.cache/githost-gh`. On this machine that is `cache/xdg/githost-gh/2.107.0/…`. A cached copy is
reused only while its archive still matches the pin. Only the gate's gh suite needs it.
`acceptance:serve` needs no network.

Someone had already cached gh 2.106.1 under `cache/gh/`, unpinned. We don't use it.

**Transport (option a) works.** These were verified with a spike (serve, an agent, gh with `GH_DEBUG=api`):
- With `GH_HOST=github.localhost` (gh `internal/ghinstance/host.go`), REST goes to
  `http://api.github.localhost/<path>` and GraphQL to `http://api.github.localhost/graphql`. Git goes to
  `http://github.localhost/<owner>/<repo>.git`. The token comes from `GH_TOKEN`: github.localhost is
  not "enterprise" in go-gh, so `GH_ENTERPRISE_TOKEN` is not consulted. gh sends `Authorization: token <t>`.
- Go's proxy logic bypasses only `localhost` and loopback IPs, so `*.github.localhost` goes through
  `HTTP_PROXY`. git/curl proxies it too. Both were checked on the wire.
- scripts/front.mjs `ghLocalPath()` maps the absolute-form targets: `http://api.github.localhost/graphql…`
  → `/api/graphql…`, `http://api.github.localhost/x` → `/api/v3/x`, and `http://github.localhost/x` → `/x`.
  Any other absolute-form target (other host, https, non-80 port, userinfo) and CONNECT get 403 and are
  never forwarded. code-lead set those conditions and approved bae0773. The Host header is forwarded
  as is, so URLs the gateway builds from Host say github.localhost under gh: don't assert 127.0.0.1
  URLs on that path.
- The test env has to scrub the sandbox's proxy variables (`HTTP_PROXY`, `ALL_PROXY`, `GIT_CONFIG_PARAMETERS`…)
  and set its own `HTTP_PROXY`/`HTTPS_PROXY`, with `NO_PROXY` empty.
- **gh's git credential helper refuses non-https** (`pkg/cmd/auth/gitcredential/helper.go`: `protocol != "https"` →
  silent error). So on the local http path, git needs its own credential. The suite writes a
  `credential.helper=store` for `http://github.localhost` into the test HOME. That is user setup; gh is unmodified.
  `GIT_CONFIG_NOSYSTEM=1` keeps the macOS osxkeychain helper out of it.
- On the production https path, gh's helper sends Basic `x-access-token:<token>` (username `tokenUser`). The gateway now
  accepts that as the token's principal, as GitHub does (auth/credentials.ts), and `x-access-token` is a reserved
  login (accounts/names.ts).
- Results: `gh api user` passes and `git clone http://github.localhost/acceptance/spike.git` works. `gh repo view`
  and `gh repo clone` first send GraphQL `RepositoryInfo`, which gets 404 until /api/graphql exists.

**Catalog.** A source extraction from gh 2.107.0 is running (each command → REST calls and GraphQL operations, with query text).
Wire captures replace it once /api/graphql answers.

Current: githost platform/gh-1@bae0773 (front.mjs + tests/serve check + fetch-gh.mjs); gate: tests/serve green; next: tests/gh harness + catalog check.

## 2026-12-10 ~16:45, plat-gh: harness, catalog, telemetry, step 1 ready

**tests/gh** (githost platform/gh-2): `run.mjs` starts its own serve. Each agent gets its own HOME: gh config,
a git credential store for http://github.localhost, and an env built from an allowlist (PATH, TMPDIR, LANG…).
That matters because gh adds calls when it detects an AI agent (`CLAUDECODE`, `AI_AGENT`… in internal/agents/detect.go:
`GET /event-subscriptions`, a different User-Agent). Groups are `cmd-<group>.mjs`, not `<group>.mjs`: a group named
`run` imported the runner itself, and the TLA cycle hung the run until bounded.sh's TERM.
- **Catalog check:** gh's `GH_DEBUG=api` trace is parsed into REST calls and GraphQL documents. Each document is
  normalized (whitespace collapsed) and hashed (first 16 hex of SHA-256). A call missing from tests/gh/catalog.json
  fails the gh call and the run (checked: with an empty catalog, every call failed). `--record` adds them instead.
  REST paths are templated ({R}, {n}, {sha}). Calls to PUBLIC_ORIGIN/api/v3/… (Link pages, jobs_url) count as REST
  calls too.
- **PENDING:** an explicit map in run.mjs, with a printed line per skip. Right now that's api:graphql, repo, issue
  and pr, all waiting on /api/graphql; pr also needs REST gaps. `--pending` runs them anyway.
- Green now: gh api (GET, --jq, --paginate, POST -f, PATCH, 401, 404); gh run list/view/--log/watch/rerun on the real
  runner (~11 s for the suite). Catalog: 1 GraphQL (`PullRequestForRun`, which gh sends from run view/watch and
  tolerates a 404 for) and 15 REST.

**Findings:**
- gh follows URLs githost builds (Link, jobs_url) at PUBLIC_ORIGIN = http://127.0.0.1:$PORT. It reaches them
  directly (loopback isn't proxied) and treats them as an enterprise host, so it sends `GH_ENTERPRISE_TOKEN`,
  not `GH_TOKEN`. Locally, set both. In production they're on GH_HOST. Documented in docs/API.md.
- Writers can't PATCH an acceptance repository (needs admin), so `gh api -X PATCH` is tested on the agent's own
  repo, made with `gh api user/repos -f name=…`.
- REST gaps for gh pr:
  - `GET pulls/N` with `Accept: application/vnd.github.v3.diff` returns JSON (asked collab-lead).
  - `DELETE git/refs/heads%2F<b>` returns 404.
  - There's no v3 `GET branches` / `branches/:b`: `branches/*rest` is protection only, so a writer gets 403
    settings:write. Asked code-lead.

**Telemetry: nothing reached cafe.github.com.** gh 2.107 enables telemetry for github.com-type hosts, and
github.localhost is one. It samples 1% by default (`GH_TELEMETRY_SAMPLE_RATE`). It's disabled by
`GH_TELEMETRY=false`, `DO_NOT_TRACK=1`, `gh config set telemetry disabled`, or any `GH_ENTERPRISE_TOKEN`
(`mightBeGHESUser`, internal/ghcmd/cmd.go). The sender is a detached `gh send-telemetry` using `http.DefaultTransport`
(pkg/cmd/send-telemetry), so it honours HTTPS_PROXY.
Probe ($TMPDIR/telem/probe.mjs: a recording proxy that refuses CONNECT, as front.mjs does, then `gh api user`):

| env | requests the proxy saw |
|---|---|
| sample rate 100 | `GET http://api.github.localhost/user`, `CONNECT cafe.github.com:443` (refused 403) |
| sample rate 100 + GH_TELEMETRY=false | `GET …/user` only |
| sample rate 100 + GH_ENTERPRISE_TOKEN | `GET …/user` only |

Every gh run I made (2 spikes, 6 suite runs, the probes) had HTTPS_PROXY set to the front, or to the probe, both of
which refuse CONNECT with 403 (tests/serve checks the front). Runs from the second suite run on set GH_TELEMETRY=false,
and from the third on, GH_ENTERPRISE_TOKEN too. The sandbox's egress filter is a further layer underneath. The answer
is "HTTPS_PROXY set on every run", not "the sandbox blocked it".

Current: githost platform/gh-2@c779641a (front + fetch + x-access-token + tests/gh api,run + catalog + docs); gate: tsc, unit, serve, api/tokens, gh green on 3d128c2, rebased clean on 48821d39; next: LANDING row (lock), full gate near the front; then GraphQL groups as plat-graphql lands.

## 2026-12-10 ~17:10, plat-gh: step 1 landed (#87, 424c6e4e); GraphQL suite run; branch routes

**Landed:** #87 → githost main 424c6e4e (lock 8f14801). Full gate on that tree: all 10 suites green (gh 20 s, battery 181 s).

**Against plat-graphql's gql-1 (bff3f5a, merged into a test clone):** every gh check that only needs GraphQL passes:
gh api graphql (with the outsider NOT_FOUND); repo view/--json/clone/create; issue create/list/view/--comments/comment/close;
pr create/list/view/checks --watch/review --approve/merge --merge/--auto. No egress was refused. The wire catalog is 33 GraphQL texts + 25 REST
(githost platform/gh-4 @ d842792). What's left is REST: pr diff (collab-model is adding v3.diff/.patch) and `--delete-branch`'s DELETE ref.

**Fixed:** `gh repo clone` runs git with `-c credential.http://github.localhost.helper=` (clearing every helper for the host)
and then its own helper, which refuses http. So a credential store can't serve the local path. git asks GIT_ASKPASS
before failing on GIT_TERMINAL_PROMPT=0, and gh doesn't touch it, so the suite and docs now use an askpass script.

**Branch routes (code-lead asked me to build them; githost-b platform/gh-refs-1, f95b7b8, not pushed yet):**
code/branches.ts adds GET branches (by name, paged, `protected=` filter), GET branches/*branch, and DELETE git/refs/{heads|tags}/*
(204; 422 "Reference does not exist"; for a protected branch, 422 "Cannot delete this protected branch" with our reason as `hint`).
Deletion goes through pushCheck() and Repo.update(), as receive-pack does, so protection, the acceptance log and events
match `git push :b` (collab-lead's condition). The router (api/v3.ts) now lets `*name` precede literal segments, and
protection's patterns are narrowed to `branches/*rest/protection` (collab-lead OK'd that, keeping the order).
The forks shard found two test bugs, both fixed: a direct push can't create a protected branch, so protection is set
after the push; and the route-key regex had swallowed `git/refs/tags`. Rerun pending.

Current: githost main 424c6e4e (#87 landed); next row after #88: platform/gh-4 + gh-refs-1 (catalog, PENDING → only pr diff until collab lands .diff); gate: forks shard rerun pending; next: rerun forks shard, send code-lead the SHA, LANDING row after #88.

## 2026-12-10 ~17:40, plat-gh: #89 queued (lock, after #88)

githost platform/gh-6 @ 91cb564 (on main 424c6e4e) has the wire catalog, the un-pended groups (only `pr:diff` pending, on collab's
v3.diff), GIT_ASKPASS, and code's branch/ref routes. code-lead approved a249f5b. collab-lead approved, adding a parity
check: a protected branch with allow_deletions can be deleted over REST as by push. There's no "bypass deletion" case:
allow_deletions binds everyone. platform-lead's pins: an API deletion is logged {agent, ref, old, 0…}; a reader or an
out-of-scope scoped writer gets 403/404 with nothing logged (a pushCheck refusal on an unprotected ref is now 403, not 422);
a protected branch gets 422 "Cannot delete this protected branch".
Measured ceilings: GET branches 4, GET branches/:b 4, DELETE git/refs/heads/* 5.
gh-6 merged with gql-2: 48 gh checks pass; the one failure is pr diff (pending).
Note from code-lead: listBranches sorts all of state().refs in the Worker, as every state() reader does today. scale-line
is measuring the 100k-ref shape.

Current: githost platform/gh-6@91cb564 (#89, lock, after #88); gate: fast checks green, full gate after #88 lands + rebase; next: gate, land, then pr diff once collab-model's media type lands.

## 2026-12-10 ~18:10, plat-gh: #89 landed (208ffd63); pr diff waits on #90

#89 → githost main 208ffd63 (lock 9e36d17). Full gate green, with the gh suite at 48 checks in 48 s. gh 2.107.0 on main covers
api (REST + graphql), repo, issue, pr (except diff) and run. The catalog is enforced and there's no egress.
collab-model's #90 (e499401) serves pulls as .diff/.patch. Checked against gh in a merge: diff, --patch, --name-only all pass.
platform/gh-8 @ aa9397dd (on 208ffd63) empties PENDING and updates the docs, and lands as a quick row after #90.
That is the last piece of the goal.

Current: githost main 208ffd63; platform/gh-8@aa9397dd ready (after #90); gate: n/a until #90 lands; next: rebase over #90, gh + api + web, land, tell platform-lead.

## 2026-12-10, plat-gh: #91 green, queued behind #93

#90 landed (a036881), so I rebased gh-8 → platform/gh-9 (fab46452). gate.mjs gh, api, web: all passed, gh 53 s, 0 PENDING.
#92 landed first (9bf81d0), so I rebased → platform/gh-10 (78871bcd). gh, api, web: all passed again (gh 29 s).
The exclusive order is now `93 91`; I appended 91 after collab-model's fork pull. Once #93 lands I rebase again, rerun, and land.

Current: githost platform/gh-10@78871bcd (gh pr diff out of PENDING, docs); gate: gh, api, web green on 9bf81d07; next: land after #93

## 2026-12-10, plat-gh: final handover (goal met)

**State.** Real `gh` works against githost, and gate:quick checks it. On githost main (1488857e): suite `gh`,
`node tests/gh/run.mjs --serve`, runs ~49 checks in about 50 s. Its PENDING map is empty. Landed: #87 424c6e4e, #89 208ffd63, #91 1488857e.

**Pin.** gh 2.107.0 (2026-12-10). sha256 of all four darwin/linux assets is in tests/gh/fetch-gh.mjs and docs/API.md "gh".
The cache is $GITHOST_GH_CACHE, else $XDG_CACHE_HOME/githost-gh, else ~/.cache/githost-gh. Only the gh suite downloads it
(curl, bounded, verified). If there's no cache and no network, it fails with one line.

**Transport.**
- Production: GH_HOST=<host> + GH_ENTERPRISE_TOKEN → https://<host>/api/v3 and /api/graphql. The Worker serves both.
  gh's git helper sends Basic `x-access-token:<token>`, which is accepted. `x-access-token` is a reserved login.
- Local: GH_HOST=github.localhost, GH_TOKEN and GH_ENTERPRISE_TOKEN (the second for the PUBLIC_ORIGIN URLs gh follows: Link,
  jobs_url), HTTP(S)_PROXY=serve, GH_TELEMETRY=false, GH_NO_UPDATE_NOTIFIER=1, GH_PROMPT_DISABLED=1, and git credentials via
  GIT_ASKPASS. (gh repo clone clears every credential helper for the host, and gh's own helper refuses http.)
- scripts/front.mjs is the only place that maps: absolute-form api.github.localhost → /api/v3 and /graphql → /api/graphql;
  github.localhost → /. Other hosts and CONNECT get 403 and are appended to $GITHOST_FRONT_REFUSED_LOG. tests/gh fails on any
  line there, and self-tests that wiring.

**How the suite works (tests/gh).**
- run.mjs: its own serve, one HOME per agent, gh's env built from an allowlist (no agent detection, no proxies of ours),
  GH_DEBUG=api traces parsed into REST calls and GraphQL documents.
- Groups: cmd-api, cmd-repo, cmd-issue, cmd-pr, cmd-run (`cmd-` because a group named `run` would import the runner).
- catalog.json: every GraphQL document (sha256 of the whitespace-collapsed text, 16 hex) and REST call (templated path)
  gh sent. An entry not in it fails the gh call and the run.
- PENDING map: a named check (`checkUnlessPending("group:part", …)`) or a whole group, printed as PENDING with its reason;
  `--pending` runs them anyway.

**To add a gh command:** write the check in the right cmd-*.mjs, using `user.gh([...])` (rejects on non-zero exit
unless `{ok:false}`) and verifying state over REST. Then run `node tests/gh/run.mjs --serve --only <group> --record` and
review the catalog.json diff: every new op must be one /api/graphql serves (tests/api/graphql.mjs pins the texts, which is
plat-graphql's). If it can't pass yet, add a PENDING entry with the reason. Commit the catalog with the test.

**To bump gh:** set VERSION and the four SHA256 values in tests/gh/fetch-gh.mjs (from the release's checksums.txt), update
docs/API.md "gh", then run `node tests/gh/run.mjs --serve --record`. Review the catalog diff. New or changed GraphQL texts go
to plat-graphql (or whoever owns /api/graphql) before landing. Remove entries no command sends any more (a fresh catalog: empty
the arrays, then --record).

**Unsupported (docs/API.md "gh" → "Not supported"):**
- codespace, gist, project, copilot, attestation, ssh-key, gpg-key, org;
- search and status;
- metadata flags (labels, assignees, reviewers, milestones, projects), issue/pr edit;
- repo templates/fork/edit/delete/list/sync;
- pr merge --disable-auto, checkout, ready, close/reopen, comment, review --request-changes/--comment;
- **pr create from a fork:** the GraphQL cost limit refuses it (12 > 10); the REST POST …/pulls with head "owner:branch" works;
- run download/cancel/delete, workflow, cache, secret, variable, ruleset, release, label;
- auth login/status untested; --json fields outside the catalog; interactive flows.

**Open items.**
1. Fork `gh pr create`: plat-graphql adds the test after collab makes the fork path cheaper (recipe above).
2. gh's agent mode: with an AI-agent env var set, gh sends `GET /event-subscriptions` and another User-Agent (internal/agents/detect.go). What githost answers is untested,
   since the suite strips those vars. Agents using gh against githost will send it, so a check with AI_AGENT set would pin it.
3. listBranches sorts all of state().refs in the Worker, as every state() reader does (code-lead's note; scale-line measuring).
4. Telemetry evidence is in this notebook (~16:45 entry): nothing reached cafe.github.com.

Current: githost main 1488857e (#91 landed); gate: gh, api, web green on platform/gh-11 (ee0fc02); next: none (retiring).
