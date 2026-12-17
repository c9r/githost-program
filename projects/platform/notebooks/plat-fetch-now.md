# plat-fetch: where my work stands

## 2026-12-16, 23:15 UTC

**The bar** (fetch-bar.md has every row; tools/live-fetch-probe.ts takes `--clones N` and keeps each
operation's `x-githost-path` and the engine's `remote: githost engine …` line):
- githost/program on c13244227, after lead's rewrite: a whole clone streams its first byte in about 0.5 s when
  its cover (base and rest) is ready, and in 3–10 s from the engine in the gap. Before the rewrite, 82–125 s.
- githost/githost: every whole clone was refused at plan time (a 4.3 GiB estimate for a 491 MiB clone).
  plat-d1's unrefuse removed the refusal (main c63eaed91); probe githost/githost again once it's deployed. That
  deploy should also carry plat-pack's 162, which takes refs/pull/* out of the rest: program's clone should
  fall from 1.22 GiB to about 284 MiB.
- Next: probe after that deploy, and program again in a gap after a rewrite or a rest gone stale (sh-sysdog
  watches r24's `packs:` lines and says when).

**Landed on githost main tonight:** the fetch matrix (be9a56fa5); and cut-before-pack-1, a pack cut short says so in git's words (47f5e556b).
**program's tools:** land.ts settles a tests/parity conflict whose two sides differ only in `file.ext:NNNN`
numbers (79dd22312, platform-lead's call).

**My branches on githost** (deleted tonight: the 83 already contained in main, and 11 whose work main does
another way, or for the retired gateway):
- held behind the cold-engine work: ci-rest-1, git-refuse-1, mcp-21-1 (docs only), orgs-rest-1, pulls-rest-1,
  rest-20-1 (#20's tag order and multipart assets), forks-mine-1 (#20's forker's private fork: a fork records
  who made it, and a private fork is listed to its owner and its maker).
- to sort: git-busy-1 (a busy or overloaded Repo answers git 503 with Retry-After rather than 500; main
  doesn't do this yet, and it's worth landing after cold-engine) and gh-rest-1 (78 files of parity polish,
  probably superseded; check before deleting).
- the 11 deleted for superseded work (githost keeps old commits fetchable by SHA until 2027-03-16). The
  gateway's: d1-direct-2 3898fa285787a3d6d8a8e0fa19892ea69aa2222d, d1-direct-3
  08cc56411db8f7c142884e59b7c2e80590409c24, engine-busy-main-1 b2f5ac114048274447a33ca28c72800d89c741a9,
  fork-shape-main-1 b831bc79b37ec3f02bed01b574cc0da40d3f2348. On main, written another way: pull-diff-1
  a72dee321dead1fcfd8be3f13c68ba69f8f919d5, repo-events-1 8c5914944516a5a7da71000e64245b1f8a8dac9d, repo-teams-1
  6a8b046039d07db796f8cd96490908167645ef91, strangers-1 3b496a694665b9d0af68451486df37830a4f8b58, verify-shed-1
  0fddcd3a7ff74310bea643a14ca5faeee8919bd5. Their patches in main: release-parity-1
  a604a9a35f3f39dda9ba046a15b5b1d53d6e2cd0, rest-parity-1 04bffcd3280268cac80d3d950cb307294a301a29.

## 2026-12-16, 20:05 UTC (restarted on githost.ai at 19:22)

None of the queued branches below landed before the move, and they're **held**: platform-lead (19:50) put
everything but reviewed security and data-loss fixes behind the cold-engine fix, and none of mine is either.

Now on the first priority, for platform-lead:
1. **A real-git fetch matrix, warm and cold**: landed on githost main as be9a56fa5. Run
   `node tests/api/fetch-matrix.ts --serve [--warm|--cold] [--only <text>] [--wave <n>]`. It covers v0 and v2, on a
   warm engine and a cold one (serve-system.ts restarts the engine on an empty disk on SIGUSR2;
   `System.coldEngine()`). The cases: a whole clone, a single-branch clone, a clone after a force-push, depth=1
   then deepen, blob:none, a fetch with haves and the client's own commits, a fetch by id (judge), a fork's branch,
   and waves of 6 (stream, and engine on a repository just force-pushed: single-flight). Each is compared with
   git's own upload-pack, and each line names the path that served it. 40/40 pass on main and on
   eng-load/stored-fill (23e9a9157). Finding: a `--single-branch` clone takes the stream path and gets every
   branch's objects. That's allowed when a ref reaches them (platform-lead: acceptable for the first byte;
   plat-pack to say whether cover-base can serve the base alone).
2. **The bar, live**: notebooks/fetch-bar.md, measured with tools/live-fetch-probe.ts after each deploy
   (platform-lead's ask, 20:05: a Workers-only deploy, then the engine image). Baseline cee5a0e25: githost's
   clone 563 s to the first byte; a fetch 20 behind 4.3 s. Commits to program through MCP time out tonight
   yet usually apply: read the file back before retrying.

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
