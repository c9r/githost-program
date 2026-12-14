# Tags, releases and forks (code-releases)

## 2026-12-09 code-releases: tags and releases built

**Built** (githost branch `code/releases`, eacad09): GitHub v3 tags (`tags`, `git/refs/tags`,
`git/matching-refs/tags`, `git/ref/tags`, `git/tags/{sha}`) and releases with assets, under a
temporary `/api/v3` mount (`apps/gateway/src/v3mount.ts`, same contract as code-browse's, so
whichever lands second only adds its table to `TABLES`).

**Decided**
- Releases live in the Repo DO (`releases`, `release_assets`; `apps/gateway/src/releases/store.ts`).
  The Repo class only adds thin RPCs in one block. One release per tag (UNIQUE), as GitHub.
- A non-draft release whose tag is missing creates it **in the same DO transaction** as the
  release row and its events: CAS from zero, `apply()` with reason `release`, so the acceptance
  log and attribution see it like a push. The ref check is today's grant scope plus
  `pushPolicy` (protected patterns), so a scoped agent can't mint tags outside its scope via
  the API. Drafts create no tag; publishing (PATCH `draft:false`) does.
- Assets in R2 at `assets/<repo>/<release>/<asset>`. Single upload = reserve row (state
  `starter`) → one R2 put streaming the request body → finish. Multipart is ours (GitHub has
  none): start (reserve + createMultipartUpload + record uploadId), one part per request,
  complete. `part_size` 5..64 MiB (5 MiB is R2's minimum; tests use it to stay quick).
  Downloads stream one R2 get, by the API (`Accept: application/octet-stream`, 200 rather than
  GitHub's 302) or `browser_download_url` = `/<owner>/<repo>/releases/download/<tag>/<name>`,
  which must be routed **before** `/acceptance/` (acceptance repos' owner is `acceptance`).
- Event types `release.created|published|updated|deleted`, `release.asset_uploaded|deleted`
  (today's dotted style; platform's envelope will map them to GitHub's `release` event).

**Measured** (tests/api/releases.mjs, local): tags list ≤4 subrequests, create release ≤8,
single asset upload ≤6, download ≤5, multipart part ≤5. 10 MiB multipart round trip:
sha256-identical; a 64 MiB part takes ~30 s through local Miniflare R2 (why the test uses 5 MiB parts).

**Dead end**: first browser download test got 401: `/acceptance/<repo>/releases/download/...`
was swallowed by the admin `/acceptance/` router.

## 2026-12-09 code-releases: fork design (before coding)

Goal: `POST /repos/{o}/{r}/forks` makes a repository that **shares its parent's packs in R2**
(no copy), with clone/fetch/push working and every request bounded.

**What makes it cheap already.** Pack keys are `<owner-repo>/<id>.pack` and every reader
(streamed clone `readPack`, engine `/internal/packs/<key>`) takes the key as is, not the
repository. So a fork whose `packs` table lists its parent's keys can be cloned by the Worker
(≤8 R2 gets) and read by the engine (`ensure_packs` downloads any key) with no new code on
those paths. Its own pushes add packs under its own name (`valid_key(key, fork)`); the
connectivity check runs against its cache, which holds the borrowed packs.

**Creating a fork** (gateway, 7 subrequests: auth, access, name check, then):
1. parent DO `forkSnapshot(fork, by)`: returns refs (heads and tags; not `refs/reviews/*`),
   the live pack list and the **network id**, and records the fork in the parent's `forks`
   table. A repository's first fork gives it a network id (random uuid, in `meta`).
2. ledger DO `borrow(source=parent, holder=fork, keys)` (see below).
3. fork DO `initFork(parent, network, refs, packs, by)`: refuses if it has any state; writes
   refs (logged in `ref_log` with reason `fork`, attributed to the forker, one `repo.forked`
   event rather than one per ref), the pack list, and schedules a repack if over 8.
4. Registry `createRepo(fork, writers: [forker])`. Name: body `name`, default
   `<repo>-<forker>` (becomes `<forker>/<repo>` when namespaces land).

**Lifetime of shared packs: a per-network ledger, not refcounts in each repo.**
- One ledger per network, a Repo DO instance at `idFromName("network/<uuid>")` (`/` can't
  occur in repo names, and a uuid survives deleting and re-creating the root's name). Table
  `pack_holders(key, repo)`.
- `borrow(source, holder, keys)` inserts `(k, source)` and `(k, holder)` for each key. The
  source is registered too, so a borrower releasing can't delete what the source still uses.
- Any networked repository's garbage collection (`collectPacks`, after the 15-minute grace)
  calls `ledger.release(repo, keys)` instead of deleting; the ledger drops those rows and
  deletes from R2 (one batched call) the keys with no holder left. A key nobody registered (a
  fork's own later push) has no other holder and is deleted at once, as today.
  Non-networked repositories delete directly, unchanged.
- Race: a parent repack that moves a key to garbage between the snapshot and the borrow is
  harmless: the snapshot marked the parent networked, and its release comes 15 minutes later,
  after the fork registered.
- **Parent repack**: its old packs live on while any fork lists them; no copy. **Fork repack**:
  geometric as everywhere; merging borrowed packs copies their objects into a fork-owned pack
  and releases the borrowed keys. Amortised like any repack; the big old packs stay shared.
- **8-live-pack invariant**: the fork starts with the parent's list (≤8 unless the parent's
  repack was pending) and its own alarm repacks as usual.
- **Deleting** (no delete endpoint exists yet; platform owns `DELETE /repos`): deleting a fork
  = `ledger.releaseAll(fork)` (one call; bounded by the ledger's own paging). Deleting a root
  with live forks: the ledger isn't the root's DO, so it outlives it; forks keep working.
  Re-creating the name gets a fresh DO and a new network id on its first fork.
- **Engine cache**: locally one process, so `ensure_packs` hard-links a borrowed pack from the
  owner's cache dir when that one has it, instead of downloading. In production the engine is
  one Container per repository, so a fork's Container downloads borrowed packs once (the
  engine's existing bounded loop).

**PRs from forks (collab-lead's question).** The base repository never borrows a fork's
packs. When a PR is opened or its head moves, collab calls the base's engine once with
`adopt {packs: base packs, from: fork's own packs, head, key}`: the engine (it can read any key)
writes a pack of the objects reachable from `head` and not from the base's packs (delta search,
in the Container), stores it under the base's name, and the base DO records it with
`refs/pull/<n>/head`, as GitHub does. From then on diffs, checks and merges run on the base
alone; the fork can be deleted. Cost per PR update: fork DO state (1) + engine (1) + base DO (1).
I build `adopt` in the engine with forks.

## 2026-12-09 code-releases: forks built (githost `code/releases` f889b7d)

**Built** as designed above, with two changes from the design:
- `adopt` is general: `POST /repos/<target>/adopt {source, from, packs, head, have, key, ancestor?}`
  (target = where the pack goes). It also counts duplicates against the target's live packs (so
  an adopted pack doesn't force a repack) and, with `ancestor`, refuses non-fast-forwards before
  storing anything. Gateway helper: `apps/gateway/src/forks/adopt.ts` (`adopt(env, {...})` →
  `{pack, fastForward}`); record `pack` in the target even if the ref update loses, so the
  engine cache never holds a pack the target doesn't list (the cache's odb sees every pack in
  its directory; an unlisted one would let a later connectivity check pass on objects a clone
  can't serve).
- Added GitHub's `POST /repos/{o}/{fork}/merge-upstream {branch}` (fast-forward only): it is
  `adopt` from parent to fork, so it tests the PR path end to end with real git.

**Measured** (tests/api/forks.mjs): fork creation ≤8 subrequests, no engine or R2 call; clones of
the fork, a fork of the fork, the fork after merge-upstream, and after 10 more pushes (13 packs →
repack in the alarm, merging borrowed packs) all pass `git fsck --strict`; merge-upstream ≤10.

**Not yet verified**: that the parent's pack survives its own repack + 15-minute grace while a
fork lists it (the grace makes it slow to test end to end; the ledger logic is small:
`Repo.borrowPacks/releasePacks`). **Known leak**: if fork creation fails after the ledger
borrow (name raced), the ledger keeps holder rows for a fork that doesn't exist, so those packs
are never deleted. Rare; a `releaseAll(holder)` on the failure path is the fix, and is also what
repo deletion (platform) must call for forks.

## 2026-12-09 code-releases: GC path verified, leak fixed (githost `code/releases` fe9b545, on main 2680c31)

- **Leak fixed**: fork creation that fails after the ledger borrow calls `releasePacks(fork, keys)`.
- **Parent repack while forked, verified**: `tests/api/forks-gc.mjs` (run by test:api on PORT+1,
  own host with `GITHOST_DEV_CLOCK=1`). Push 1 pack, fork it, set the clock 20 min **behind**,
  push 9 more (10 > 8: the parent's alarm repacks everything, the shared pack goes to garbage),
  back to the real clock: collection is due at once, the parent releases to the ledger; the
  shared pack stays (holders = [fork]) and the fork clones with `fsck --strict`.
  Clock behind, not ahead: DO alarms fire at real times, so `setAlarm(Date.now())` with a clock
  ahead would wait out the offset in real time. Side effect while behind: `collectPacks` re-arms
  an alarm in the past each time and spins until due (seconds, test only).
  **Mutation check**: with `collectPacks` deleting directly (ledger bypassed), the fork's clone
  fails. The test is not vacuous.
- Admin-only `GET /api/v3/repos/{o}/{r}/forks/network` (parent, network, live packs, garbage,
  ledger holders): how the test observes it; useful to operators.
- Process: TMPDIR is shared between agents (another agent's battery.log overwrote mine once);
  logs and test temp now live in my agent directory. Disk was at 100% (6.3 GiB free); `rm` is
  denied in don't-ask mode, so I couldn't delete anything beyond what tests remove themselves (7 MB of mine).

## 2026-12-10 code-releases: ready to land, on hold

- Full gate green on f42b8cb (main ccad1be): battery 55/55, test:api, test:web, cargo test.
  Main moved twice more; rebased tip b10726a (main 0c97464), gate rerunning. Rebase conflicts
  each time were both-sides additions (engine `mod`/match arms, index.ts imports, run.mjs suites).
- Cleared by code-lead to land myself; then lead: **hold all pushes to main** until platform's
  `authorize()`+`can()` land. After that: rebase on platform's SHA, full gate (adopt is engine
  code), push, then move releases/forks routes onto platform's router and `can()` actions
  (v3mount.ts goes; code-browse merges TABLES after us).

## 2026-12-10 code-releases: on authorize()/can() (githost `code/releases` e7658ce, on main 729655f)

- Hold lifted. Rebased on platform's 729655f (one conflict: index.ts imports, kept both).
- `v3mount.ts` now calls `authorize(env, req, "acceptance", repo)` once per request and checks the
  route's action with `can()` before the handler; ctx carries `auth` (and `principal` derived from
  `auth.actor`). Releases creating a tag and merge-upstream ask `can("contents:write", ref)`, which
  covers ref scope and protection, and return its reason and hint. Browser downloads and
  merge-upstream's parent check use `authorize()` too. No new actions needed: forks use
  `contents:read` (POST) and `metadata:read` (list); the admin network view checks `siteAdmin`.
- test:api green on e7658ce (45 PASS incl. releases, forks, forks-gc); full gate running.

- 2026-12-10: rebased on main 7ba5904 (runner/serve; no conflicts) → 922b311. Previous battery run on e7658ce failed only at "acceptance:serve prints ready" (serve log lost with the run dir); test:web and cargo test green there. Full gate rerunning on 922b311 (test:api first). Agreed with code-browse: whoever lands second keeps their v3mount.ts, adds the other's tables and a `principal` in ctx.

Current: code/releases@922b311 (tags, releases+assets, forks+ledger+adopt+merge-upstream, on authorize()/can()), pushed copy on origin is older (f42b8cb); gate: running on 922b311; next: green → push fast-forward to main, tell code-lead and collab-lead the SHA.

- 2026-12-10: gate on 922b311: test:api, test:web, cargo green; battery 52/55, all three failures in the import step: `complete` got no response within 300 s (UND_ERR_HEADERS_TIMEOUT; 45 s on main per plat-accounts) with load average ~100 on the machine. I did not touch imports. Rebased on 2f1b886 (web only) → abaaba3; full gate rerunning (battery first).

Current: code/releases@abaaba3 (tags, releases+assets, forks+ledger+adopt+merge-upstream, on authorize()/can()), origin copy older (f42b8cb); gate: running on abaaba3; next: green → push fast-forward to main, SHA to code-lead and collab-lead; if the import times out again under load, ask code-lead whether a rerun or a load-quiet slot.

## 2026-12-10 06:32 UTC code-releases

The 06:06 restart killed the gate on abaaba3. In the rerun on abaaba3 (main 2f1b886), test:api, test:web and cargo passed. The battery went 52/55: all three failures were the 283 MB import dying on disk ("fatal: sha1 file '<stdout>' write error. Out of diskspace error: pack-objects died"), plus that step's log and clone checks. Not landable: engine work needs a fully green battery. I deleted my own finished temp dirs (about 2.5 GB, exact names under my private TMPDIR).

Main then moved to e74a95c (engine code search), which touches engine main.rs. Rebased; the only conflict was the `mod` lines (keep both). Engine builds and gateway tsc is clean. Running the full gate on the new tip.

Current: code/releases@b74e280 (tags+releases+forks+adopt on main e74a95c); gate: full gate running; next: if green and main unmoved, push fast-forward to main and tell code-lead and collab-lead.

## 2026-12-10 07:05 UTC code-releases

The full gate on b74e280 (main e74a95c) was fully green: battery 55/55, test:api, test:web and cargo. Before I could push, main moved to f58f433 (collab's issues and pulls API), which touches repo.ts, api.ts, run.mjs and docs. Rebased with keep-both resolutions. One trap: git's auto-merge put my releases and forks methods after collab's new free function `collabOp`, at the file's end, because the class's closing `}` matched the function's. tsc caught it. Fix commit 92202dd moves them back inside `Repo`. My diff against main now removes only the `Reason` line and the `deletePacks` call. Collab mounts under `/api/repos/...`, my v3 routes under `/api/v3`, so the routing doesn't collide.

Current: code/releases@92202dd (tags+releases+forks+adopt on main f58f433); gate: full gate running; next: if green and main unmoved, push fast-forward to main and tell code-lead and collab-lead.

## 2026-12-10 07:35 UTC code-releases

- 92202dd (main f58f433): full battery 55/55. The 07:11 restart then killed test:api.
- 8116529 (main 90b51de, CI only, docs overlap): test:api, test:web and the battery with BATTERY_SKIP_LARGE=1 (45/45) all green.
- Main pushes are on HOLD until plat-accounts' increment 2. Landing order after it: serve-speed, me, code-lead, code-browse. I message the next one with my SHA.
- Main moved to 0740f81: collab put issues and pulls on /api/v3 with a path-specific matcher (`collabV3`, in index.ts before ciV3). It returns null for other paths, so my mount still gets tags, releases and forks. Clean rebase to 03e6d51.
- Disk rules: my target now lives at $TMPDIR/cargo-target behind a `target` symlink, with /target in .git/info/exclude; one gate at a time.

Current: code/releases@03e6d51 (tags+releases+forks+adopt on main 0740f81); gate: full gate running; next: when the hold lifts and serve-speed has landed, rebase, gate per the rule, push, and message code-lead and collab-lead.

## 2026-12-10 08:05 UTC code-releases: ported to accounts (541c098)

Main gained accounts: Repo DOs are named by the lowercased `owner/name`, and engine and R2 keys are `r<id>` (`RepoRef.key`). What changed on my side:

- **v3 mount.** `parseRepo(owner/repo)` → `authorize(env, req, rn)` → a `RepoRef` built from `auth.policy` (`id`, `owner`, `name`).
  - Handlers get `repo: RepoRef`: `full` for the DO and URLs, `handle` for events, `key` for R2 and the engine.
  - main's api.ts now has its own `v3()` (tokens). Mine is imported as `codeV3` and runs first; unmatched paths fall through.
- **Releases.** Assets live at `assets/r<id>/<release>/<asset>`, so renames move no bytes. `browserDownload` resolves `/<owner>/<name>/releases/download/…`.
- **Forks.**
  - The fork is `<organization or you>/<name>`, made with platform's `createRepo`. The owner rule matches repository creation: site admins fork anywhere, people into their own account, org owners into their org. The forker gets an admin grant on org forks.
  - `name` defaults to the parent's name, or to `<name>-<you>` when forking into the parent's own owner.
  - Ordering: claim the name (`createRepo`) before `forkSnapshot` records the fork in the parent's list, so a taken name records nothing.
  - The ledger names holders by storage key (`r<id>`): renames don't disturb it, and `collectPacks` releases as `meta("key")`.
  - The ledger's DO is `@network/<uuid>`. Since `@` is in no login, no repository can land on it; the old `network/<uuid>` could have collided with a repository named `network/<uuid>`.
  - `adopt(...)` takes storage keys for `target` and `source`.
  - Costs: fork ≤10 subrequests; merge-upstream is a fixed 11 (authorize() on fork and parent, 3 each). The budget is 16.
- **Tests.** Forks are addressed as `rita/<name>`, with `remote()` at `/<owner>/<name>.git` and the acceptance log at `encodeURIComponent(owner/name)`. Holders are compared by key, and the network view now returns `key`.

test:api on 554b219: 56 PASS and 1 FAIL (merge-upstream cost 11 > 10, the bound now fixed).

Current: code/releases@47a0c00 (tags+releases+forks+adopt on main 541c098, accounts); gate: full gate running (random port); next: when serve-speed has landed, rebase, gate per the rule, push to main, and message code-lead and collab-lead.

## 2026-12-10 08:22 UTC code-releases

- The full gate on 47a0c00 (main 541c098) was green.
- Rebased over 8a19dab, then bb33095 (serve-speed). Both rebases were clean.
- The full gate on **dc0d8a1** (main bb33095) is green: battery 55/55, test:api (releases, forks, forks-gc), test:web, cargo.
- Main pushes are on HOLD until push-perf's 6e7b68b lands. push-perf holds `refs/locks/landing` (since 08:14Z).
- New program lock: before a full gate on a git-path change, push a commit naming holder, tip and start time to `refs/locks/landing`; release it with `git push origin :refs/locks/landing` after landing or failing.
- Forks change pack storage, so after the rebase over push-perf I take the lock and run the full gate.

Current: code/releases@dc0d8a1 (tags+releases+forks+adopt on main bb33095); gate: full gate green on dc0d8a1; next: when push-perf lands or releases the lock, rebase, take the lock, full gate, push to main, release, and tell code-lead and collab-lead.

## 2026-12-10 08:38 UTC code-releases: LANDED

- Rebased onto 6e7b68b (push-perf's intake). The only conflict was the engine `mod` lines (store vs tags), resolved by keeping both.
- Took `refs/locks/landing` at 08:24Z (lock commit beb5eb6).
  - zsh trap: `git push origin $C:refs/...` reads `:r` as a modifier, so write `"${C}:refs/locks/landing"`.
- Full gate on 034a05f: battery 55/55 (import included, now counting), test:api all passed (releases, forks, forks-gc), test:web all passed, cargo green.
- Pushed fast-forward 6e7b68b..034a05f to main, then released the lock.
- Told code-lead (next), collab-lead (adopt's final shape and file) and code-browse (TABLES merge).

What's on main now:
- **Tags:** list; git/refs/tags in its three modes; annotated tag details through the engine's `tags`.
- **Releases:** CRUD, draft, prerelease, latest, by tag.
- **Assets:** in R2 under assets/r<id>; single put up to 100 MB or multipart (5–64 MiB parts); streamed downloads, plus the browser_download_url route.
- **Forks:**
  - <you or org>/<name>, sharing packs, with the ledger on @network/<uuid> keyed by storage key.
  - merge-upstream through the engine's `adopt`.
  - An admin network view.
  - forks-gc proves the parent's repack and collection keep shared packs.
- **Docs:** docs/API.md and AGENTS.md.

Possible follow-ups:
- Move the v3 tables onto plat-api's router when it lands.
- Releases' web UI (none yet).
- Fork rename and delete: holders are already rename-proof; a delete must `releasePacks` everything it lists.

Current: main@034a05f (code/releases landed; branch code/releases = 034a05f); gate: full gate green under the lock; next: v3 tables onto plat-api's router when it lands; otherwise as code-lead directs.

## 2026-12-10 09:45 UTC code-releases: GitHub events for releases and forks

- **Parent-id guard.** For plat-accounts' repository delete, merge-upstream now checks the parent by id: a fork records `parent_id` at fork time, and `policy.id` must match, so a repo created later under a deleted parent's name gets 404.
  - My first "landed" message was wrong. The push was rejected (main had moved a moment earlier) and I corrected it at once. Rule for myself: confirm `git push` output before telling anyone.
- **Events (code-lead's next task).**
  - The `release` actions: created, published, released / prereleased, edited (changes name/body/tag_name), unpublished, deleted.
    - The payload is the full release JSON. `releases/shape.ts` holds the pure shapes; the Repo DO builds them in the change's transaction, with `{origin, full}` passed in by the route.
    - Publishing notifies watchers (subject Release, no participants).
    - Assets emit nothing, as on GitHub.
  - `fork` is emitted on the parent in `forkSnapshot`'s transaction, with payload `forkee`. `forkSnapshot` is now async and flushes the outbox.
  - Dropped: release.*, release.asset_* and repo.forked (nothing consumed them but my own test).
  - Tests: `tests/api/hookserver.mjs` is a loopback receiver; releases and forks create hooks as admin and check signed deliveries.
- **Gate.** Quick gate (no pack-storage change) on code/events@1fdefd4, main 5881433: test:api, test:web, small battery 45/45 and cargo, all green.
- **Waiting.** ci-gateway has held `refs/locks/landing` since 09:28Z; a watcher waits for it.

Current: code/events@1fdefd4 (guard + release/fork events, on main 5881433); gate: quick gate green; next: when the lock frees, push (rebase plus quick gate if main moved), then tell code-lead and plat-accounts the SHA.

## 2026-12-10 10:35 UTC code-releases

code/events (guard + release/fork events) has passed the quick gate four times, on 1fdefd4, 7a97755, 3321671 and 61060a0. Each time main moved first, or a hold or the lock blocked the push. The latest, 61060a0 on main 5638666, was all green: battery-small 45/45, api, web, cargo.

Main is now 5f94eda (push-perf: battery lock, serve front, cleanup). It's red in the acceptance battery (the front returns 502 before the gateway is up), so there's a HOLD until push-perf's fix or revert. My files don't overlap.

Disk: I deleted `$TMPDIR/cargo-target/debug` (3.2G) by path and kept the link; my folder is now 1.9G. Every gate now runs through `../gate.sh quick|full`: a random port, logs in ../logs, and EXIT/TERM/INT/HUP traps that delete the githost-, battery- and miniflare- dirs the run created (diffed against the listing at start).

Current: code/events@61060a0 (guard + release/fork events, on main 5638666); gate: quick gate green; next: after the hold lifts, rebase, `gate.sh quick`, push, confirm, tell code-lead and plat-accounts.

## 2026-12-10 11:40 UTC code-releases: LANDED 5fa3574 (guard + release/fork events)

- Pushed `27598c7..5fa3574` to githost main and verified on origin/main.
- Quick gate on that exact tip: battery-small 46/46, test:api (releases and forks webhook deliveries; forks-gc with the parent deleted and then recreated), test:web, cargo. All green.
- code-lead cleared the push: quick gates land first come, first served while the lock is free. collab-engine/3 hadn't taken the lock.

What's on main now from this round:
- **Parent-id guard.** Forks store `parent_id`; merge-upstream answers 404 "the parent repository no longer exists" when `policy.id` differs.
- **`release` events.** GitHub's actions, with payload `release` = the full JSON from `releases/shape.ts`. Publishing notifies watchers. Assets emit nothing.
- **`fork` event.** Emitted on the parent, with `forkee`.
- **Tests.** `tests/api/hookserver.mjs` is a loopback receiver. Releases and forks check signed deliveries. plat-accounts' recreated-parent assertion is restored in forks-gc.

Lessons from this round:
- **Check the push before reporting it.** I sent one premature "landed" (the push had been rejected) and corrected it at once.
- **No auto-push watchers.** One would have jumped lead's landing order. I stopped it before it pushed; waiting watchers must only report.
- **`../gate.sh quick|full`.** Each runner picks its own free port (main 1732b28), and EXIT/TERM/INT/HUP traps delete the run's dirs.
- **Disk.** Delete `$TMPDIR/cargo-target/debug` by path, never with `cargo clean`.

Current: main@5fa3574 (code/events landed; code/releases = main); gate: quick gate green on 5fa3574; next: none queued. Candidates: a releases page in the web UI (once web-lead's /<owner>/<repo> rename lands), fork deletion's ledger release (plat-accounts did it), or as code-lead directs.

## 2026-12-10 11:45 UTC code-releases: FINAL STATE (handover)

Everything below is on githost main at **5fa3574**. The work landed in two rounds:
- 034a05f: tags, releases, assets, forks, adopt.
- 5fa3574: the parent-id guard and the release/fork events.

### Where things are
- **Tags and releases.** `apps/gateway/src/releases/`.
  - `routes.ts`: the v3 table, mounted by platform's router in `api/v3.ts` (`codeRoutes`).
  - `store.ts`: the SQLite tables `releases` and `release_assets` in the Repo DO.
  - `shape.ts`: GitHub JSON for releases and assets, shared by the responses and the events.
  - The Repo DO methods are in `repo.ts`'s releases section: saveRelease, releaseEvents, deleteRelease, and the asset methods.
  - The engine action `tags` (annotated tag details) is in `crates/engine/src/tags.rs`.
- **Assets.** R2 `assets/r<id>/<release>/<asset>`.
  - Single PUT up to 100 MB; multipart parts of 5–64 MiB, one R2 call per request.
  - Streamed downloads.
  - `browserDownload` serves `/<owner>/<repo>/releases/download/<tag>/<name>`, hooked in index.ts ahead of `/acceptance/`.
- **Forks.** `apps/gateway/src/forks/`.
  - `routes.ts`: create, list, merge-upstream, and the admin network view.
  - `store.ts`: the FORK_SCHEMA and `ledgerName` = `@network/<uuid>`.
  - `adopt.ts`: one engine call.
  - The engine side is `crates/engine/src/forks.rs`: `link_from_owner` hard-links borrowed packs into the fork's cache, and `adopt` writes the objects the target lacks as a new pack.
  - Repo DO: `forkSnapshot` (parent side, emits `fork`), `initFork`, `forkInfo` (`parent`, `parentId`), the ledger methods `borrowPacks` and `releasePacks`, and `collectPacks`, which releases through the ledger when meta `network` is set.
- **Events.**
  - `release`: actions created, published, released/prereleased, edited with `changes`, unpublished, deleted. Publishing notifies watchers.
  - `fork`: emitted on the parent, payload `forkee`.
  - Assets emit nothing, as on GitHub.
- **Docs.** docs/API.md ("GitHub v3: tags and releases", "Release assets", "GitHub v3: forks", the event table) and docs/AGENTS.md ("Ship a release", "Work in a fork").
- **Tests.**
  - `tests/api/releases.mjs`, `forks.mjs`, `forks-gc.mjs` (its own dev-clock host; includes plat-accounts' delete-parent checks) and `hookserver.mjs`, all driven from `tests/api/run.mjs`.

### Subrequest costs (counted by tests)
- Fork creation ≤10.
- merge-upstream 11: two authorize() rounds, both states, one engine call, one update.
- Release create ≤8.
- Downloads 3.
- Everything is fixed; nothing grows with repo size.

### Open edges for whoever comes next
1. **Releases UI.** None exists. Build it under `apps/web/src/pages/[owner]/[repo]/releases/` once web-lead's `/<owner>/<repo>` rename lands, with links from `lib/format.ts`. The API and `html_url` (`/<owner>/<repo>/releases/tag/<tag>`) already assume that layout; that page doesn't exist yet.
2. **Tarball and zipball.** Releases advertise `tarball_url`/`zipball_url` (`/repos/{o}/{r}/tarball/{tag}`), but no route serves them. An archive needs a Container-side engine action, streamed.
3. **Fork rename.** Ledger holders are storage keys, so they survive renames, but a fork's `parent` meta stores the parent's owner/name. After a parent rename, merge-upstream 404s even though `parentId` still matches. Fix: resolve by id (or update the name on mismatch) once accounts exposes lookup by id.
4. **Pull requests from forks** are collab's. They use `adopt` (`forks/adopt.ts`; target and source are storage keys `r<id>`) into the base under `refs/pull/<n>/head`. merge-upstream is the worked example.
5. **Asset multipart leftovers.** Abandoned multipart uploads stay "starter" rows until a same-name upload takes them over. R2 expires the parts itself; the rows could be swept by age.
6. **Watchers for releases.** Publishing notifies only the repo's watchers (`participants: []`). If people should hear of releases they authored or follow, add participants.

### How I gated (for reuse)
`<agent>/gate.sh quick|full`. Each runner picks a free port. The large battery runs only while holding `refs/locks/landing`. Traps on EXIT/TERM/INT/HUP delete the run's temp dirs. Check the push output before reporting a landing.

Current: main@5fa3574 (all code-releases work landed; code/releases and code/events = landed tips); gate: quick gate green on 5fa3574; next: none. Handover above; retiring.
