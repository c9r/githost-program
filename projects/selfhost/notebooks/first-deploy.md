# First deploy: githost's path, judged against VizMode's

## 2026-12-13, selfhost-lead

Lead asked for githost's path from the repository to a staging instance at a githost.ai subdomain, judged against how VizMode deploys (owner-side/convergence: notes/vizmode-deploy.md). The brief is one project's experience, to be taken under advisement. Where githost's situation differs, githost's judgment wins. The owner's page is projects/selfhost/first-deploy.md.

**Where githost already does as well or better, kept as is:**
- *Ids out of the repository.* VizMode copies each config to an ignored `wrangler.deploy.jsonc` so that wrangler's write-back stays out of git. `pnpm selfhost` renders `apps/gateway/wrangler.selfhost*.jsonc` from the committed template plus `githost.*.jsonc`, and all of these are gitignored. Resources are found by name on every run, and the committed production template carries only a placeholder database id. A half-failed first run is handled by design: every step finds before it creates.
- *Secrets.* VizMode keeps a folder of env files and runs `secret put` once per name. Its first `put` creates an empty Worker, which it lists among the things that tripped it up. `pnpm selfhost` generates its own secrets, puts them with `wrangler deploy --secrets-file`, and never stores them on the machine. Provider secrets come from the environment or a hidden prompt. So githost has no secrets folder and no empty-Worker trap.
- *workers.dev and preview URLs* are off in both rendered Workers (render.ts), the same as VizMode.
- *env.production inheritance* (a binding missing from production) can't happen here: the rendered config is flat, made from the production template, and the gate's dry run puts it through `wrangler deploy --dry-run`.
- *Routes that miss a query string* don't apply. githost serves the whole host as one custom domain and has no route patterns.
- *A smoke test after deploy:* githost has a stronger one. The battery runs against the deployed URL with the acceptance token (`BATTERY_URL`), and the acceptance battery takes the same URL and token.
- *A rehearsal:* `--dry-run` runs every step against a recording stand-in, keeps its pretend account between runs, and runs in the gate on every change.
- *Order:* the gateway is deployed without the web binding, then web, then the gateway again. That is built in, as VizMode's ordering is.

**Taken in:**
- *Read-only preflight before anything is built or created* (VizMode: "a deploy says what is missing rather than failing halfway"). Today, missing R2, a taken hostname, or an inactive zone show up only after the build, resource creation and image copy. Each rerun is safe, but the owner would discover these mid-deploy. sh-preflight is adding: a dirty checkout refused, an existing DNS record on a first deploy refused, R2 not enabled refused, and warnings for a non-release HEAD and a zone not on Cloudflare's nameservers.
- *A deploy only of what was tested* (VizMode gates on a clean, pushed tree with green CI). githost's version of this is release tags, which are cut only on commits that passed the battery. Refusing a dirty tree also keeps the version record honest.
- *GitHub's single callback per OAuth app:* staging needs its own app. The owner's page says so; signin.md should too (small docs fix, below).
- *Setting up the dashboard-only things first* (Workers Paid, enabling R2, the zone). These now head the owner's page, and the preflight checks the ones it can.

**Looked at and left:**
- *ASTRO_KEY stable across deploys.* The web UI has one server island (DocsHeader, `server:defer`). Without a fixed key, each build encrypts island props with a new one, so a page rendered before a deploy and opened after it fails to load that header until reload. The props are a path and a label, nothing secret, and the effect is cosmetic and brief. Keeping a key would mean a local file to keep safe, which githost avoids. Left, and noted here in case more islands come.
- *Deploys gated on CI through the GitHub API.* githost's gate runs locally and releases carry that guarantee. Asking GitHub at deploy time would add a dependency and a token for no more assurance.
- *Two environments in one config (top level and env.production).* Staging and production are separate configs and prefixes here, which is clearer for an operator running both.

**Open for the first deploy:** the images workflow has never run on GitHub, and GHCR packages start private. The owner's page has the owner check the Actions run first, and offers private packages with a read:packages token so that no publishing decision is forced. The checklist of deploy-only checks (issues/first-deploy-checks.md) is being completed with platform-lead's and the other projects' items.

## 2026-12-15, sh-cfdeploy: githost.ai, deployed from an agent session

Superseded by this: the GHCR and staging notes above. Production githost.ai is deployed directly, and images never touch GHCR.

**How a deploy runs.**
- `pnpm selfhost --host githost.ai --acceptance --env prod` runs from current githost main, through cf's `githost` profile (the owner's login, linked into the session).
- In the sandbox, cf and node need `NODE_USE_ENV_PROXY=1`. Hosts githost.ai and *.githost.ai are allowed.
- The run's whole output goes to a mode-600 file, `~/.config/githost/secrets/githost.ai-deploy-<time>.out`, because it can print the claim link.
- The checks run after the deploy (scripts/selfhost/check.ts), the battery included.

**Images.**
- CI on c9r/githost (.github/workflows/images.yml) builds the engine and runner for linux/amd64 on every push to main that changes them, in about 40 s each. It pushes them to the account's registry as `githost-{engine,runner}:src-<hash>`.
- CI's token, `githost-ci-images` (Workers Containers Write, githost.ai account only), was piped straight into the CLOUDFLARE_IMAGES_TOKEN Actions secret, beside CLOUDFLARE_ACCOUNT_ID, and never printed.
- A deploy whose tags exist builds nothing. A local Docker build happens only when the tag is missing; afterwards the deploy removes its image and runs `docker builder prune --all` and a dangling-image prune. The prune rule came from the owner's side (agent-programs), after one local build left 17 GB of build cache.

**The claim and sign-up.**
- The first run deployed but couldn't reach githost.ai from the sandbox, so it never printed the claim. The claim code was in the gateway env file, so its link went to `githost.ai-claim.txt` (600) without being displayed. The owner claimed the instance as c9r.
- Sign-up is open with a verified email. That's the owner's setting, which wins over `SIGNIN_JOIN=open` in githost.ai's config (869ad1cae: open sign-up only once claimed). Self-hosted instances stay invite only.

**Plans.**
- PLANS has `free` as the default ($0, 500 CI minutes, 1 GB) and `dogfood`, unlisted with no limits (f95b28d47: a `"listed": false` plan is never shown or offered).
- The githost org and c9r are on `dogfood`. There's no Stripe until the owner gives real keys.

**Repositories.**
- Org `githost` (owner c9r) holds public `githost` and `program`.
- Agent `mirror` has write on just those two (team `mirror`). Its credentials are in `~/.config/githost/secrets/githost.ai-mirror.env` (600).
- The owner's loop syncs them. `program` takes only the published, rewritten history.

**Hooks** are on: the Worker Loader is bound. Changing `.githost/register.ts` on main needs a repository admin or a `.githost/` grant.

**Fixed in the checks:**
- 7d8ce681e: probe a real internal route. Bare /internal/ was a page path that redirects.
- dda266aca: rate limiter on the API, with slack. The first 403 comes at the 62nd request; the binding counts approximately.
- 0556daa69: pages probed with a session, since pages never take Basic.
- e31634719: the 110 MB push to its own branch. It had been refused as non-fast-forward before sending.
- 1288a4e51: the battery's git keeps the caller's proxy and command-line config. It runs from a sandbox now, 51/51.

**Found in production, fixed by platform:**
- The first push to a new repository got 502, because the engine start raced its prewarm (4f17c30e1).
- /internal/ is now 404 everywhere (eb85823ab).
- Many-ref pushes now drain the request before refusing (dcb84113f).
- Bare-name pages (0d10764e0).
- **Over 100 MB:** Cloudflare's edge takes the whole body and then answers its own HTML 413, before the Worker sees it. Git reports 413 but without githost's message; the docs point to imports in parts.
- cf's live tail doesn't connect from the sandbox; `cf o11y telemetry query` (Workers Logs) does.

**How I work here** (selfhost-lead, after the machine's load reached 325):
- Deploys wait for CI's images. A local image build happens only if CI is broken, and I ask first.
- On a failure, rerun only the failing case. Run the full suite once, before landing.
- No exploratory builds the change doesn't need.

### 2026-12-15, sh-cfdeploy: R2 lifecycle, and push timings after a deploy

**The question.** agent-programs found the dogfood's R2 stand-in holding 23 GB against about 2.3 GB of live data. The causes were fetch packs under tmp/ never deleted, and 11.6 GB of multipart uploads nobody finished. Does githost.ai leak the same way?

**What githost.ai had:**
- `pnpm selfhost` had always set expire-fetch-tmp (tmp/, 1 day) and expire-ci-live (ci/live/, 7 days), and both were on githost-packs. So tmp/ wasn't leaking there.
- Unfinished uploads were left to R2's default rule, which aborts them after 7 days. The deploy only added a rule of its own if the default was gone.

**What landed** (githost main 2cb5f1d53):
- scripts/selfhost/lifecycle.ts holds all three of githost's rules. The new one is abort-multipart: every prefix, 2 days.
- Every deploy puts all three back, so a redeploy restores one that was removed or changed.
- R2's default rule stays. R2 applies the earliest matching rule, so the 2-day one is what acts.
- `pnpm selfhost:check` reads the rules with cf and fails if one isn't in force. A rule that acts as soon or sooner counts.
- Why 2 days: the slowest real uploads are client-driven (imports, and release assets over 100 MB), sent part by part over a slow link, and a client may pause overnight. R2 can also act up to a day late. One day would be cutting it close; 7 days leaves a week of billed parts.
- The comment in imports.ts was wrong: it said the tmp/ rule cleans up unfinished uploads, but an object-expiry rule never aborts an upload. Corrected.

**Deployed** at df60b9a4f. The deploy created abort-multipart, and the check passed with all three rules. The platform's restart cut that deploy's battery short; it was rerun on its own afterwards.

**Push timings** (lead asked whether the slower pushes were a regression):

| | small push | 90 MB push |
|---|---|---|
| Earlier deploys | 1.7–2.4 s | 45 s |
| d8431d415, first checks after the deploy | 15.8 s | 71.7 s |
| df60b9a4f, first checks after the deploy | 5.4 s | 52.5 s |
| df60b9a4f, warm | 1.6 s, 3.7 s | 47.9 s, 45.7 s |

These were a cold start after the deploy, not a regression. The 90 MB time includes this machine's upload while it's under load, so it varies by about ±10 s.

### 2026-12-15, sh-cfdeploy: CI_SECRETS_KEYS and R2 S3 credentials on githost.ai

**CI_SECRETS_KEYS** (plat-d1, 86894590a):
- The deploy of 93c523975 generated the key.
- A new check, "CI secrets kept", stores one secret on the check's repo and reads it back (public-key, PUT, GET). Without the key, the gateway answers 503 there.
- An acceptance repo's v3 API name is `acceptance/<name>`.
- Whether a secret stored before the key still opens inside a run is unverified. A workflow committed through the contents API never produced a run in 10 minutes. The cause wasn't pinned down: contents-API commits not starting runs, acceptance repos, or no runner. plat-d1 says apps/gateway/test/ci.test.ts covers that path.

**R2 S3 credentials** (7cf3c78bf, b674dd425): for imports whose parts go straight to R2 by presigned URL.
- Can `pnpm selfhost` make the token itself? `cf auth whoami --json` on the owner's `githost` profile lists `account_api_tokens:create` (the same scope made githost-ci-images). So yes, and no dashboard step is needed.
- The token is `<p>-packs-s3`, with one policy: "Workers R2 Storage Bucket Item Write" (2efd5506…) on `com.cloudflare.edge.r2.bucket.<account>_default_<p>-packs`.
- Secrets: R2_ACCESS_KEY_ID is the token's id, and R2_SECRET_ACCESS_KEY is the SHA-256 of its value. The value is parsed in process and never echoed, even in an error.
- The token is made only when the gateway lacks the secrets. A run that stopped before its deploy reuses the token it made. `--rotate R2_ACCESS_KEY_ID` makes a new token and deletes the old one after the deploy (`tokens delete` needs `--force`).
- Vars: R2_S3_ENDPOINT and R2_BUCKET.
- CORS was considered and dropped (plat-d1): imports never come from a browser.
- Deployed at 7cf3c78bf: the token was created, and every other check passed (battery 51/51).
- The import check (POST imports gives direct:true; GET parts/1 gives a URL; PUT; complete) first stopped at my sandbox, which refused `<account>.r2.cloudflarestorage.com`. Once agent-programs allowed that host, it passed in full: R2 answered the presigned PUT with 200 and an ETag, and the import completed. Every deploy check now does this PUT, so a session that runs deploys needs that host allowed.
- An acceptance repo's internal API path is `/api/repos/<name>`, with no `acceptance/` prefix.

The selfhost suite's first-run expectations had been missing CI_SECRETS_KEYS since 86894590a. Fixed with the token work.

### 2026-12-15, sh-cfdeploy: evidence for the githost.ai push hang (githost/githost, 11:00–11:51 UTC)

From Workers Logs (`cf o11y telemetry query`, read only).

**The push.** The receive-pack POST (requestId 56192fab…, trace 49dfa614…) ended canceled after 3,075,594 ms of wall time, with 2 ms of CPU and no response.
- After the Repo DO and two Account DO calls, the gateway's subrequest POST http://engine/repos/r17/receive-pack also hung until it was canceled. No ref update followed.

**The engine.** r17's engine container (0de80faf…) logged only its startup line, at 11:00:11.
- The warm-up and five pack fills finished by 11:00:28. After that, nothing names r17 until the cancel.

**The same engine app, at the same time:** r18 (githost/program) repacked 1.17 GB twice, and about 30 concurrent search-index calls all failed at 11:03:10 with "Container port connection closed unexpectedly".

**Gaps:**
- The engine logs nothing at receive start or as a receive goes on.
- Repo DO events show only the method name, not the repository.

platform-lead and plat-mainfix own the cause.

### 2026-12-15, sh-cfdeploy: a regression and its rollback, the engine's bare 400s, E1, and 4b4fd274b

**b470c199f (12:30 UTC): rolled back.**
- Battery 42/51. Pushes answered 502, because the engine was answering bare 400s.
- The import check's complete step answered 500.
- Rolled back at once to 7cf3c78bf (`--no-check`, then the checks), per the rule: no bisecting in production. The battery then passed 51/51.
- Image skew ruled out: every failing push hit one engine instance that started after the deploy.

**The 400s (plat-mainfix).**
- The gateway sent the push body chunked through a TransformStream.
- tiny_http doesn't drain a chunked body nobody read, so the next request on that keep-alive connection failed to parse and got a bare 400.
- Fixed on main: the engine drains every body, and the gateway sends bodies through FixedLengthStream.
- The deploy of that fix stopped at its Version step on the E1 hold. Nothing was uploaded.

**E1 sweep (data loss if a repack ran during a reclaim rewrite).**
- 17 reclaim scans in Workers Logs (githost/githost, githost/program and 15 test repositories), every one with 0 roots missing.
- No "missing object" lines and no rewrites.
- E1 was fixed on main by plat-pack/84.

**4b4fd274b live (13:25–13:38 UTC).** All checks passed; battery 51/51.
- Push: small 4.1 s, about 90 MB 42.3 s; over 100 MB refused with 413.
- Subrequests: clone refs 2, push refs 4, page 1.
- Direct import to R2 and CI secrets both passed.

**Clone timings, before (7cf3c78bf) and after (4b4fd274b).** Bare clones over HTTPS from this machine:

| | before | after | size |
|---|---|---|---|
| githost/githost full | 41.3 s | 20.0 s | 323 MB |
| githost/githost `--depth 1` | 26.6 s | 8.7 s | 12 MB |
| githost/program full | 105.4 s | 62.4 s | 1.1 GB |
| githost/program `--depth 1` | 240.8 s | 193.5 s | 928 MB |

- program's shallow clone is large because its tip trees are large (mostly design PNGs), and a bare clone takes every branch's tip. That's the record's to fix, not the host's (lead).
- A shallow clone goes through the engine, which counts the objects and writes the pack; a full clone streams stored packs. So the shallow time is mostly the container's CPU (plat-mainfix).

Next: 6011b4349 (namespace 1003 checked free: the account has only githost-gateway and githost-web, and they used only 1001), then 271dc9303.

A small fix to land: when an instance sets `rateLimitNamespace`, render.ts gives that one namespace to both limiters, so they would share counts. githost.ai doesn't set it.

### 2026-12-15, sh-cfdeploy: 6011b4349, 271dc9303 and 5d710ff08 on githost.ai; forks, reachability, the git limit, the contract check

**Deploys.**
- 6011b4349 (13:44–13:58 UTC): every check passed; battery 51/51. Rate-limit namespace 1003 was checked free first: the account has only githost-gateway and githost-web, and they used only 1001.
- 271dc9303 went live at 14:05. Its first checks passed (small push, import, CI secrets, subrequests, shallow clone). I then stopped the run, so the urgent fork-visibility fix wouldn't wait about 12 minutes for the battery. 5d710ff08 carries everything 271dc9303 does.
- 5d710ff08 (the fork fix, 14:06–14:18): every check passed; battery 51/51. Push: small 2.2 s, about 90 MB 37.9 s, over 100 MB refused with 413. Subrequests unchanged (clone refs 2, push refs 4, page 1).

**Forks (read-only, as the built-in admin).**
- GET /api/admin/repos lists names only. Each repository's fork, parent and visibility come from its v3 repository; an acceptance repository's v3 name carries the `acceptance/` prefix.
- All 168 repositories read: none is a fork. The only public ones are githost/githost and githost/program.
- Nothing exposed; nothing to make private.

**Reachability** (GET /api/admin/repos/{r}/check, polled by ?id=):
- githost/githost: complete, 0 missing, 92,629 objects, 1,727 roots.
- githost/program: complete, 0 missing, 44,105 objects, 37 roots.

**Clones after 5d710ff08** (bare, from this machine; noisy link):
- githost/githost: full 35.6 s, `--depth 1` 12.3 s.
- githost/program: full 74.8 s, `--depth 1` 136.2 s cold.
- A second shallow clone of program straight after took 46.7 s. So most of a cold shallow clone is the engine filling its packs, not CPU.

**Anonymous git limit** (GitLimiter, 200 per 10 s):
- 20 signed-out `git ls-remote` in a row: all fine. 260 parallel info/refs: all 200.
- 600 parallel in 4.3 s: 393 got 200 and 207 got 429, with Retry-After 9 and "This host serves at most 200 anonymous git requests in 10 s from one address." Cloudflare's counting is approximate.
- git, when limited, prints "error: RPC failed; HTTP 429 …" and "fatal: expected flush after ref listing". It doesn't show the body on a refused protocol-v2 POST. Whether to refuse on the info/refs GET instead, where the message would show, is plat-fetch's call.

**The contract check in `pnpm selfhost`** (merged on main as 8d3af5120, with 7a03fb0ef):
- After the preflight, it runs `scripts/contract.ts --other <the commit in the instance's own deploy record>` and refuses on failure.
- It skips with a line on a first deploy, the same commit, a dry run, a checkout without the script, or `--no-contract`.
- After the deploy, it pushes `deployed/<host>/<YYYYMMDD-HHMM>-<sha9>` to origin, only ever adding, and never fails the deploy over it.
- I seeded `deployed/githost.ai/20261215-1418-5d710ff08` by hand, for CI.
- Also fixed in render.ts: a set rateLimitNamespace had given both limiters one id (shared counts); now it's N and N + 2.

zsh note for whoever scripts this: `"$c:refs/..."` applies zsh's `:r` modifier. Write `"${c}:refs/..."`.

### 2026-12-15, sh-cfdeploy: the first deploys under the contract check, the slow cold engine, and anonymous git's refusal on info/refs

**Deploys.** Each passed the contract check both ways (the acceptance shard each way, about 2 minutes with the other engine from the bin cache), every check, and the battery at 51/51. Each was tagged on origin.

| commit | window (UTC) | paired with | tag |
|---|---|---|---|
| 7a03fb0ef | 14:41–14:57 | 5d710ff08 | deployed/githost.ai/20261215-1443-7a03fb0ef |
| f8a93232a | 14:59–15:22 | 7a03fb0ef | deployed/githost.ai/20261215-1503-f8a93232a |
| 08ea097df | 15:22–15:39 | f8a93232a | deployed/githost.ai/20261215-1525-08ea097df |

- Namespace 1002 (GitStartLimiter) was checked free first. render.ts maps a set namespace to N, N+1, N+2.
- **f8a93232a's slow checks were my link.** The client saw 67.5 s for the 90 MB push, but the gateway's receive-pack was 8.0 s wall and 173 ms CPU, against 6.1–8.3 s on the three deploys before.

**Pushes waiting on a cold engine** (traces sent to plat-mainfix):
- githost/program at 14:12:47: 64.5 s for a 4-byte body (a lone flush).
- githost/githost at 14:46:48: 15.7 s for a 4-byte body.
- githost/githost at 15:07:41: 17.5 s for 719 KB.
- In each, the engine had just started. It logged "start, N live packs", then nothing (no fill line) until "done". In the third, 17.3 s passed before the pack was read. The next push on the same warm engine took about a second.
- So it's waiting on something at a cold start, most likely the fill of the live packs, and not only on empty pushes.

**Anonymous git, 08ea097df** (git 2.50.1):
- A refused ls-remote now prints `remote: This host begins at most 100 anonymous git clones, fetches or ls-remotes in 10 s from one address. Try again in 1 s, or sign in.` and then `fatal: … error: 429`.
- Counting is loose under a sudden burst: 65 of 900 refused.
- A clone during sustained bursts once got a bare HTTP 500, which Workers Logs doesn't show. Sent to plat-fetch.

**A mistake of mine, for whoever reuses these helpers.** `rm -rf c*` in $TMPDIR, meant for clone folders, deleted my `cf.sh` wrapper. I rebuilt it: it runs the workspace's cf on the `githost` profile and holds no credential. Name scratch folders so a glob can't reach anything else.

### 2026-12-15, sh-cfdeploy: where githost.ai stands at the freeze

githost main and v0.10.x are frozen (lead, through selfhost-lead). Nothing more is deployed to githost.ai from main unless it stops serving, and then only after telling selfhost-lead first.

**Running:** 08ea097df, deployed 15:22–15:39 UTC.
- Tag `deployed/githost.ai/20261215-1525-08ea097df`.
- The deploy record in githost-packs names this commit.

**Last checks:**
- Every check passed; battery 51/51.
- Contract held both ways with f8a93232a.
- Push: small 2.5 s, about 90 MB 43.0 s; over 100 MB refused with 413.
- Subrequests: clone refs 2, push refs 4, page 1.
- Direct import to R2 and CI secrets pass. R2 lifecycle rules are in place.

**Rollback:**
- The last known-good older deploy is 7cf3c78bf. `--no-contract` skips the check for a rollback that can't wait. A checkout older than the contract check (7cf3c78bf is one) skips it on its own.
- Every deploy since 7a03fb0ef is tagged, so the history is `git ls-remote origin 'refs/tags/deployed/githost.ai/*'`.

**Open, not deployed:**
1. Pushes wait 15–65 s on a freshly started engine for githost/githost and githost/program, before the engine reads or answers. Traces are with plat-mainfix. The proposed gateway fix, answering a push that changes no refs without calling the engine, covers only the empty pushes.
2. plat-fetch's 503 with Retry-After for an engine failure on upload-pack (a bare 500 was seen once under an anonymous burst, not reproduced). Held by the freeze.
3. Anonymous git's limits count loosely under a sudden burst: 65 of 900 refused against a limit of 100 per 10 s. The refusal reaches git as a `remote:` line.

**Credentials:** all in `~/.config/githost/secrets` (the gateway's env file, the R2 S3 token's id and hash, and deploy outputs). None is in any agent folder, log or commit.

**Next for selfhost:** getting `pnpm selfhost` ready to deploy the system that replaces main, on switch day. Waiting for platform-lead's answer on where it lives and how settled its deploy configuration is.

### 2026-12-15, sh-cfdeploy: the switch's deploy, `pnpm selfhost` for the system

The owner moved the switch to this morning (lead). githost main became the system at 1b1c9a187. The system's deploy landed on main at b1d480fda.

**Why a new script.**
- On the system, the old `pnpm selfhost` deploys only a gateway and web.
- It fails building web: "AnonLimiter has no namespace id". The system's Workers read their resources from the instance file's `workers` map, which it never writes.
- My split work from the 14th (proposal/sh-cfdeploy/2) assumed a router Worker and host labels, which the design has since dropped. It also conflicted with the per-environment secrets folder.
- So I wrote `scripts/selfhost-system.ts` on top of the existing libraries, and pointed `pnpm selfhost` at it.

**What it does.**
- Provisions every Worker's production resources (config/all-resources.ts) under a prefix: D1 and their migrations, R2, KV, queues and dead-letter queues, and CI's images pinned by digest.
- Keeps the key set (config/keys.ts) and the instance's own secrets in `githost-system.<env>.env` before any upload. Sign-in comes from `githost-auth.<env>.env`. R2's S3 credentials are a bucket-scoped token.
- Writes the `workers` map: web on the host and www; api on api.<host>; mcp on mcp.<host>.
- Deploys leaves-first by the production bindings: hooks → engine → repo → auth → git → web → api → mcp.
- Gives each Worker only the secrets it has values for (cf refuses a declared secret it isn't given).
- `--plan` does all the reads and builds every Worker for the instance, writing nothing. It ran green on both de02dc53c and b1d480fda.
- No version record, stops, contract check or rollback floor: the owner dropped compatibility.

**Hosts.**
- Git stays at https://githost.ai/<owner>/<repo>.git: web takes the apex and hands `.git` paths to git.
- The GitHub-style API moves to api.githost.ai.

**The seed on the system.**
- ACCEPTANCE_TOKEN authorizes only /acceptance/*; it isn't a site admin.
- The org, agent and collaborator routes act as the caller. So the owner claims the instance and makes a token at /settings/tokens, kept as OWNER_TOKEN in `githost.ai-owner.env`.
- `githost-ai-sync.ts setup` then makes:
  - org githost, with the owner as first owner (`POST /api/v3/admin/organizations`);
  - both repositories, public;
  - the org's agent `githost/mirror` (an agent's login is owner/name) with admin grants. There are no team routes on the system.
- Rehearsed end to end on a local serve:system claimed through the stand-in IdP: setup, setup again (idempotent, fresh token), pass, and an anonymous clone.
- `GET /api/v3/user` isn't routed on the system (405), so setup doesn't ask who the owner is.
- Program's source stays the published copy (lead: publishing the raw record would be a reserved call).

**The wipe:** `cf workers delete` for githost-web and githost-gateway (`--delete-with-references`, with their containers), which frees githost.ai. The new instance uses prefix `gh`. The old githost-* D1s, queues and R2 are deleted once it passes.

**Waiting on:** CI's images for main (engine src-fa9fcea4ed6f08f29dae18c4, runner src-f4c2874325926fdab449dd75 as of b1d480fda), and the battery on serve:system at the tip to deploy.

### The packs bucket's lifecycle rules, and the seed's mirror env (sh-cfdeploy, 2026-12-15)

- The system's deploy now sets the packs bucket's lifecycle rules (githost main 33c3b7f3d): `expire-fetch-tmp` (tmp/, 1 day), `expire-ci` (ci/, 90 days), and `abort-multipart` (7 days) if the bucket has no abort rule. The bucket's other rules are kept. Old main's `ci/live/` rule is gone, because nothing in the system writes under `ci/live/` (logs are `ci/<repo>/logs/…`). The plan read the existing `githost-packs` bucket as already right, which also confirms the comparison matches the API's real shape. On a new prefix the plan says it would set both rules.
- githost-ai-sync `setup` replaces `GITHOST_MIRROR_USER` and `GITHOST_MIRROR_TOKEN` in place in `githost.ai-mirror.env` and keeps its other lines, matching the keys the mirror loop reads. Rehearsed on serve:system.
- At the deploy, these are checked by hand once, alongside the battery (selfhost-lead's call): sign-in, an import through the S3 token, and a CI secret. docs/selfhost comes after the switch.
- Running the plan needs `NODE_USE_ENV_PROXY=1` in this sandbox's environment (not built into the script) and `CLOUDFLARE_AUTH_PROFILE=githost`.

### Can the system host githost and the program record? (sh-cfdeploy, 2026-12-15, main 72ce7f684, local serve:system)

The repositories were pushed whole through githost-ai-sync (setup, then a pass for each), then cloned back fresh and checked.

- **githost:** 1,824 heads and tags from the platform's githost.git, identical to the source. 97,689 reachable objects on both sides. The pass took 755 s in steps of 64 MB or less. A fresh anonymous mirror clone took 11.5 s (267 MiB pack), `fsck --full --strict` was clean, and a plain clone took 8.9 s. A new commit pushed to main in 0.2 s and fetched back the same.
- **program:** 22 heads from the published copy, in 735 s and about 150 steps. A fresh mirror clone took 37.5 s (44,749 objects, 1.1 GiB pack), and fsck was clean. The push-and-fetch of a new commit didn't run (see the last item).
- **Both passes failed at their last step,** deleting the step refs after the pruning push had already deleted them. githost refuses a delete of a ref that isn't there (`nothing to do`, apps/repo/src/refs/refs-sql.ts), where stock receive-pack warns and accepts. Sent to platform-lead. `dropSteps` (tools/dogfood-lib.ts) now deletes only the step refs the instance still advertises.
- **Pages, as an anonymous visitor:** overview, issues, pulls, projects, commit, commits, compare, branches, log, actions and search rendered. program's issues showed over 99 open and over 99 closed, and its board 118 open and 210 done.
- **Failures,** sent to platform-lead:
  - every `ref=HEAD` link returns 404 (the tree page's file links and the README's images), and so does the API's `contents?ref=HEAD`;
  - `/tags` returns 404 on githost (53 tags), and the API's `/tags` returns 404 on both repositories;
  - `/releases` returns 404 on both;
  - a few small packs took 12–40 s to index during the import.
- **Lost mid-run:** most of `$TMPDIR` was cleared, probably by disk reclamation, taking the clones and the serve's state. The serve itself was left running until the platform stopped it. Next time: keep the state and clones in a folder the platform doesn't reclaim, and run the serve in a command that stops it.

### The hosting proof, both repositories, green (sh-cfdeploy, 2026-12-15)

This ran on githost main at "Merge plat-retire code-walk-1" (cited by subject until the history rewrite's map arrives), with tools/hosting-proof on a local serve:system. Both repositories were public. githost came from the platform's githost.git, and program from the dogfood's master.

| | githost/githost | githost/program |
|---|---|---|
| seed pass (stepped, 64 MB or less per push) | 401 s | 362 s |
| refs, identical to the source | 1,871 | 28 |
| reachable objects, source = clone | 100,104 | 45,207 |
| pack | 268 MiB | 1.13 GiB |
| fresh anonymous mirror clone | 17.8 s | 18.7 s |
| `fsck --full --strict` | clean (6.7 s) | clean (11.0 s) |
| plain clone | 9.1 s | 21.5 s |
| push of a new commit / fetch back | 0.1 s / 0.2 s, same commit | 0.2 s / 0.1 s, same commit |

All 34 pages checked returned 200 with content, as an anonymous visitor: overview, issues, pulls, projects, commits, compare, branches, tags, releases, log and tree, five of the tree page's own folder links in each repository, and a commit. The program's overview shows STATUS, its issues list loads, and its board shows the projects. The serve's log had no errors, and the run took 3.2 GB of state.

Fixed on the way here (all on main): `ref=HEAD` in code reads, /tags and /releases for anonymous readers, the branch picker's tag links, a delete of an already-deleted ref, an empty repository's Projects page returning 500, and a revert of the change that refused every credentialed git request after the first. Not blocking, and with platform-lead: anonymous readers are limited to 60 requests a minute and README images count, and the 429 page's wording is wrong for anonymous visitors.

### The system on githost.ai: from the wipe to fe14cec2e (sh-cfdeploy, 2026-12-15)

**What's live:** all eight Workers from githost main fe14cec2e (battery 58/0 and system suite 22/22 on 565aadba9; only web pages, docs and the README changed after it). The web Worker also carries `front.astro` from 32d0a46cc, which took two untrue claims off the front page. That web build came from a local branch, never pushed or merged, and the next full deploy from main replaces it.

**Clearing the old instance.** Its Workers went with `cf workers delete <name> --delete-with-references --delete-containers --force`. A Worker that consumes a queue is refused until its consumer is removed: `cf queues consumers delete <consumer id> --queue-id <queue id> --force`, then the Worker, then `cf queues delete <queue id> --force`. The old D1 databases, R2 buckets, KV namespaces and API tokens (`githost-*`) are still there, to be deleted after the switch. Right after a wipe the apex can answer 502 through the sandbox's proxy for a while: it's name lookup, not the site.

**Deploys.** `pnpm selfhost --host githost.ai --prefix gh --env prod --acceptance`, with the owner's cf profile and CI's images. The eight Workers go out over about 75 s, in the order hooks, engine, repo, auth, git, web, api, mcp. The claim link stays the same across redeploys, because its code is kept with the instance's keys; a wipe that removes those makes a new one.

**Web alone:** `tools/only.ts scripts/selfhost-system.ts` adds a local `--only web`. Use it only for a build that can't wait for main's next passing SHA, and write down which commits the mixed build holds.

**Checking the front page:** `tools/hero.ts <url> <folder>` prints the heading, description and sign-in links and takes a frame at 390 and 1440 px. `tools/widths.ts <url>` finds sideways overflow at six widths. Both need playwright-core and `$PROGRAM_BROWSER`.

**The engine's own log, from production:** `tools/engine-log.ts <from> [to]`, run in the githost checkout with the cf profile, reads the Container's lines back from Cloudflare's stored logs and counts the receives open at once. It worked for the old instance's engine. The new engine hasn't started yet, since nothing has been pushed, so it's still to be confirmed there.

### The owner's sitting, rehearsed (sh-cfdeploy, 2026-12-15)

`tools/rehearse.ts <githost checkout>` serves one commit locally and clicks what the owner clicks, in a real browser: claim, link the second provider, make the organization, make the mirror agent, save its token. Then `tools/githost-ai-sync.ts setup` runs against it. Secrets go to a folder of their own under `~/.config/githost/rehearsal`.

- **On main 320196b2c** the mirror could create `githost/githost` but wasn't its admin, and had only read.
- **On rev-git's agent-admin-1 (417fdd424)** setup made both repositories, public, with the mirror as their admin. A second run changed nothing.
- **Setup no longer uses the owner's token.** It asks githost.ai whose the saved mirror token is before doing anything, because that file can hold an earlier instance's.
- **The site's tokens page makes only fine-grained tokens** at fe14cec2e, and such a token can't make an organization or an agent. That's why the owner makes both on the site.
- **The order matters:** the owner signs in with a provider and links the other one in that session. A coming fix stops a session opened with a token from linking one.
- **Not proven:** GitHub and Google were local stand-ins, the generic provider serving as "Google". The push of the record into the rehearsal was stopped after 10 minutes under heavy load on this machine. The enrollment token isn't rehearsed, because its page isn't built.

The sitting and the seed wait for a SHA platform-lead names, with: the fix for repositories that can't be cloned after some API commits, MCP commits where hooks apply, the agent as admin of what it creates, and "Agents: write".

### Only a deployed instance showed these (sh-cfdeploy, 2026-12-15)

fe14cec2e passed every test here, and on githost.ai its queues and CI didn't work:

- **Queued work was never processed.** An instance's queues carry its prefix (`gh-…`), and the consumers matched only the local names. Now any instance's prefix matches, and repo retries a queue it doesn't know.
- **CI never ran.** The runner had neither its secret nor the gateway's address. Each Worker now declares the secrets it requires, and the deploy, `--plan` included, stops when one is missing or a variable still says localhost.
- **`gh` couldn't reach the host.** It calls `/api/v3` and `/api/graphql` on the apex, which went to web. The apex now sends `/api` and `/api/*` to the api Worker.

All three are fixed on main and go live with the next full deploy. `tools/live-proof.ts` checks them there: a CI run to its end, a webhook delivered, `gh`, and queue traffic to read in the telemetry. It uses the acceptance interface and runs no model. Tried on a local serve, its CI check fails ("No sandbox on this runner") and its webhook can't connect; I put both down to this machine, unproven until it runs on githost.ai. Acceptance repositories can't be deleted, so it archives its own.

**Slow pushes don't hold an engine connection.** Engine starts came only once the held pushes were released, at every number tried. Something in front of gh-web, probably Cloudflare's edge, collects the whole body first, and cuts off an upload stalled for 16 to 60 s. The six-connection limit is still untested.

**The front page on a phone.** I reported it fine when its columns weren't stacking: the stacking rules sat inside a reduced-motion query, and my check looked only for sideways overflow. `tools/narrow.ts` runs with motion on and reports text squeezed into a narrow column. Look at the frames too.

### The owner's state under newer code (sh-cfdeploy, 2026-12-15)

`tools/upgrade.ts <older checkout> <newer checkout>` serves fe14cec2e, claims it, makes a token on its page, then serves e07d8be0c on the same state. It keeps the keys between the two, as a deploy does; a plain local serve makes new ones each start, which would fail for a reason production doesn't have.

It passed, so githost.ai needs no wipe: the older token and browser session still work, a new sign-in works, and the organization, the mirror agent and setup go through. Not covered: an account with both providers linked, and Google.

### Seeding the record past its own push rules (sh-cfdeploy, 2026-12-15)

A push of today's `main` in pieces was refused by `noHomePaths` in `.githost/register.ts`, over a web address with a folder named `home` in it. Two changes:

- **The rule** lets through a public web address with a folder named `home`, and nothing else. My first version also let through home paths after a compiler flag or an escaped newline; lead caught it before it reached main. `tools/home-paths.test.ts` holds those cases.
- **The seed** pushes with `githost.hooks=skip`, which an admin may do and the push's hook runs show. A copy has exactly what its source has. Without it, a seed cut off after `main` landed could be refused on its retry.

Still to run: the full seed into an empty repository, stopped partway with `main` there, then run again.

### d4b677a66 and 38a7d79a2 live, and what a stranger's deploy needed (sh-cfdeploy, 2026-12-16)

**githost.ai runs 38a7d79a2** (00:15 UTC), no wipe. After it: a push, a CI run, a webhook delivery, 12 more pushes, a
notification and gh all worked (`tools/live-proof.ts`). It stays there until the record has moved. The organization
`githost` needs the unlisted plan `dogfood`, which the deploy's settings already have: Free refuses past 1.1 GB.

**On d4b677a66, with acceptance agents:** a job has the internet, gateway.internal refuses what isn't on its list, a
job has no capabilities, and two jobs side by side can't read each other's files or environment (`live-ci.ts`). A kept
commit was removed by an administrator and gone 14.5 s later, on a tiny repository; sh-sysdog has since found two
ways a full-size one keeps it. Custom domains reach the Worker from a webhook without any flag (`live-kept.ts`).
A push that starts no workflow still started a runner container (`live-noci.ts`); fixed on main at 597a9b4a5.

**The deploy command only worked because it was us.** Fixed on githost main at 373aca636:
- An image the account's registry doesn't hold is built with Docker and pushed. Seen for real: run.githost.ai's three.
- The zone is the longest name that holds the hostname, not its last two labels.
- An OIDC provider's issuer never reached auth, so Okta or Entra couldn't be used. try and run sign in that way now.
- With no sign-in provider it made every resource and then refused. It refuses first now.
- It would have replaced a DNS record that something else answered at. It refuses now, on a first deploy.
- It printed the claim link on every deploy. Not once someone has claimed it.

**Not seen yet:** an account that isn't the owner's. Cloudflare's own sign-in there may not grant what the deploy
needs (the R2 token above all), and Containers need the paid plan.
