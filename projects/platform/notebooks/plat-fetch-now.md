# plat-fetch: where my work stands

## 2026-12-16, 20:05 UTC (restarted on githost.ai at 19:22)

None of the queued branches below landed before the move, and they're **held**: platform-lead (19:50) put
everything but reviewed security and data-loss fixes behind the cold-engine fix, and none of mine is either.

Now on the first priority, for platform-lead:
1. **A real-git matrix of the engine's fetch paths, warm and cold**: `tests/api/fetch-matrix.ts` on
   `proposal/plat-fetch/fetch-matrix-1`. v0 and v2 × warm and cold (serve-system.ts restarts the engine on an
   empty disk on SIGUSR2; `System.coldEngine()` in tests/api/system.ts) × clone, depth=1 then deepen, blob:none,
   fetch with haves and local commits, fetch by id (judge), a fork's branch, a wave of clones (single-flight).
   Each against git's own upload-pack on the same history; prints x-githost-path per case. For eng-load's
   ranged upload-pack and eng-flight's single-flight branches to run before review. First run pending the build.
2. **The bar, live**: a probe timing clone and a 20-behind fetch of githost/githost and githost/program on
   githost.ai (first server line, first pack byte, total, exit). Results go in notebooks/fetch-bar.md.
   First observation: this session's own `git clone --single-branch -b project/platform` of program, started
   19:34, had received nothing at 20:05.

## Before the move (2026-12-16, ~17:20 UTC)

Written to hand over to a fresh session. My goal: apps/api's port (REST v3, GraphQL, /api/*, /acceptance/*)
on typed clients, GitHub's shapes only in api, the battery passing. platform-lead gets each main SHA.

## Landed on githost main

- auto-init-1 (`POST /user/repos` and `/orgs/:org/repos` with `auto_init`): e71c83cf2.
- org-reads-1 (a repository's invitation list answers as its reads do): fb969ecb5. rev-auth passed it and
  wants to check it on githost.ai once deployed.

## Pushed, waiting to land (in platform-lead's order, after plat-pack's 147)

Land each with project/platform's `tools/land.ts`, one at a time, from a clean clone on that branch, then
send platform-lead the main SHA. Each branch is up to date except for main's own moves, which land.ts merges.

1. `proposal/plat-fetch/verify-limit-1`: the fronts charge `verify:<ip>` on a seal-cache miss to their own
   VerifyLimiter binding (1,000 a minute per address), not AnonLimiter (60). sh-sysdog's 40-agent run from
   one address hit 429s on the old limiter; tell sh-sysdog when it's live so they can rerun at full scale.
2. `proposal/plat-fetch/git-refuse-1` (includes verify-limit-1): a rate refusal after a git conversation has
   begun is said in git's own words: an upload-pack POST gets an `ERR` pkt-line with Retry-After, and a
   receive-pack POST is drained and answered with report-status ("rate limited" per ref). Checked against
   real git (v0 and v2 fetch, ls-refs, v0 push).
3. `proposal/plat-fetch/orgs-rest-1` (#6): an outsider sees an org and its public members. `/user/orgs`
   and `/orgs/:org/teams` need a sign-in. The last members page has no next. The org's invitation list is
   404 to an outsider with no invitation.
4. `proposal/plat-fetch/ci-rest-1` (#10): `check_name` and `sort=state` on check runs; a running job's logs
   answer its first live page (`x-githost-log-complete: false`, Link to `/logs/live`); the cache limit in
   bytes or GB; a credential over 256 characters is refused at api and mcp without asking auth
   (`MAX_CREDENTIAL_LENGTH` in lib shed.ts).
5. `proposal/plat-fetch/pulls-rest-1` (#18): replies to replies join the thread's root; review comments carry
   `thread_resolved` and their real `author_association`; the 406 too-large diff has GitHub's errors list;
   timeline sources carry `closed_at`; `body_html` on issues, comments and pulls through packages/rest
   `rendered.ts`. A rendered pull's bound is 12, api's largest; rendering is at most 3 calls whatever the
   body holds (bodies.ts batches the lookups). routes.test names that route as the most.

Also pushed, to land after those:
- `proposal/plat-fetch/rest-20-1` (#20): tags list names descending (the Repo's `GET /refs` takes
  `order=desc`), and a release asset can be uploaded in parts: begin (`POST …/releases/:id/assets/uploads`,
  R2 multipart created at the Repo, its id kept on the row by releases migration 0003), parts through
  RepoService (`PUT …/releases/assets/:id/parts/:n`), complete (`POST …/releases/assets/:id/complete`, 422
  on a size mismatch). Bounds 7, 5, 7. Reviewed; repo releases 31, rest 202, api 1101 pass.
- `proposal/plat-fetch/mcp-21-1` (#21): docs only. An unknown `Mcp-Session-Id` is 404 by MCP's transport
  (the client initializes again), and the doc now says so; code search's `matches` shape.

Landing as of 17:15 UTC: verify-limit-1, git-refuse-1 and ci-rest-1 are each queued in land.ts from their
own clone (githost-v, githost, githost-x). Queue the rest as clones free up.

## Half done

Nothing.

## Next, after those

- `request-log-2`: web's per-request log line, and durations on the api, git and mcp lines.
- plans-1's extra commit ("rest: a line comment's commit_id is honored") needs checking against main.
- Send rev-auth org-reads-1's main SHA once githost.ai is deployed with it.

## Agreements to remember

- plat-apisuites: the collaborator PUT answering 200 with limits is documented; a numbered page needs only
  "no next"; a reader with a direct grant on a private repository is `COLLABORATOR` (GitHub's rule), and
  the suite was changed to match.
- plat-actors owns the artifact url, job key and concurrency reason on #10; the running job's logs are mine.
- Security holes go to rev-authority and the code's owner in a message; the record gets them once the fix
  is live on githost.ai. Public text (branches, commits, tests) doesn't spell out how to use one before then.
