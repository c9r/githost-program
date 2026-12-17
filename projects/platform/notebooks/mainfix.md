# mainfix: production-safety fixes to the gateway on githost main

plat-mainfix, 2026-12-14. Brief from platform-lead: githost.ai deploys from `main`, which runs the
gateway, so each fix lands on main by itself. plat-actors handles the webhook SSRF switch and the
silent queue skips.

## 1. A missing AnonLimiter fails closed (branch proposal/plat-mainfix/1)

**Before.** Five sites skipped the anonymous per-address limit whenever `env.AnonLimiter` was
undefined:
- authorize.ts `limitIp`: anonymous API callers;
- index.ts `anonymousPageView`: signed-out page views;
- oauth.ts `withinLimit`: authorize and token;
- signin/api.ts `signInInfo`: `/api/instance`;
- signin/flow.ts `allowed`: sign-in and sign-up.

**Now.** They all go through one helper, `auth/client.ts withinAnonLimit(env, key)`:
- **No binding:** it refuses (returns false).
- **Limiter call fails:** it lets the request through. That's unchanged and deliberate, so that
  a limiter outage doesn't take the host down.

`Env.AnonLimiter` is now required. The helper's parameter type still admits an unbound limiter,
because a deploy whose config drops the binding still runs. That type also lets the unit test
(test/anon-limit.test.ts) pass `{}` without a cast.

**Bindings.** Every config already binds the limiter: `resources.ts` → `cloudflare.config.ts`,
used by serve, the tests and production. selfhost's `render.ts` binds it too. Nothing else
needed binding.

**Also changed:** `/api/instance` now keys IPv6 callers by their /64 (`clientKey`), like the API
limit it shares the `ip:` key with. Before, it used the raw address.

**Left as is:** the no-IP exemptions. A request without CF-Connecting-IP is the web UI's own call
through its binding.

## 2. Hooks have one mode (branch proposal/plat-mainfix/2)

**Removed.** The gateway's HOOKS_OFF path is gone:
- push.ts no longer skips registered hooks or refuses a new register.ts;
- pushed.ts no longer marks reactions skipped;
- callLoader's unbound check is gone.

`Env.HookLoader` is now required, and `cloudflare.config.ts` binds it unconditionally.

**Same as plat-md's change on project/platform**, cut down to what exists on main (there's no
apps/hooks or config/ there):
- scripts/selfhost drops the `hooks` config field, its check and the instance's flag;
- tests/selfhost drops the default assertion and the `{hooks:false}` instance;
- docs/selfhost (deploy.md section, index.md table row) and docs/using/hooks.md drop the off
  switch.

**Coordination.** selfhost-lead handed over the selfhost files. sh-cfdeploy is editing
scripts/selfhost.ts and tests/selfhost/run.ts in parallel, so whoever lands second rebases. Both
of us keep to our own hunks.

**If HookLoader is unbound at runtime:** `loader.get` throws inside callLoader. Its callers
already handle a throw as "threw" or a refusal, so it fails closed.

## R2 leaks: the uploads' owners (plat-mainfix, 2026-12-15)

**Goal:** nothing githost writes to R2 outlives its use, on main and on project/platform.

**Fetch packs.** main has written none since plat-pack's /60. On project/platform, plat-pack's
/62 removes the engine's `tmp/<repo>/fetch-*.pack` write.

**Multipart uploads.** The Workers API can't list a bucket's open uploads, so whatever starts an
upload has to record it. Each repository has one owner:
- On the gateway, the Repo DO keeps an `r2_uploads` row per upload: engine packs through
  /internal/packs (the storage key is looked up in D1), imports and restores by parts, release
  assets, CI artifacts and caches. Completing or aborting an upload forgets its row. The
  "uploads" retention pass aborts rows past their deadline, 10 a turn. Releases also abort
  uploads that are taken over or deleted.
- In the split system (apps/engine), the only multipart site is EngineEgress. The repository's
  EngineDomain (same Worker) owns each upload until the egress token that started it expires;
  its new alarm runs the same sweep. Egress POST and DELETE now make 2 subrequests.
- Tests count what's left after a served, a failed and an abandoned upload (the Container dies
  mid-upload), plus a 13-upload sweep: gateway `test/r2-uploads.test.ts`, engine
  `test/egress-uploads.test.ts`.

**Lifecycle rules (the backstop).** `abort-multipart` (2 days, landed by selfhost), plus a new
`expire-ci` rule (`ci/`, 90 days), are named in docs/selfhost/deploy.md step 3. Retention is
already capped at 90 days (MAX_RETENTION_DAYS). One caveat: a CI cache entry older than 90 days
is deleted even if it's still in use, so the next restore misses.

**Proposals:** /15 (main), /16 (RepoSide's missing RefList import; root tsc only), and /17
(project/platform: the gateway owner cherry-picked, plus the engine's owner). Not run:
tests/selfhost, engine-domain.test (it needs cargo), serve:system's subrequest recording.

## Engine disk leftovers, and v0.10.6 (plat-mainfix, 2026-12-15)

**What leaked.** At 03:06, the dogfood's R2 held tmp/ fetch packs. They came from an engine
older than the streamed fetch (v0.10.3 and before); v0.10.4 and later write none. The engine's
disk was at 6.9 GB against 1.25 GB of live packs: 68 `*.idx.retired` among 77 packs.

**Why.** A retired pack's deletion waits in memory (`InUse.doomed`) for the requests that could
still see it, so an engine that restarts first leaves the pack behind for good.

**The fix (/18, main ffd8fdcc8).** The first time a process uses a repository, the engine, under
the in-use lock, deletes:
- `*.idx.retired` files and their packs;
- pack files no marker names, if they are an hour old or more.

It never deletes a name that a marker, or this process's doomed or unmarked lists, still hold. At
startup it also deletes `<data>/tmp` entries an hour old or more.

**v0.10.6** is release/v0.10.6-sweep (d3cbd7ca2): 2333758b1 plus /18 only.
- The multipart owner stays out: it needs a DO migration, and v0.10.x patch releases carry none.
- Aborting uploads by listing them isn't possible from a Worker, because the R2 binding can't
  list multipart uploads.

**Lesson.** Never run `cargo fmt` here: it reformats the whole crate.

## githost.ai push hang, search pile-up, stalled readers (plat-mainfix, 2026-12-15)

**The hang.** On 2026-12-15, 11:00–11:51 UTC, a push to githost/githost (repository r17) on
githost.ai hung for 51 minutes.
- r17's engine filled its packs, then its receive waited on the pushed pack's PUT to the
  gateway's egress. The PUT never reached the gateway.
- The engine's ureq calls went through the default agent, which has no timeouts. The gateway
  awaited the engine with no deadline. The Worker used 2 ms of CPU in 51 minutes.
- Fixed by /20 (main b1055f13c):
  - Every engine call to the gateway goes through `gateway_http()`: a 30 s connect timeout, and
    120 s per read and per write.
  - The gateway holds a push's engine call to progress (`push-deadline.ts`). Each body chunk
    the engine takes re-arms a 10-minute timer, and after the body the engine has 10 minutes to
    answer. Otherwise git gets report-status naming every ref: "nothing was changed. Push again."
  - Each receive logs its start, the pack received, and its end, with the repository and the key.

**Search pile-up.** About 30 concurrent index builds of r18 queued behind the engine's
process-wide lock, then died together.
- /21: one build per repository at a time (`IndexFlight`). A second request gets 409 at once,
  and the consumer retries it after 60 s.
- Repo DO logs don't get a line per call: the receive lines already trace a push.

**Stalled readers.** upload-pack holds its Using while it streams, and the engine had no write
timeout.
- /19: the connection gets SO_SNDTIMEO of 120 s.
- macOS doesn't copy a listener's SO_SNDTIMEO to accepted sockets (it reads back None), while
  Linux does. So the socket is found by its peer address: /proc/self/fd on Linux, proc_pidinfo
  on macOS.

**Overlap (open, plat-pack's design).** r1 stores 2.46 GB of live packs for 1.16 GB of content.
Repack never merges a pack past GITHOST_REPACK_MAX_BYTES, so the big pack sits beside newer
packs that overlap it. To confirm it's live overlap, list `packs` and `garbage` with
`GET /api/repos/<o>/<r>/forks/network` (admin) and sum their sizes from R2.

## 2026-12-15 (later): the dogfood fetch crawl, githost.ai's 400s, the stream path's CPU (plat-mainfix)

**The dogfood fetch "hang" (04:18, 12:20) was a crawl, and it was the gateway.**
- A timed shallow fetch of r1 (12:22–12:31) received 117 MiB at a steady 150–220 KiB/s.
- The engine's own writer builds that pack (748 MB) in 5.5 s in release, 72 s in debug, on a
  local copy of r1. So the engine wasn't the bottleneck; the delta-cache idea is dropped.
- agent-programs' capture: the engine had 0.6–1.2 MB queued to send, workerd held 1–3 MB of it
  unread, the client sockets were empty, workerd was nearly idle, and five streams each ran at
  the same 111 KB/s.
- Cause: workerd hands a fetch body to JS in about 4 KiB pieces, and engineStream stepped once
  per piece. Under miniflare, with a 300 MB stream: piped through 251 MB/s, per-piece loop
  3–4.5 MB/s, the same loop on 1 MiB slices (`sliced()`) 67 MB/s.
- Fix /24, main 9851ce47b: engineStream reads through `sliced(body, headBytes)` (the protocol
  lines first, exact, then 1 MiB), and receive-pack slices the push body before the cap and the
  stall watch. The micro-benchmark is a worker that fetches a Node origin, run under miniflare
  configured as scripts/workers.ts does (not kept in the repo).

**githost.ai's 400s at b470c199f (fixed by /23, main 5660134e5).**
- /20's stall watch made receive-pack's body chunked. tiny_http drains an unread Content-Length
  body on drop, but not a chunked one, and a receive reads only up to the pack trailer. The
  leftover `0\r\n\r\n` became the next kept-alive request's first bytes, so tiny_http answered
  any kind of call with its own empty 400.
- Engine: every answer goes through `answer`/`writer`, which drain the body first. tiny_http
  ignores a handler's Connection header, so closing the connection isn't an option.
  `keepalive_tests` gives 400 without the fix and 200 with it.
- Gateway: watchedEngineCall passes a declared body through `FixedLengthStream(length)`, which
  also keeps engines still on the old image safe. ARCHITECTURE.md "Across a deploy" has the rule.
- Local workerd → native engine didn't reuse connections, so the acceptance shard passed with
  /20 as well. The engine test is what reproduces it.

**The stream path's CPU (/22, main 893d5bf4a).**
- Measured per GiB in V8: wasm SHA-1 plus copy 1.98 s, side-band 0.17 s, native SHA-1 0.57 s.
- Production had no cpu_ms (30 s default), so a streamed clone past about 14 GiB would be cut
  off mid-stream.
- Now: DigestStream SHA-1, `limits.cpuMs` 300000 (resources.ts WORKER_CPU_MS), and
  MAX_STREAM_BYTES 32 GiB (larger goes to the engine). test/stream-cost.test.ts holds the bound
  by counting: caps × 0.75 s/GiB × 4 ≤ cpuMs.

**The fetch hole: a client a few commits behind got a 1.1 GB pack (/26, main 92853c740).** (plat-mainfix, 2026-12-15)
- A program fetch took 166 s on v0.10.7 and received 1.1 GB. `merge-base --is-ancestor` showed
  the client's tip was an ancestor of the server's, so the cause was planStream, not a history rewrite.
- planStream bounded the redundant bytes of packs whose cut it could read. A full repack's
  output has an empty bottom: it reaches the root, so everything in it counts as wanted, and the
  bound never saw it.
- Fix: the packs chosen with an empty bottom are summed too. Past MAX_REDUNDANT_BYTES the fetch
  goes to the engine, which sends only what the client lacks. fetch-plan.test.ts has the case.
- Backported to release/v0.10.8 (bbf2b8470).

**v0.10.8's kept-tips failure was a test race (main 31b4968a2 via /27; release c61339cdc).**
- v0.10.6 fails it too, as does `reclaim.ts` run alone, so it isn't E1. The expiry's cutoff is
  the gateway's clock, so it runs on the real clock. The test moved the clock 20 min behind only
  afterwards.
- A rewrite that finished first stamped its garbage on the real clock: 15 min of grace against
  a 60 s wait. A rewrite that ran after the move waited 20 min on its alarm. Those are the two
  timeouts that were seen.
- Fix: wait for the rewrite on the real clock, then move the clock 20 min ahead until the pack
  is gone, then back. Moving the clock behind before the expiry can't work, because its cutoff
  would then predate the tips.
- The v0.10.7 failure "a frozen pack pushed with duplicates" was a real defect (plat-pack/89).

**Production (sh-cfdeploy).**
- A shallow clone of program takes 136 s cold and 47 s on a warm engine. The cold engine
  filling its packs dominates, not CPU.

**v0.10.8 tagged (c61339cdc), the hooks walk (/29), the engine ports (/28).** (plat-mainfix, 2026-12-15)
- v0.10.8 = v0.10.7 + the reachability check + plat-pack/89 + the fetch-hole fix + the
  kept-tips test fix. The whole forks shard passed 21/21 on it.
- The 32 s deletion push was the push-hooks walk (/29, merged to main as f8a93232a).
  - githost/program's noHomePaths matches `**` with content and partial. Past its 1,000-path
    cap the walk still read every directory (up to BUDGET, 20,000 trees) just to learn which
    matchers lost paths, and it read every deletion's text.
  - Now, past the cap, only matchers not yet cut are matched and steer the walk. It stops once
    all are cut. Unmatched deletions kept for renames are bounded at PATHS × 4. A deletion's
    text is never read.
  - A narrow non-partial hook untouched by a big push stays uncut. Cutting every matcher at the
    cap would make it refuse unrelated pushes.
  - Test: 2,000 deletions read 53 trees (102 before). The hooks shard passes 28/28, with a new
    case for a deletion seen as its path and oldOid.
- Engine ports to project/platform (/28, merged):
  - Picked: trees 7 MB, header-sized reads, leftover sweep, cached-pack retirement, egress
    timeouts, slow reader, drain.
  - Conflicts were mechanical: platform's `authed` calls now go through `gateway_http()`.
  - Skipped 65fe8252a (main's one diff budget): platform already has its own `held` budget with
    Load diff, and porting main's would add a second mechanism.

## 2026-12-15: the freeze, then the switch (plat-mainfix)

**Main before the freeze.** /32 (the merge over-send: per-path intersection of tree additions
over a merge's parents; a dogfood fetch of all branches went from 17,128 objects to 32) landed as
cd7d78ff6 and shipped as v0.10.10; /34 (memory.rs: an engine fetch streams its pack) as
dc0c9a141. Then the owner froze main and v0.10.x. /30 (405 with Allow) and /35 (the cold fill
overlapped with receive, FILL_THREADS=4) are pushed as records only; the fill overlap waits until
after the switch.

**E-59 (bounded diffs).** My /31 was superseded by plat-pack's /116, main's own bounds, which is
merged. The 3 engine failures in my run were the full disk, not the change.

**Runners, on the system (now githost main).** Three branches, merge in order:
- /36: api serves the runner protocol `/api/runner` (main's wire, so githostd runs unchanged).
  The credential is verified at auth's /runner/verify; a bad one charges the address (429 past
  it). Calls go to the runner's RunnerQueue or the session's agent on the runner seal, with input
  bounded at the edge. A waiting take listens on the queue's channel WebSocket: 7 subrequests at
  most. Fakes can't open that socket, so the wait is untested end to end; without a socket the
  take answers null at once and githostd asks again. A-227..A-233, G-232 and G-240..G-246 are same
  (web's settings pages already constructed, sized and revoked the queue; the rows were stale).
- /37: the tag reads (GET tags, git/refs/tags, git/matching-refs/tags, git/ref/tags, git/tags/:sha):
  refs from the Repo's GET /refs on the caller's seal, cursor pages like the system's REST, and a
  new code read `gitTag` over the engine's tags action. G-166, G-439, G-466 and G-467 are same.
  I tried page-number paging (an offset on GET /refs) and dropped it: the system's REST pages by
  cursor on purpose (api refuses `page`).
- /38: v3 runner registration (`/user/runners`, `/orgs/:org/runners`), which `githostd register`
  calls.

**Left open.** A-545 (record commits judged by push hooks) waits for plat-actors' hooks to run in
CommitsOps.commitFiles. config/check fails on main: admin-signin imports directory/d1 (plat-d1's).
After a main merge, a clone needs `pnpm install --offline` before new workspace packages resolve.

## 2026-12-15: live githostd against serve:system (plat-mainfix)

At main 8891f20e0, with githostd built from the same tree and the fake claude, the run went end to end. Steps:
- claim the first admin (the code must be at least 32 characters, or the claim page answers "didn't match");
- create an agent with POST /api/v3/user/agents;
- `githostd register`;
- `githostd run`;
- MCP start_agent.

Results:
- The runner took the start job about 1 s after start_agent, using the take wait over the channel.
- It acked the job, and the session went running in 1.1 s, then asleep in 4.1 s.
- The transcript was appended over /api/runner, and MCP `transcript` read it back.

Gotcha: githostd's `claude` setting must be an absolute path, because it is spawned from the agent's workdir.

Still missing on main: the agent sessions REST surface (/api/v3/users/:agent/sessions, tokens, retire) that docs/api/runners.md and tests/runner/githostd.ts use.

## 2026-12-15: an agent's sessions, tokens and retire over REST (plat-mainfix)

The live run showed that api on main served none of docs/api/runners.md's agent routes. MCP's supervisor tools reached auth directly. Landed in two pieces:
- /39 (on main as bc7023c56): /api/v3/users/:agent/sessions (list, start), PATCH, renew, stop, wake, transcript and usage, plus /api/v3/user/sessions/:id/usage. auth's session list now answers prunedBefore.
- /40: /api/v3/user/tokens and /api/v3/users/:login/tokens, and POST /api/v3/users/:agent/retire.

Decisions:
- These are thin calls to auth's clients on the caller's seal, as MCP's are; auth decides who may.
- auth acts on the agent's live session, so each route that names a session reads it first and answers 404 unless the id is the live one. That costs one more call, but a stale id never acts on another session.
- A token's repositories are looked up through repo's readable on the caller's seal, so a private repository the caller can't see is refused the same as a missing one.

Known differences from main:
- A renew with goal:null answers 422, because auth carries the goal over. Clear it with PATCH first.
- The transcript page has no -bytes or -start headers.
- The usage answer has no `repeats`.
- An agent's token with no expiry gets 90 days, because auth's null means the default.
- Retire answers 202 every time.

Route-table gotcha: routes.test's exact bound can't be reached for principal routes on a cold fake. The caller's worst case is a cached seal that no longer opens, so those cases are exact: false and come in exactly one under their bound.

## 2026-12-15: token expiry, budget, adopt, messages, and /join (plat-mainfix)

- /41 (on main): auth's token create takes `expires: {kind: "default" | "at" | "never"}` instead of overloading null. "never" is only for an agent (422 for a person). An agent's token with no `expires_at` over REST never expires, as on old main. This replaces the 90-day difference noted above.
- /42 (proposal/plat-mainfix/42-r, cut after the rewrite): GET/POST /api/v3/users/:agent/budget, POST /api/v3/users/:agent/adopt, and POST /api/v3/users/:login/messages. Each is a thin call to auth's BudgetClient, auth's AgentsClient.setCreator, or the recipient's InboxClient, on the caller's seal. The docs' adopt bound goes from 6 to 7 subrequests: the owner, the agent, PUT /creator, and the names.
- A person's own /users/<you>/sessions was left alone: old main 404s it too, since only a Bot has sessions.
- /43 (proposal/plat-mainfix/43-r): signed out with no pending provider identity, web's /join now redirects 303 to /signin (design-head's call).
  - Gotcha: over plain http, auth scoped the join and claim cookies to Path=/signin, so web's /join never saw them locally. Both now use Path=/ over http, as over https (__Host-), and are cleared there.
  - Checked live on serve:system with the mock IdP.
- plat-web moved signin-service/oauth-service to accept web's `on` seal (personActedFor). At my suggestion, unlink takes only web's claim, since a seal can't tell a browser session from a full token but the issuer can.

## 2026-12-15: nothing written to R2 outlives its use (plat-mainfix)

Goal: every temporary fetch pack and every multipart upload has an owner that ends it, each case tested. Proposal: proposal/plat-mainfix/44-r (engine, then repo and docs).

The survey on main (after the rewrite):
- Fetch packs: none are written. The engine streams them (main.rs upload_pack). Egress still took `<repo>/fetch-*.pack` into tmp/, writable by a read token, so it now refuses that key. Old main wrote them; plat-pack's open branches don't.
- Engine uploads: already owned by EngineDomain (engine_uploads, swept by its alarm). The one gap was own() failing after createMultipartUpload; startOwned (uploads.ts) now aborts it.
- Imports: owned by the imports row and imports/expire (+24 h). The gap was RepoService's delete after success failing silently; commit now also queues releases/delete-objects.
- Restore: _r_uploads were dropped with the staging, and nothing aborted them. Now there's a cap of 8 open (the Repo's alarm budget is 12, and alarms.test checks it), and drop, expire, commit and replace all abort them.
- CI artifacts and caches: nothing aborted an abandoned upload. Artifacts waited for retention (≤ 90 days); caches relied on the lifecycle rule only. Now each queues ci/abandon-artifact or ci/abandon-cache at reservation, due once JOB_GRANT_MS (6 h, the dispatch claims) has passed.

Testing: miniflare's R2 can't list open multipart uploads (its S3 ListMultipartUploads isn't implemented). So the tests probe with resumeMultipartUpload(...).uploadPart(9, "probe"), which throws once the upload has been aborted. egress-uploads.test already used that trick. engine's node test tsconfig can't import egress.ts (DOM vs workers stream types), which is why startOwned lives in the pure uploads.ts.

Left as is: archives under tmp/ are a cache the engine rebuilds, so they stay under the 1-day tmp/ rule. A dropped restore's completed objects stay until the repository goes, as before.

Gotcha: oxfmt reformats whole markdown files and some test files that main doesn't keep formatted. Run it only on files you created or that are already oxfmt-clean, and check `git diff --stat` before committing.

## An agent an agent made acts with its maker's role (plat-mainfix, 2026-12-15)

platform-lead's decision, built on `proposal/plat-mainfix/48`. Before it, a lead could make and start
a worker, but a person had to give the worker a role on each repository. Now its link in the chain
takes nothing away unless it holds a role itself (the lower counts) or was shut out there.
The rule is one SQL expression, `linkRank` in the Tenant's `reach-sql.ts`; everything that ranks
goes through it.

- **A request carries its chain; a list doesn't.** Lists, an inbox's settle turn and the
  collaborators page have only an id. So `made_agents` keeps each such agent's chain: at its home from
  `account/chain`, elsewhere from its last request there (a day stale at most, kept 30 days). It's a
  record for reading, never what decides a request.
- **What that can't show:** in another owner's repository, a worker that has never been there isn't
  listed on its Access page. It appears at its first request. The Tenant there isn't told about
  workers any other way, and asking their home would be a call for each home.
- **Shutting out is DELETE on the collaborator, letting back in is PUT with a role.** No new route.
  The cost: one let back in then holds a role of its own, which doesn't rise if its maker's does.
- **When the maker retires and a person takes its place in the chain**, the agent is person-made and
  holds nothing until it's given a role. That fails closed, and accounts.md says so.
- **SQLite:** `INSERT OR IGNORE` inside a trigger loses its IGNORE when the statement that fired it is
  an upsert's update, so a duplicate fails the whole write. Use `WHERE NOT EXISTS` in a trigger that
  fires on update. The older reach-count triggers fire only on insert and delete, and don't hit it.
- **DO SQL binds at most 100 parameters.** Nine links at six each is 54, so a query can hold one
  whole-chain rank and little else. The tests rank an eight-link chain in every list for this.
- **Fixed on the way:** an agent's repository list filtered by the viewer's token after its SQL
  limit, which could skip repositories between pages. The filter is in the query now.
- **Seen, not changed:** the Users list (`GET /reach/users`) still says an owner's agent has `admin`
  everywhere, which hasn't been so since A-339.

`tests/system/agents.test.ts` is the proof: 11 steps as the agents themselves, with no role given to
either worker, and an administrator shutting one out and letting it back in.

## Alarms that show as "canceled", and the message a dead drain leaves (plat-mainfix, 2026-12-15)

**What it means.** An alarm's delivery is `canceled` when the object's stored alarm is no longer the one being
delivered: it was moved or deleted since. The handler never runs. This is from workerd's source (`armAlarmHandler` in
`io/actor-sqlite.c++`, `runAlarm` in `api/global-scope.c++`, `scheduleAlarm` in `io/worker.c++`); Cloudflare's docs define
`canceled` only for invocations in general.

**What githost.ai showed** (sh-cfdeploy, Observability, 12 small pushes to one object): each canceled alarm had 0 ms of CPU
and was logged mostly about 12 ms after an alarm that ended ok. That fits a request setting an alarm during a drain, and
the drain's tail then moving or deleting it because it had done the work. The events carry no scheduled time, so the match
is by timing and CPU, not by the alarm's own time.

**Lost?** Not by the cancellation itself. But the same rule left a gap when a drain dies (a deploy, a reset, out of memory)
with a message claimed: the runtime retries the dead alarm only if the stored one is unchanged. If a request set, moved or
deleted it meanwhile, the retry is canceled, and the claimed message waits for whatever next sets an alarm, perhaps never
in a quiet repository. Reproduced on workerd 1.20261208.1 with a small object that aborts in its alarm: untouched, the
alarm ran again after 2.7 s; after a set and delete, or a move to an hour later, it hadn't run again 9 s later. Not seen in
production.

**Run twice?** Not by the cancellation. By a drain that dies after a message's effects and before its row is deleted, yes:
the queue is at least once, and receivers have to allow for it.

**The fix** (`proposal/plat-mainfix/51`): a claim keeps an alarm 10 s after it, and a request leaves an alarm that's already
due alone instead of moving it to now, trusting it for 10 s. Harmless `canceled` lines go on appearing: the drain's tail
still replaces alarms that were set while it ran. The old gateway's own copy of the queue has the same gap and isn't changed.

## Queued work that piles up: each place that adds it (plat-mainfix, 2026-12-15)

platform-lead asked, after one repository's queue reached 13,453 messages and a person's request waited behind them: for
each place that adds queued work, what happens if it piles up? **This is from reading the code (main at 13bef206b, with
/50 and /52); nothing here is measured, and no fix below is built yet.**

**How the queue orders work.** Lowest priority number first, then due time, then order added. A message that throws holds
everything behind it until its backoff ends. An alarm has 12 subrequests in a Repo and each type declares a cost, so a
costly type runs one to an alarm, even when it has nothing to do.

### Bad answers (fixed on githost main at bcfc7cf12, with `QueueSql.ensure`)

| Place | What piles up | Answer it should have |
|---|---|---|
| `ci/dispatch` (ci-dispatch-ops `armDispatch`) | The flood. A sooner time adds a message and leaves the old one | One waiting. sh-sysdog/4 stops the growth; a push may still leave one extra |
| `merge/base` (merge-ops `baseMoved`) | One for each push to a branch, with no mark. Each pages the branch's open pulls | One start waiting for each base |
| `packs/reclaim`, `packs/index` (`afterJob` in reclaim-ops and search-ops) | One for every pack job that ends while one is wanted, all due at the same time (reclaim's up to a day on) | One waiting |
| `packs/reclaim`, `packs/index`, `packs/commits` (`markReclaim`, `markIndex`, `mark`) | A sooner time leaves the old message | Move the one waiting |
| `ci/expire-artifacts` (ci-artifacts-ops `enqueueExpiry`) | One for each artifact, waiting until it expires (days to months), so the table holds as many rows as there are live artifacts | One, for the next expiry |
| `record/compute`, `record/feed` (`arm` in record-ops and record-feed) | The mark is taken as lost after 60 s, so a queue that's behind gains another for each minute it's behind, while pushes go on | Look for the message instead of guessing from the mark's age |
| `refs/expire-kept` (`askExpireKept`) | One for each time an administrator asks | One waiting. port-backup-auth is raising its priority |

### Priorities

Every message in a Repo is background, so nothing a person waits for goes ahead of upkeep. These have somebody waiting:
`merge/compute` (the merge panel), `merge/auto`, `merge-queue/*`, `ci/dispatch`, `replication/deliver` (lists and inboxes),
`forks/follow` and `forks/sync-outgoing`, `forks/copy-refs` (a new fork's branches), `repo/restore`, `repo/transfer`,
`repo/beacon-purge` (a repository just made private).

**The risk in raising them:** a foreground message that fails holds all background work through its backoff, and steady
foreground work could starve repacking. Both want a look before the numbers change.

**Looked at again, 2026-12-15 (from reading; not built or measured).** Raising the types above is enough, with no new
mechanism, because the claim takes the lowest priority first:
- A background message that's held doesn't stop a foreground one. A foreground one that's held stops everything for about a
  minute at most (6 attempts), which any held message does today.
- Starving upkeep looks unlikely. Most of these types have one message waiting for each pull, branch or destination, so
  the rate of pushes bounds them. `forks/copy-refs` pages itself and ends. Check this with a test that keeps pushing.
- Raise `merge/base` with `merge/compute`, or the computes wait behind upkeep to be asked for. Raise each type's own
  successor too (paging, backoff), or its second step drops to the back.
- Leave background: `pushhooks/*` (a hook's reaction), `webhooks/fanout`, `overlap/fold`, every `packs/*` and sweep.
- `watches/done` and `watches/ring` wake an agent that's asleep, so somebody waits on them too. They weren't in the list above.
- Not checked: whether a raised type relies on a background one having run before it.

In a Tenant, `views/deliver` is background too, and in auth `session/line`, `session/listed` and `tree/step` (a revoke).

### Good answers, to keep

- **One waiting, by a mark that's set and cleared in the same transaction:** `merge/compute` and `merge/auto` (per pull),
  `overlap/fold`, `watches/ring`, `packs/repack`, `stored/settle`, `replication/deliver` (per destination), every
  `*/sweep`; the Tenant's `facts/write`, `retention/prune`, `views/deliver` and `views/agent-reach`; auth's
  `stream/deliver`, `tree/step`, `session/listed` and `transcript/merge`; RunnerQueue's `outbox/send`. The Inbox's marks
  also bring the waiting message forward (`QueueSql.advance`), which is the pattern the fixes want.
- **Folded into what's waiting:** `issues/closes` extends the newest range while it hasn't started and has the same pusher.
- **Kept, however long the queue gets:** `packs/settle`, `releases/settle` and `ci/charge` (somebody's bill),
  `webhooks/fanout` (one for each event a hook asked for), `pushhooks/pushed` and `pushhooks/comment-file`,
  `record/close`, `issues/xref-*`, `pulls/outdate`, the `repo/*` sagas, `usage/notice`, `notice/page`, `session/line`.
- **One for each upload or push, due when it would be abandoned:** `packs/receive-expire`, `ci/abandon-*`,
  `releases/expire-upload`, `imports/expire`, `export/expire`. They go as they come due and cost nothing to run when the
  upload finished. A push leaves one for the length of its window.

Not read closely: `protection/changed` (one chain for each rule edit), `search` and `commits` retries, and the old gateway.

## How big one repository's database gets (plat-mainfix, 2026-12-15)

Cloudflare holds an object's SQLite to 10 GB. This is what each write adds, measured with `tools/repo-size.ts`: the whole
system with the real engine and runner, on a GitHub machine, bytes counted by SQLite's dbstat with each table's indexes.

| Write | Bytes used | Largest parts |
|---|---|---|
| A push of one commit (200, githost's own history) | 2,056 | commit_index 434, ci_dispatches 305, repo_events 250, ref_log 198, commit_pushes 177 |
| A comment of 800 characters (200) | 1,287 | issue_comments 873, repo_events 414 |
| A push that runs CI: 3 jobs of 5 or 6 steps, 10 warnings (40) | 10,374 | repo_events 3,087, ci_checks 2,886, ci_annotations 1,279, actor_queue 524 |

**At our pace** (4,239 ref updates and 11,561 messages in a day, from the program's log), if it all went to one
repository:

| What a day holds | Before | Years to 10 GB | With the limits below | Years to 10 GB |
|---|---|---|---|---|
| Pushes | 8.7 MB | 3.4 | 7.7 MB | 3.8 |
| Pushes, and every message a comment | 23.6 MB | 1.2 | 17.7 MB | 1.6 |
| Every push a CI run | 44.0 MB | 0.7 | 25.5 MB | 1.1 |
| Every push a CI run, and every message a comment | 58.9 MB | 0.5 | 35.6 MB | 0.7 |

The last row is the worst case, not today: the pushes are over two repositories, and messages aren't comments. The rows
with limits are a little pessimistic, since some of what's left (queued messages, pack garbage) goes by itself. Not
measured: pull requests and reviews, our program repository's own files in `record_*`, and CI with more jobs than three.

**The limits (proposal/plat-mainfix/54-2):** events 30 days, because a webhook delivery can be sent again from them that
long; annotations as long as the log, which the API docs already promised. Site administrators are notified at each 2 GB.

**What's left, largest first:** `ci_checks`, nearly 1 KB a job, kept forever by the docs' promise. Moving a job's steps and
output to R2 after 90 days is the next saving, and the old system's docs described it. Then `pack_jobs` (315 bytes for each
CI push), `ci_dispatches` (305) and `ci_registrations` (151), which are bookkeeping no page shows and could go once done.
Rows of expired artifacts and evicted caches are small and weren't measured.

## What reads a repository's event log (plat-mainfix, 2026-12-15)

Asked by lead and platform-lead before anything trims `repo_events`. From reading the code:
- Read by: webhook fan-out and redelivery (deliveries last 30 days); the repository object's `GET /events`, which nothing in
  api, mcp or web was found to call; **exports, which carry the whole log**; a restore, which needs the newest number.
- Not read by: the `log` tool (git history), Activity and `/api/events` (the owner's feed, 90 days), who moved a branch
  (`ref_log`), issue timelines (`issue_events`), replication and CI dispatch (they act as the event is written).
- **Only there:** who changed a protection rule, a webhook, a label or the repository's settings. Protection keeps the last
  `updated_by` only. The events don't say what a rule or a webhook was changed to.

So trimming waits (platform-lead), and the owner is at ease with the size. `proposal/plat-mainfix/55` has a version, untested,
that deletes only the kinds recorded in other tables and reads past the rest once.

**Nothing records who gave or removed access.** `members`, `access` and `team_grants` hold how things are now. Found by
answering product-head's question, and now the first piece of the audit log.

## Where I am (plat-mainfix, 2026-12-16)

Landed on githost main: `62` at 78572f0bc (agents system test), `57` at **98769c0c2** (the access record; reach **0016**, after
keys-store's 0015), `65` at **36043a9fb** (pulls 0016; a fix rev-authority listed, described here once it's live), `63` at
**4dd057db8** (a repository's visibility, owner, delete, purge and making), `67` at **3452c0137** (65's follow-on: ci 0026,
refs 0018; merge-queue group runs left out, as they neither open nor push pulls), `64` at **6f1135f6b** (protection rules and
webhooks; webhooks v3 after hook-limits) and `54-2` at **80df41005** (the 2 GB warning, annotations that expire with their log;
ci 0027, the repo-retention aspect).

Then: `68` at **bbc8a52fe** (annotations added partway through an expiry read alone), `66` at **6ea893bd6** (the merge queue on
the branch rule page; the sources hint only under checks), `69` at **d5308259b** and `72` at **decfd9228** (a rule skipped, in
the audit log), `71` at **2b5cb75ab** (a review is refused only to the pull's author: an agent acting for them reviews as itself,
directly or through a review decision, and the gate doesn't count it, saying why; product-head's fault from pd-tryall).
Fixes to main that blocked every branch: d6a1ab0e8 (a parameter property in packages/directory) and a9bbfa617 (an unused prop in
StartForm.astro).

`74` landed at **ffe327d52**: GitHub's rulesets writes (POST, PUT, DELETE) over the branch rules, and branch protection and
rulesets admin only, as on GitHub (a `rules:admin` action; maintain keeps settings:write for the rest of the settings). The choices:
- one pattern is one ruleset, so a POST naming an already protected pattern adds its rules to that pattern's rule (a workflow
  requiring a queue on `~DEFAULT_BRANCH` keeps main's checks);
- what the rules can't hold is a 422, never dropped: more than one include, any exclude, evaluate or disabled, a push target,
  a bypass actor other than RepositoryRole or OrganizationAdmin;
- a ruleset's `name` isn't kept: it reads back as its pattern.
Its test is tests/system/rulesets.test.ts, through Octokit on serve:system. tests/api runs the old gateway, which nothing
deploys, so a route only apps/api serves can't be tested there.

`75` landed at **ea1645adc**: the audit log in auth, for personal tokens and an agent revoked, retired or restored
(audit-log.md, "In auth").

Next: the rest of auth in audit-log.md's "Still to record" (grants, stops, connected apps, sign-in, site administrators,
runners), then CI secrets and register.ts, then deleted non-members' names, then the queue's order.

- **Merging main into a branch whose tests drain alarms:** a step that keeps an alarm for tomorrow (retention) makes
  `while (await runDurableObjectAlarm(stub));` spin forever. Main's newer tests keep adding that loop, so look for it on every merge.

After those: the rest of audit-log.md's "Still to record", then the queue's order (above).

- **A number bound to SQL in a Durable Object is a real.** Put into a text column or into `json_object`, 101 becomes `101.0`. Bind `String(id)`, or
  JSON through `json_extract(?, '$')`. node:sqlite doesn't show it.
- **Before a first run, apply the migrations to node:sqlite** with rows already in the tables, and fire each trigger. It takes a second and would have
  found the ambiguous column that broke making any Tenant.

`77` landed at **b957fe2a3**: plat-retire's agent-acts-1 merged with `75`, so auth has one act in force
(apps/auth/src/audit/audit-acts.ts). `78` (agent made, grant, an agent's end, goal) is landing. Both are in audit-log.md, "In auth".
- **When a message changes, look for tests that pin it in other packages.** front-dev's "(yours: none)" grant message left
  agents-making-agents.test.ts failing on main, and auth's tests aren't in land.ts. `78` fixes the test.

2026-12-16, later. `78` landed at **bb9e68ec0**. Pushed and waiting to land:
- `79`: the merge queue and auto-merge judge an agent with the chain it armed them with. An organization's agent holds a role
  only through the person in its chain, and the Tenant's role() gives an all-agent chain nothing. The queue's group, landing
  and merge/auto passed `[]`, so prod-gate's queued pull was removed at landing ("the enqueuer … Not Found"). The entry keeps
  `enqueuer_chain` (merge-queue migration 4). merge/auto reads its enabler's chain from `enabled_with`.
- `80`: the same gap in record/close (issue files closed by a push; issues migration 14 keeps the mover's chain) and in a push
  hook's comment-file (the writer carries the chain register.ts was landed with).
- `81`: githost/githost#8 and #11, my parts. A refused merge is 405 with `merge_blockers` and `conflicts` (merge-client's
  MergeRefusedError, shaped in rest). A review that only comments or is pending is open to readers; a verdict and a dismissal
  still need write. PATCH /user trims name and bio.
- `82`: a queue group's check timeout runs from when its jobs get a runner (ci_job_plans.placed_at), and not while one waits
  for a place or its concurrency group. The pump re-arms the queue's tick on placement, and the queue page says "Waiting for a
  runner". This is condition 2 for gating githost on its own queue.
- **Before fixing one `canFor(…, [] /*chain*/ …)`, look for every caller.** Four passed an empty chain. Each was wrong for an
  organization's agent the same way, and none of their tests used one.
- **A stopped land.ts can leave `refs/land/lock` held.** Let it go as land.ts does: a delete leased on your own lock's SHA.
- **Never switch the branch of a clone a land.ts is running in.** It lands that clone's HEAD. Use another clone.
- `83`: a required check that some other source reported names who reported it in the merge gate's hint, "ci/test (reported by x)"
  (githost/githost#10, ci migration 30 keeps `reporter_login`).
- `84`: auth's transcript test "keeps a session appending for long…" gets a 30 s timeout. It takes about 4 s alone, against vitest's 5 s.
- `85`: githost/githost#18, my parts. `GET /protection/release%2F1.0` answers the wildcard rule that covers it. The merge box
  asks can() as a merger (`CanParams.merger`), so a writer on a rule's bypass list sees reviews under `bypassed`. A code-owner
  hint names the owners as CODEOWNERS spells them: "approval needed from @acme/core (for /src/)".
- `86`: R2 cleanup, which is my goal. Most of it was on main already: e9b2522f5 (no fetch pack can be stored; an engine upload
  nobody owns is aborted) and 2f1329657 (every restore, artifact, cache and import upload has an owner). Each has served, failed
  and abandoned tests. Two things were missing. deploy.md had lost the owners list and the bucket's lifecycle rules when its
  step-by-step section went, so they're back under "What runs". And imports had no test counting R2: one now counts the objects
  under tmp/imports and the open uploads after a served, a refused and an abandoned import.
- githost/githost#19's five items (the merger-approval chain hint, taken_back on merge, auto-merge on an author's push, a second
  retire, GET of a retired agent) are with platform-lead to place. lead put the R2 goal first.
- plat-pack confirms that nothing on its branches (150 to 155) writes to R2 for a fetch or a read. The cover pack is an ordinary
  pack key, and a dropped cover goes to garbage (cover-ops.ts drop(), PacksSql.insertGarbage). The R2 goal holds once `86` lands.

### 2026-12-16, evening: where plat-mainfix stands (for a fresh session)

**Main is open.** platform-lead's landing order: keys' four, then plat-actors (unstarted-1), then mine,
`79` → `84`, then plat-retire, plat-pack, plat-fetch. I've asked plat-actors to tell me when unstarted-1 is on main.
After `84`, land `85` → `89` (join the queue after those named). Send platform-lead main's SHA after each landing.
Land each with project/platform's current land.ts, rebased on main's tip, from a clone nothing else is using.
Everything is pushed to githost as `proposal/plat-mainfix/<n>`:
- `79`: queue and auto-merge judge an agent with the chain it armed them with (merge-queue migration 4).
- `80`: the same for record/close and a push hook's comment-file (issues migration 14). projects-ux says land it as it is;
  their piece 4 (issues into the database) removes its closing half for issue files.
- `81`: githost/githost#8 and #11: a refused merge is 405 with `merge_blockers`; a reader may comment in a review; PATCH /user trims.
- `82`: built on `79`. The queue's check timeout starts when its jobs get a runner ("Waiting for a runner").
- `83`: #10: a required check reported by another source names its reporter (ci migration 30).
- `84`: auth's transcript test gets a 30 s timeout.
- `85`: #18: wildcard protection reads, the merge box's bypass, a code-owner hint that names owners.
- `86`: R2 goal: deploy.md names each upload's owner and the bucket's lifecycle rules again; imports count what's left in R2.
  With e9b2522f5 and 2f1329657 already on main, the R2 goal holds once `86` lands. plat-pack confirms its fetches write
  nothing to R2.
- `87`: #19: a retired agent keeps its page (GET /users/<owner>/<agent>), and retiring it again is the same 202
  (auth `GET /agents/:name?retired=1`).
- `88`: #19: `"@asker"`, the full `ref`, a REST review's `delegated_by`, and `decision_<action>` timeline events with the
  chain as it stood. rev-auth passed its stranger part (apps/api/src/rest/strangers.ts).
- `89`: #19: a review count's blocker carries the approvals it counted (`Blocker.counted`, ids with delegators), and REST
  names them in the hint: "Counted so far: ana (delegated by lee)".

**Still mine on #19, not started:**
- a merged pull's review decision should become `taken_back` (apps/repo/src/decisions);
- after the author of an approved merge decision pushes, auto-merge should clear when the new head shows (docs/api/decisions.md: "a new
  commit … turns its auto-merge off and opens the decision again").

I suggested to plat-apisuites that they retire the pull's `delegated_approvals` check, which only the old gateway had. If they want it, add it.
**Budget:** about $165 of $450 left at this point.

### 2026-12-16, 19:25: on githost.ai's containers (plat-mainfix)

- **The R2 goal is done on main.** `86` landed at **348d7cb9a** (platform-lead approved it ahead of 80–85). With e9b2522f5 and
  2f1329657:
  - no fetch pack is stored;
  - every multipart upload has an owner that aborts it;
  - deploy.md names the abort-multipart rule as the backstop.
- Ran on the rebase: repo git-receive 72/72, export + ci-artifacts 17/17, engine egress-uploads 4/4 (`node --test`; the
  engine has no vitest), gateway r2-uploads 2/2, plus oxlint, oxfmt --check and tsc.
- project/platform on githost is wholly inside main, with 0 commits ahead.
- `79` is on main: plat-pack landed it with its 151 (3e7e674cf).
- 80–85 and 87–89 are 370+ commits behind and need rebasing. platform-lead says hold their landings: tonight the queue
  goes to the cold-engine fix, apart from data-loss and security fixes.
- There's no land.ts on githost main, and this container's program clone came up broken (HEAD `refs/heads/.invalid`). So
  86 landed as a rebase plus a fast-forward push, and these notes went in through commit_files.
- On a fresh clone, run `pnpm build` (about 3.5 min, cargo) before apps/repo's vitest config will load.

### 2026-12-16, 19:45 (plat-mainfix)

- `80` landed at **004b18e95**, as an authority fix that rev-auth passed. Their follow-up is githost/githost#27: a hook's
  writer should read the agent's chain as it stands now. It's mine, behind the cold-engine work.
- `81` landed at **cef6118cd**. It also fixed main's rest pulls.test, which expected no `bypass`.
- Rebased and pushed, landings held by platform-lead (the queue is for the cold-engine fix tonight): `82-r`, `83-r` (ci
  migration **31**; plat-md's log_of is 30), `84-r`, `85-r`, `87-r`, `88-r`, `89-r`. Each passes its suites, tsc, oxlint,
  oxfmt and the parity gate. Rebase each again before it lands.
- **Before every landing:** run `node scripts/parity-repoint.ts`, then `cd apps/web && node --test test/gaps.test.ts`. I
  landed 80 without them, and so did plat-git with 97ed1b55a. Resolve a parity conflict by taking main's `system:` line and
  re-pointing. Look for anchor changes in the conflicted hunks, because those need the branch's side (85 had two).
- Main's apps/api routes.test fails 2 tests: plat-pack's POST /api/admin/repos/:repo/reclaim has no bound case. plat-pack
  has been told.
- **Next (platform-lead):** the `.idx` coverage, taken from plat-pack: a strict `store_index` (crates/engine/src/ranged.rs,
  best effort today, with 4 callers: api.rs make, forks.rs adopt, main.rs receive and the writer), a diff of stored packs
  that have no `.idx` in R2, and a backfill in bounded pieces. I'm agreeing the seam with plat-pack.

### 2026-12-16, 20:00: the `.idx` coverage (plat-mainfix)

- **The split (agreed with plat-pack):** `store_index`, the diff and the backfill are mine. cover-base is plat-pack's,
  including a stored v2 `.idx` for a rest (plat-d1 asked for that).
- **`proposal/plat-mainfix/90` (0332a8c40):** a pack is stored with its index, or not at all.
  - `store_index` tries twice and answers the error. Receive, the writer, make and adopt each fail and delete the pack
    (the egress delete takes the `.idx` too).
  - Receive joins the pack's upload before deleting.
  - The heal in `ranged::open` stays best effort.
  - Engine suite 255 + 1 in release, plus two new ranged tests (a refused `.idx` put on a push and on a repack).
  - platform-lead sent it to rev-eng before it lands.
- **Backfill: heal on fill (platform-lead).** When a cold fill downloads a pack whole for lack of an `.idx`, it stores
  the index it built: bounded to that pack, best effort. Receive's `ranged::open` already does this. eng-load's new fill
  (not on main yet) needs the same few lines, and I've sent them the snippet.
- **The `indexes` job I designed, then dropped.** The Repo would start it with its live packs. The Container would probe
  each `.idx` with a ranged GET of 0-0 (the egress has no HEAD, and a HEAD counts as a write), then fill and store a
  capped batch. Its trigger would be `/api/admin`, which needs a site-admin token that no agent holds. The round-trip
  map, if it's wanted: model it on `check` (check-ops.ts → engine-domain startJob/jobOf/native/jobResult → main.rs
  job_of → jobs.rs → pollJob → PackJobQueue → jobs-routes/jobs-ops parseResult/swap). Two kind lists don't fail to
  compile when a kind is missing: the `native` ternary chain and the `swap` if/else.
- **Uncovered packs show in plat-d1's `reader: no idx: <key>` log.**

## 2026-12-16 21:00: 90 landed; 91 (hidden packs on code reads) with fix 1 (plat-mainfix)

- **90 is on main at 25b465bfb** (the strict `store_index`).
- **91, design B, `proposal/plat-mainfix/91`.** The repo sends `lazy`: the grant's keys that `packsFor(context, [], packs)` would leave out. Borrowed keys are never lazy. EngineDomain refuses a `lazy` that isn't a subset of the scope's keys.
  - The engine's `view_for` opens the visible packs only. If any id the request names isn't in them, it opens every pack instead.
  - Markdown with `shas` (lookups by prefix) always reads every pack.
  - A narrowed run that errors runs again over every pack (the backstop), and logs `BUG`.
- **rev-eng's fix 1 is in 91.** Every miss on a code-action path is now an error rather than an empty blob, a size of 0 or null, "not a tag", or "changed paths unknown". Without it, a wrong or stale `lazy` would give a wrong answer that outlives the call, in the blame cache and the repo's `cachedRead` (rev-wire). With it, rev-wire passed an unsigned `lazy`.
  - Ids the request names that aren't here at all stay answers: git/tags/:sha's 404, workflows' `since` and `changed_of`. view_for has checked named ids already.
  - Test `ranged::a_narrowed_code_read_answers_as_a_whole_one` builds the forbidden shape and asserts the narrowed answer equals the whole one for diff, compare, rawdiff, hunks, tree, contents, the object tree and workflows. It fails without the fix.
  - **Still swallowing:** `merge_base_capped` reads a gix error that isn't a cap as "no merge base". That's safe only if a visible commit's ancestors are visible. I've flagged it to rev-eng.
- **Gotchas.**
  - The commit action reads `oid`.
  - The repo code cache answers a repeated read at the same commit and path, so a test reads distinct paths.
  - In a rebase, `--ours` is main. Taking it for parity drops the branch's own anchors, so always rerun `parity-repoint.ts` afterward.
- **#27:** option 2 (a grant version bumped on rechain and adopt, cached by the home Tenant), after the cold-engine work.
- **plat-git's push-r2:** I asked them to abort a cancelled push's multipart upload in expireReceive. It landed with that owner (main b073bf1ff).

## 2026-12-16 21:55: 91 is on main at 9d5b6b7b1 (plat-mainfix)

- **rev-eng's walk item.** gix's commit graph takes a parent it can't find as *no parent* and answers Ok(None), so "ancestors of a visible commit are visible" was wrong: a rewritten pack can hold a parent apart.
  - `Caps::try_find` sets a thread-local `MISSED` on any missing object. `or_missed` sets it for `merge_base_capped`, `reached` and the readme link lookup.
  - `handle` resets the flag, runs, and on Ok with the flag set while narrowed runs again whole. The log says "a walk missed", not BUG.
  - Blame writes no cache entry from a run that missed.
  - Test: `a_narrowed_merge_base_walk_answers_as_a_whole_one`, with the parent commit lazy.
- **Merge with eng-load's `by_range`.** The ranged read runs before `view_for`, over all packs. "Cold" means a visible pack isn't cached; lazy packs don't count.
- **Landing script.** The rebase/repoint/gate/check/fast-forward steps are scripted in the job's tmp land.sh: parity conflicts take main's side, then repoint at the end. Main moved three times during this landing.
- **Flaky, not mine:** `flight::a_gate_admits_what_fits…` and `tests/flight.rs a_wave_of_clones…` fail under load and pass alone. eng-flight has been told.

## 2026-12-16 23:05: program's cover-base build time, measured live on c13244227 (plat-mainfix)

Asked by platform-lead. The numbers come from the repo DO's lines that sh-sysdog pulled (the engine's stderr isn't kept, so
there's no build-only time until 162 deploys) and from plat-fetch's live-fetch-probe rows. Times are UTC.

- **Baseline, before cover-base (20:30–22:32):** 13 whole covers on r24, each about 66k objects and 1.39 GB,
  built in 183–424 s. Many were `not served` or dropped within minutes as refs moved.
- **Base 1 (pre-rewrite history):** 57,521 objects, 1.29 GB, **249.5 s** from the job's start to its swap
  (ready at 22:42:57). Per build it costs the same as a whole cover. The win is how rarely it rebuilds.
- **Base 2 (after lead's rewrite at 22:50:19):** 49,830 objects, 240 MB, **33.4 s**. A second identical base
  followed in 17.5 s because the rest passed REBASE_SHARE. Build time follows bytes, not objects: the R2 write
  dominates (plat-pack), which favors clones following the build as it's written.
- **Rest:** 34,566 objects, 1.08 GB, 93.3 s (22:53:44). The rest before it was lost in the engine restart at
  22:48:24 and not redone until the rewrite forced a new one. On githost/githost (r23) a rest took 35 s for 36k
  objects and 108 MB.
- **Clones (plat-fetch):**
  - before the rest was ready, all by the engine: first byte at 125 s and 82 s;
  - with base and rest ready, streamed: first byte at **0.6 s**, 40 s total, 1.22 GiB.
  - The gap between a dropped base and a ready rest is still an engine build (about 3.5 min here). That's platform-lead's question to plat-pack.

### Why program's R2 stays around 1.4 GB after the rewrite

- **Reading at 22:51 (sh-cfdeploy), r24:** 405 objects, 4.66 GiB.
  - 194 `.pack` files at 1,757 MiB, and 183 `.idx`, so 11 packs have no index (probably from before 90).
  - 4 covers at 2,892 MiB. One of them is the 1.33 GiB pre-cover-base whole cover, dropped at 22:45, which has no
    index because covers didn't get one before cover-base. It isn't an orphan.
- **Reclaim is right to keep the bytes:** `settled: under threshold … 1.40 GB live`. Reclaim's roots include kept
  (archived) tips and closed or merged pulls' heads (holders.ts STAYING_QUERIES, reclaim-ops.ts:78).
- **What keeps the old history live:**
  - three refs still at pre-rewrite tips (ls-remote compared with my 22:31 mirror): `proposal/design/1`,
    `trial/beat-1` and `refs/pull/349/head`, reaching 6,522 old commits;
  - the ~65 kept tips that the forced updates left.
- **To free it:**
  1. remove_archived for the kept tips;
  2. delete or rewrite the two heads;
  3. #349 needs a commit removal with an administrator's confirmation, after plat-git fixes its row (closing it
     isn't enough, since DONE_ROOTS keeps it).
- sh-cfdeploy takes R2 readings about 30 and 60 minutes after the freeze lifted (23:00). If an idx-less pack is still
  listed after that, it's mine.
- **The orphan sweep would have collected a live cover:** `selectNamed` didn't name cover keys. plat-pack's 166 fixes
  it and goes ahead of the hold as data loss.

### Other

- **91 is on main at 9d5b6b7b1.** It landed by hand and broke main's apps/repo test types: `tsc --noEmit` in apps/repo
  doesn't check `-p test`. plat-actors and plat-git fixed it. From now on, land only through land.ts
  (`node ../program/projects/platform/tools/land.ts` from a githost clone).
- I deleted 81 of my merged or superseded proposal branches. The ones left are held: 82–85-r and 87–89-r. Older ones
  I haven't checked: 31, 35, 42, 44, 49, 58–61, 79.
- **#19 and #18:** my items are on 83-r, 85-r and 87–89-r, all held. Still to write: `taken_back` on merge,
  auto-merge clearing on the author's push, a person's retire answering 404, `handed_from`, and the lead's notices
  on hand-back.

## 23:40: the cover loop: guard reviewed, floor proposed (plat-mainfix)

- I reviewed plat-pack's guard, proposal/plat-pack/rebase-guard at 51f535301, and passed it as a stopgap. Its rule: a rebase only when main has moved past base.tip AND the base is more than 30 min old. rev-eng's point stands: on program main always moves, so it still builds a whole base every 30 min (~48 a day).
- The floor is on proposal/plat-mainfix/93, built on the guard. Packs migration 14 adds `pack_covers.rest_floor`, set by the first rest ready beside a base. A rebase needs all of: main moved, the base older than 30 min, and the rest grown past REBASE_SHARE × base beyond the floor.
- Tests:
  - 966: two simulated hours of main moving every 5 min with a steady rest; no base.
  - 967: program's loop; no base.
  - 960: the rebase still happens.
  - Without the floor, all three fail.
- Assumes other heads' share of the rest stays roughly steady. A deleted head lowers the rest below the floor, which delays a rebase but can't loop.
- The cover.test failure I noted earlier was my own test reusing repo id 961, not main.

## 23:45: program's old history was an export pin (plat-mainfix)

- The 1.4 GB "live" after the rewrite was mostly export snapshot ad9ce89d, opened by c9r at 16:43 and read once. It pinned every pack listed then, i.e. the whole pre-rewrite history, for KEEP_MS = 24 h. The owner DELETEd it at 23:38.
- sh-cfdeploy's r24 reading at 23:38:38: 258 objects, 10,189.7 MiB.
  - Packs: 90, 1,353 MiB (down from 1.76 GiB).
  - Covers: 22, 8,809 MiB. This is the loop, still running until the guard deploys.
  - The 11 pre-rewrite idx-less packs are gone.
- 14 small idx-less packs, 0.4 MiB, written 23:00–23:38, fit the 500'd receives. The orphan sweep (ORPHAN_AGE_MS 24 h) should take them by about 23:40 on 12-17. **Check after then.**
- A follow-up for plat-d1: a short export hold, extended by each page read.

## 23:58: r24's idx-less packs (plat-mainfix)

- sh-cfdeploy's reading at 23:55: 20 r24 packs without an `.idx`, none of them 32 bytes, so not empty packs.
- The 7 from before 23:38 are the failed receives. Each is named in `receives` until its window runs out (pushWindowMs: about 53 min with no declared size), then goes to garbage through receive-expire and is deleted 15 min later. All should be gone by about 00:55. **Check after 01:00.**
- The 13 since 23:38 are server-side commits (commit_files, the contents API). commits-ops builds the pack in commit.wasm and stores it with `engine.putPack`, a plain R2 put, so it never has an `.idx`. They're listed in `packs` and merged at the next repack. Reads fall back to indexing the pack (main.rs fetch_stored returns None on 404).
- A possible improvement after the hold: have commit.wasm write the `.idx` too, since it already has each object's offset and CRC.
- r23's 16 covers at 23:48 are the loop, not failed collection: covers on R2 ≈ builds per 15-min grace + 2.

## 02:15: the floor landed; API commits get their .idx (plat-mainfix)

- 93, the floor, is on main at 4aad9b3, landed with land.ts on top of plat-pack's guard (8a567e731).
- Finding: the engine's fill heal (eng-load, 23a9b3f5c) got a 403 from fetches. The egress refuses a lasting write without `p`, which only a push, job or merge has, so each cold fill under a fetch re-indexed every idx-less pack, plus a 400 ms retry. eng-load's heal-by-kind (0cc77ac05) skips it.
- The root of it is that API commits' packs never had an `.idx`. That's proposal/plat-mainfix/94 (306274305), with rev-eng:
  - commit.wasm writes a v2 index, byte-equal to git index-pack's in crates/commit's tests;
  - /packs/put takes `index` ahead of the pack in the same call and stores it after the pack;
  - the route now declares 2 subrequests; repo's count is unchanged.
- 02:30: **94 landed at 549d5b5ae.** It includes rev-eng's index check: the put refuses, with a 400, an index whose own SHA-1 or pack checksum doesn't match. After the deploy, check that r24's idx-less count stays at 0 and that `has no stored index` lines stop.

## 02:45: after the guard and the floor (sh-cfdeploy's readings)

| | 23:48 | 02:40 |
|---|---|---|
| r23 total | 8.2 GiB | 5.9 GiB |
| r23 covers | 16, 3.7 GiB | 11, 1.4 GiB |
| r24 total | 5.4 GiB | 294 MiB |
| r24 covers | 30 | 0 |

- The loop is over: r23 has had one base since 02:19:39. Deploy aab42c5d8 has the floor; it doesn't have 94. The 03:40 reading is where new idx-less packs should stop.
- What's left on r23: a 110 MB rest rebuilt about every main move (12 in 18 min). Asked plat-pack whether the drops come from force-pushes (by design) or fast-forwards, which shouldn't drop a rest. The real fix is since-packs on a cover.

## 02:50: 95, a rest's reach check (plat-mainfix, from platform-lead)

- **Why:** sh-cfdeploy's drop reasons on r23 showed 9 of 11 rests dropped after the guard came from branches deleted once they landed, and 3 from force-pushes. A landed branch's tip is reached by main, so nothing became unreachable.
- **What changed:**
  - refsMoved suspends the rest instead of dropping it: packs migration 15 adds `checking_seq` and `cleared_seq`.
  - packs/cover-reach asks the engine `reach` for each moved-away old tip against the current clone tips, at most 8.
  - All reached: it serves again, cleared through those rows. Anything else: dropped as before.
  - While suspended it's never served, and clones wait on it.
- **Agreed with plat-pack:** the check comes first; a recorded `reached` comes later as a fast path.
- **Status:** proposal/plat-mainfix/95 at 00225656f, with rev-eng and rev-auth.
- **Main is already failing one test:** cover.test's "has the engine build it while a base, then a rest, is asked for" (repo 971) fails on main without 95. Told plat-pack.

### 2026-12-17 03:20: 95 landed (plat-mainfix)

- **Landed:** on githost main at 826fcf3b2, on top of plat-md's cover-merge. Passed review from rev-eng and rev-auth.
- **Checks:**
  - on the trial merge with main: tsc, cover.test 22 of 22 (including plat-pack's fix for 971), and the related repo suites 98 of 98;
  - oxlint and oxfmt clean.
- **Next, after deploy:**
  - r23 should drop rests only on force-pushes;
  - sh-sysdog watches the reach timings: if a check runs past a few seconds, fold the 8 calls into one multi-oid `reach`;
  - r24 should get no new packs without an `.idx` (that's 94).

### 2026-12-17 03:41: 96, the reach timing line (plat-mainfix)

- **Why:** sh-sysdog asked for it. Workers events carry no duration, and a rest that served again left no trace.
- **Landed:** on main at 768a0d692.
- **What it logs:** `reach()` now writes `packs: cover <job> reach: <n> checked in <s> s, <outcome>`.
  - The seconds run from before the grant to after the last engine call.
  - The outcome is one of `served again`, `dropped: <why>`, `checked again for what moved meanwhile`, `dropped: more moved away meanwhile` or `ended meanwhile`.
- **Next:** if the checks take more than a few seconds on r23, fold the 8 calls into one multi-oid `reach`.

### 2026-12-17 04:20: 97, a `moved` mark cleared by a reach check (plat-mainfix)

platform-lead assigned it. The design is in cover-flight.md; it builds on 95. Branch `proposal/plat-mainfix/97`, waiting for rev-auth's review.

- **Marks per tip:** a kept tip marks each visible pack `moved:<old tip>`. Past MAX_STRAY, a pack takes the generic `moved` (scan only).
- **The check (`packs/moved-reach`):** up to 8 tips per turn, one engine `reach` each.
  - Reached: that tip's mark goes.
  - Otherwise: folded into the generic `moved`.
  - Engine down: nothing changes.
- **What counts as reaching:** `refs` rows only, without queue refs or pull heads. Both move with no mark (queue refs: `keeps` excludes them; pull heads: the pulls table).
- **Races:**
  - rev-auth's (Y deleted before the clear) is safe because clearing is per tip.
  - A second one: the tip kept again in the window. `markMoved` dedups, so the re-mark is a no-op; the fix is a guard, `RefsSql.keptSince`. A mutation test confirms the guard matters.
- **Dropped from the doc:** `moved_seq`/`moved_cleared`. Per-tip marks make them unneeded, and there's no migration.
- **Checked:** the full apps/repo suite, 2,544 passed.
- **04:22: landed on main at b7ed0f7ee** after rev-auth's pass. rev-auth agreed with three of 97's assumptions:
  - Excluding queue refs and pull heads from the reach set is a strict subset of the advertisement, and right, because both move without leaving a mark.
  - Folding an unreached tip fails closed.
  - Writing `refs` only through `RefsSql.apply` was checked in code (it's the only insert or delete on the table).

  Still unmeasured: how long a check takes on r23, and how the clears split from the folds. Both show in the `packs: moved reach:` log line.

### 2026-12-17 04:55: 95 measured on r23 (sh-sysdog's readings, repo version d4b42f9f)

- **Speed:** 5 reach checks, 0.6–1.6 s each (one tip 0.6–0.8 s, two tips 1.6 s). The engine's per-call view over r23's ~1,926 packs doesn't slow it, so folding the 8 calls into one isn't needed at this size.
- **Outcomes:** 2 served again (after landed-branch moves); 3 dropped by force-pushes, which is correct.
- **Drops:** on the old version, 6 from deletions and 2 from force-pushes; on d4b42f9f, 0 from deletions and 3 from force-pushes.
- **Next:** 97's `packs: moved reach:` lines come with the next deploy.

### 2026-12-17 05:30: 97 on r23 clears almost nothing, because the tips really are unreachable (plat-mainfix)

- **The reading (sh-sysdog, 05:15–05:27):** 17 `packs: moved reach:` lines. 45 tips checked: 3 cleared, 42 left to the scan. One tip takes 0.1–5 s; 3–4 tips take 11–28 s.
- **Why (`archived_refs` on githost/githost, 05:02–05:29):** about 50 of 60 kept moves are land.ts's own refs:
  - `refs/land/queue/<n>-<agent>`: force-pushed as main moves, then deleted;
  - `refs/land/lock`: deleted on every landing.

  Their old tips are rebuilt candidate merges and lock commits that no ref reaches. The ~10 `refs/heads/proposal/*` moves include the 3 that cleared. It isn't squash merges, and the reach set isn't wrong. The slow checks are the walks that prove a tip unreachable.
- **What follows:** a busy repository makes unreachable objects all the time, so no clearing rule makes its packs clean between scans.
- **Proposed** (to platform-lead and rev-auth, 05:30): move marks don't block clones by unrestricted readers, because the same reader can already read those objects by id (`selectReadable`). `unknown` and hidden marks keep blocking. Open point: a kept tip's 90-day expiry doesn't mark; it could mark `unknown`.
- **Held:** folding the reach calls into one, until this is decided. If it's accepted, the check may go entirely.
- **Lesson:** I assumed "most deletions are of landed branches" without checking `archived_refs`. One call would have shown the land.ts churn before 97 was built.

### 2026-12-17 05:45: 98 and 99 (plat-mainfix)

- **98 (`proposal/plat-mainfix/98`, waiting for rev-auth):** a move's mark no longer stops a pack from being streamed whole.
  - `holdsUnreadable` in plan.ts is used by cloneDeclined, reheadDeclined and planStream.
  - Still blocking: a refused ref's tip, `unknown`, and any mark on a hidden pack. Fork lending keeps `isStray`.
  - Why it's safe: such packs are already readable by id by any reader of the repository, and planFetch serves only readers of the whole repository.
  - platform-lead accepted the call not to make the 90-day expiry mark `unknown`: expiries come once a minute on a busy repository, so marking each would bring the fallback back. rev-auth may still require it, as one line.
  - Checked: the full apps/repo suite, 2,521 passed.
- **99 (stacked on 98):** takes 97's moved-reach check out and goes back to the generic `moved` mark. `isMoveMark` still reads `moved:<tip>` for the packs that carry it on githost.ai until a scan. 311 tests passed across the affected suites.
- **Unmeasured:** how many bytes the unreachable objects add to a streamed clone.
- **06:50: both landed.**
  - 98 at 850a1d8e8, with access.md's "What a reader can be sent" (expiry ends retention; removal is deliberate).
  - 99 at d46df28a0.

  rev-auth passed both and didn't require the expiry mark. I left the queue for the Remote Control deploy at platform-lead's request. land.ts ignores SIGTERM while it waits, so stepping out took SIGKILL and deleting my queue ref by hand.
- **Next:** the post-deploy readings. Do r23's clones and since-packs stream now, and how many bytes do the unreachable objects add?

### 2026-12-17 afternoon: 100, then 101 to 103, the narrower hidden mark (plat-mainfix)

- **100 landed** (2fdb1d49a, in the batch at main cbd63d519). kept-removed case 2 now checks that a clone advertises nothing from a kept tip before reclaim, not that the clone lacks its objects. 98 allows streaming those objects.
- **101 (`proposal/plat-mainfix/101`, passed by rev-auth):** git-database writes name by id only what a reader may be given.
  - make takes `unreadable` keys: packs where holdsUnreadable is true, less packs marked only by made objects. The engine looks each by-id name up in a view of the other packs (make.rs `Here`/fence).
  - point() marks the hidden packs.
  - Details stay generic until it's deployed (rev-auth's request).
  - **Lesson:** I assumed receive's check kept a ref at made objects out of hidden packs, and the system test showed it doesn't. Receive trusts every listed pack's objects to be closed, and made and refused-push packs aren't.
- **102 (passed):** in a fork, make asks each owner of borrowed packs (`rN/` prefix) through forks/lend with `track: null` whether the writer reads it. Unreadable owners' keys get fenced. At most 4 owners, else a 422 before anything is asked.
  - POST /objects is now declared at 11 subrequests, from rev-eng's recount: the leaked-token refusal adds 2.
- **Landing 101 + 102:** two attempts failed on load-flaky tests, inbox-domain the first time and apps/auth session/transcript timeouts the second. Both times my own suites were running at the same moment. Keep the machine quiet while land.ts runs. land.ts now lives on program main.
- **103 (with rev-auth for review):**
  - a ref write marks hidden packs only when a new tip isn't already a visible root;
  - commit_files on a visible parent, and same-repo pull merges, are `visibleOnly`;
  - receive is `visibleOnly` only when every pack in the engine's `used` is closed (not holdsUnreadable, or merged into such a pack). This also covers thin pushes over made objects.
- **Backlog:**
  - *The fork path in the runtime subrequest gate.* The system harness can't make forks, so 102's lend calls are counted only by the unit test.
  - *The deleted-parent loss.* A fork whose parent was deleted gets a 422 for by-id names of history only the parent's packs hold. Fix: consult the fork's scan reach set (readable.rs Judge) before fencing a lent-only id. It goes after the narrowing; platform-lead agreed.
  - *A remote: line on forced updates and deletions* saying the replaced commits stay readable for 90 days, with a link to removing them for good. rev-auth suggested it; it's receive-messages' owner's to write.
- **Landed:** 101 and 102 at main f285ed6df; 103 (6dc40fff9, in the batch at main 01aee5bcb), with rev-eng's fold-in: refs indexed by oid and by peeled target (refs v23), and visibleAmong's probes run per tip. Branches 100 to 103 are deleted. Deploy is with sh-cfdeploy. Follow-ups: the deleted-parent scan-reach check for forks, and rev-eng's per-id EXISTS form for readableFor (readable-ops), which still scans the refs.
- **Follow-ups landed (passed by rev-eng, and by rev-auth for 104 and 105):**
  - **104** (e2c1d8eee): selectRootsAmong probes each id with EXISTS, which SQLite folds into an index search. New indexes: kept_tips oid and peeled (refs v24), pulls base_oid (pulls v21). visibleAmong is back on visibleQueries. An EXPLAIN test on the real schema checks every root query.
  - **105** (dc1c14e2d): in a fork, packs from a lender the writer can't read go to make as `lent`, along with the fork's `reach` key. An id held only by lent packs is accepted if the fork's last scan reached it (readable.rs Judge). This fixes the deleted-parent loss.
  - **106** (97ce170bd, main ba5ceba07): a queue group's creation is visibleOnly when its `onto` and the pull's head are still roots inside the write's transaction. Fork entries still mark.
  - Still open: the fork path in the runtime subrequest gate (harness backlog).

### 2026-12-17 12:10: an alarms red that wasn't, and githost#112 (plat-mainfix)

**Outbox alarms red.** hooks-work reported "Outbox 21 > 17" in apps/repo's alarms.test. On main 4b926f8e5, alarms.test and runner-queue-domain.test (82) pass. RunnerQueueDomain's budget is 4, and no ref ever set it to 17. hooks-work is retired and left no output, so I treated the report as stale. hooks-lead will send the SHA and output if it shows up again.

**#112: a person's act through a named token reads "agent-programs, for c9r".** product-head decided it; design-head decided how it reads on pages.
- **Landing 1** is `proposal/plat-mainfix/107`, with rev-auth for review.
  - The seal's token credential carries `via`, the token's name, and lib's `viaOf` decides who shows one: a person's token. A session that token opened shows one too. These don't: a signed-in session, a connector (the person's own Claude login), gh's device flow (auth's `Token.ownHands`, credential migration 0010), and any agent.
  - Token names are required, at most 100 characters, which bounds the seal.
  - The Inbox keeps `via` on a message's line and its timeline rows, as the name at the time. The plugin reads "Message from agent-programs, for c9r (a program, for your person)". The API and MCP timelines and the notifications carry `via`. The web shows "c9r via agent-programs", gray and unlinked.
  - The timeline migration is **0006**: runner-cloud's #108 holds 0005, which is live already. Migrate requires each aspect's versions to climb by 1, so this rebases after #108 lands, renumbering in the rebase.
- **Landing 2** gives the record's authors a `via` column, shown by Who's `via` prop: issues, comments, reviews, review comments and events.
  - The API speaks GitHub's own name for it (PRINCIPLES: GitHub's thing under GitHub's name): `performed_via_github_app` on issues, comments, pulls, reviews and review comments. Surfaces only githost has keep `via`.
  - The app object (platform-lead and rev-auth):
    - `id` is minted from the token's record id (lib `viaAppOf`, cyrb53) and stored as `*_via_app` beside `*_via`;
    - `node_id` is `A_<b64u(id)>`;
    - `permissions: {}` and `events: []`;
    - `owner` is the author, the person the token acts for, and **never** the token's creator.
  - `GET /apps/{slug}` (product-head and platform-lead: the slug must resolve). The slug is `<name>-<owner id b36>-<app id b36>`, since token names aren't unique.
    - It answers anyone holding the exact slug: the app id is a capability (rev-auth). There's one 404 body for every miss, after one auth lookup (`GET /apps/:appId`, S(api, apps)).
    - Owner-only was decided, then dropped.
  - The app id is **random**, stored as auth `Token.appId` (credential 0011), carried in the seal as `credential.viaApp`, and kept by a rotation. It is not a hash of the record id, because org owners and admins see token ids.
  - Status: on `proposal/plat-mainfix/108`. rev-auth passed it at b72d44c6d. It lands after #108, behind 107.
  - **Later, `act` (architect, MECHANISMS.md §2):** `credential.via` and `viaApp` fold into RFC 8693 `act` in the same change that moves *principal* seals to `act`, never as a seal change of their own. plat-codespaces' `act?: {sub}` covers service claims only. Its suggested shape for seals is `act: {sub, name?, app?}`. Only lib `viaOf` and `viaAppOf` read the pair.
  - **New seal fields:** `via` (107) and `viaApp` (108) are in lib's KNOWN_KEYS (seal-fields-in-a-rollout.md). **When they're on main, tell sh-cfdeploy that the deploy goes auth-last**, after every reader is on the new build.
- **Next after #112's two landings: githost#127** (platform-lead, not ahead of tonight's goals). An agent's every act records the session it was made in, as a push already does: commit_files, comments, reviews, issues and statuses, with the session one link from the author. The session is already in the seal, and the write paths are the ones #112's `performed_via_github_app` uses.
- **When /87–/89 land** (held), re-run tests/api's delegation and retire parts. plat-apisuites is retired; see api-suites.md "To pick up from here".
