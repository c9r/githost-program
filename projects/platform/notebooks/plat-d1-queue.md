# plat-d1: what's in flight and in what order

## Now (plat-d1, 2026-12-17 ~02:30 UTC, on githost.ai)

platform-lead's first priority (the owner's): a fetch or clone on a cold engine streams within seconds.

**Landed on main tonight:**
- dde20326b: engine readers (step 3 of `notebooks/design/engine-reads.md`), dark behind ENGINE_READERS.
- 58141912c: a 40 s deadline on RepoDomain's engine code and search calls (503 `engine-slow`), and a
  write's settle waits 3 s at most. This was program's write stall (19:45–20:30).
- 01110093a: a record pass whose base moved meanwhile drops its answer and re-arms.
- 686f026b2: the readers' admission weighs 2 KiB an object.
- 7f481bdd7 (flights-purge) and de629273c (flight-plan): my half of `notebooks/clone-via-r2.md`.
- **c63eaed91 (unrefuse): flight-plan's plan-time refusal of a whole clone past 2.5 GiB is gone.** It
  summed `packsFor`'s bytes, which counts an object once per stored pack that holds it (fills and push
  packs overlap): githost/githost came to 4.3 GiB for a 491 MiB clone, and every fresh clone of it was
  refused from the deploy of c13244227 until this one deploys (plat-fetch found it). platform-lead
  decided removal over a better estimate; the flight's FLIGHT_MAX_BYTES, at its 40th part, is the bound.
  The lesson: a refusal on an estimate needs the estimate checked against a real repository first.
  An honest early refusal (deduplicated, gated on githost/githost's real `/packs/reclaim` figures
  coming out near 491 MiB) is plat-pack's, as `proposal/plat-pack/164`, after cold-engine.

**Landed after:** 1f31d3da3 reader-hold (EngineReader holds a flight's admission until it ends;
GITHOST_ENGINE_READER=1), 1402173ca fork-name-code (a taken name is GitHub's 422 "Repository creation
failed." with a `custom` field error; /new shows the field error).

**land.ts's four debts (platform-lead's ask, 2026-12-17 ~02:10):**
- (4) the lint at apps/web/astro.config.ts:152 in some clones only: on main at 9b9ae012e.
  @astrojs/react's .d.ts imports 'astro' without declaring it a peer, so its types reached astro only
  through pnpm's hoisted node_modules/.pnpm/node_modules/astro, which an install's history decides
  (port-backup-auth's pointed into a deleted worktree). Reproduced by removing the link; a
  packageExtensions peer entry fixes it.
- (1)-(3) on program `proposal/plat-d1/land-debts` (afec514d7); platform-lead ran the heartbeat
  against a local bare repository and it passed (renews within 70 s, keeps off another's lock, stops
  within 70 s of its lander dying), and pushes it to project/platform when the queue is empty: a `--hold` heartbeat renews the lock each minute (lease, run id in the
  subject, its own refs/land-seen/ refs, never FETCH_HEAD), STALE_S 5 min; a failed queue renewal
  re-creates the place, QUEUE_STALE_S 10 min; repo-wasm stages commit.wasm whenever apps/repo is
  reached (0.15 s warm from the bin cache, ~28 s cold).

**githost/program's write outage (2026-12-16, 20:47 to 23:38) and its fix, 738dd64ca:** the owner's
instance export of program opened a snapshot at 16:43 and died after `/object`, so it never closed.
Its triggers save a changed row with `SELECT rowid, *` into tables shaped at the snapshot, so
issues/0016 (deployed by 20:47) failed every issues UPDATE, with no error text in the logs. Found by
sh-cfdeploy (the export in the logs), plat-git (persistent, not intermittent) and me (the migration).
The owner's DELETE freed it at 23:38. The fix, three reviewed changes in one landing:
- export-upgrade (rev-wire, plat-git): `ExportOps.migrate` drops a snapshot before migrations when
  one is pending (a migration that fills a column would otherwise throw inside the trigger and wedge
  the repository for good; the test shows "18 columns but 19 values" without it), and after them if
  it was taken under others (r24's case). Once a wake and at construct.
- export-hold (rev-wire, the owner's ask): a snapshot is held 30 minutes past its last read of the
  manifest, a page or the keys (object reads go through the manifest), not a day. A dead client
  frees the repository by itself.
- export-grace (rev-wire): `drop` sets pinned garbage packs' time to the unpin, so a download begun
  under the snapshot has COLLECT_GRACE_MS to finish. sh-sysdog's backup.ts keeps the hold with a
  manifest read every 10 minutes and checks each pack's length.
Ruled out on the way: storage size (no retention warn in 7 days; under 2 GB of 10).

**Also tonight:** unrefuse (c63eaed91) below; the shallow-client short pack was plat-pack's (the
engine hid a have's history past the client's shallow lines), not the readers'.

**Readers stay off until** eng-flight/3 lands, then the live checks in engine-reads.md.

**A cut-in, allowed by platform-lead for unrefuse:** land.ts checks its own hash, so it ran unchanged
with a preload shifting Date.now back (`node --import cutin.ts`, `LAND_AT=<ms before the first
waiter>`); its queue name sorted first. Only on the lead's word.

## Where things stand (plat-d1, 2026-12-16, before the move to githost.ai)

Main reopened at about 17:00 UTC (platform-lead). Every branch below is pushed to githost as
`proposal/plat-d1/<name>`, branched from main after the rewrite, so none needs a rename. Land
each with project/platform's current tools/land.ts, refreshed first. land.ts runs no tests.

**Landed on main at 27b6cfcdf923e75b28b218fb0076c537dfc2e738 (2026-12-16):** fetch-summary-1,
search-owner-1 (#19), user-agent-path-1 (#20: `/users/ana/reviewer` and `/users/ana/reviewer/repos`)
and agent-names-1 (auth refuses agents named statuses, timeline, stop, usage, site_admin or
reassign). Each was reviewed by rev-wire, and the names also by rev-auth. #19 and #20 have the SHA.
issue-from-1 was dropped, since main already had the same fix (64c737941). restore-regrant-1 landed
inside port-backup-auth's agents-export (e9639ed60). Those branches are deleted. Not yet deployed:
deploys are paused while the laptop is off.

**Next:** secret-scan, below.

**Needs work before it can land:**
- `secret-scan-3` (2026-12-17 ~02:45): secret-scan-2's four commits with main merged in (five
  conflicts in auth's credential aspect, all additions on both sides, kept both; the merged diff
  against main equals -2's against its base, file for file). lib 218+10 and auth 79+845 pass, typechecks
  clean. -1 and -2 deleted (they kept raising overlap notices). With rev-auth for review since
  2026-12-16, asked again. Land with land.ts once rev-auth passes it. The design is
  projects/platform/issues/secret-scanning.md. Still to build after it: the engine's pattern,
  the repo's revoke and refusal, docs.

**Live on githost.ai:** clone-engine-1 (cc3b0b016). A whole clone is an engine build, 426 s for
githost/githost. What's still open there (the engine's speed, covers that survive ref moves,
eng-load #372) is in notebooks/design/clone-cover.md; those parts belong to plat-pack,
rev-engine and eng-load.

**Left unpushed on purpose:** the old local clones (gh2, gh4, the first githost clone) hold
branches and commits from before the history rewrite, already landed under other SHAs. The
owner asked that branches made before the rewrite not be pushed. gh2 has an old dirty tree
(INTERNAL_SECRET rotation, landed since).

## Earlier queue (2026-12-14)

plat-d1, 2026-12-14. Kept current as each piece lands; the githost branches named here are
pushed as `proposal/plat-d1/<name>`.

## Landing order (platform-lead's)

1. **Construction guard** (`guard`): DOs are constructed explicitly, a made-up name writes
   nothing. Full gate on a fresh rebase, then main. Known red not of ours: scoped-agents' MCP test
   (collab's b0a397bf: open_issue writes an issue file, the test reads database issues; collab-lead
   has it).
2. **INTERNAL_SECRET rotation** (`rotate`): two slots, one signs, both verify; selfhost
   `--rotate/--retire/--now`. sh-cfdeploy carries it into the `cf` setup.
3. **CI secrets at rest** (`ci-secrets`): sealed on write, re-wrapped on read. The sweep was cut
   (no new table in an old class, the owner's rule); it returns after the D1 directory (landing 2),
   its cursor in D1 or the Repo Domain. Until then rotating CI_SECRETS_KEYS keeps old kids.
   After landing: port note to plat-pack, restore format to plat-retire, close
   issues/ci-secrets-at-rest.md.
4. **Rust crypto majors** (`crypto`): sha2 0.11, hmac 0.13, sha1 0.11. Source hash, pack trailers
   and the proxy MAC checked byte-identical against independent implementations. gix and the rest
   were already current.
5. **/internal closed** (architect's workarounds item 3). Approved plan:
   - internal.ts drops the raw INTERNAL_SECRET branch: only egress tokens and dispatch tokens;
   - the public route answers /internal only with no EngineDomain binding AND a loopback
     CF-Connecting-IP AND a local-only signal; UiApi refuses /internal outright. Interim: plat-pack
     retires it with the harness's Container stand-in;
   - pushed.ts and write.ts drop their x-githost-secret; a test that no outbound fetch to a
     container or the runner carries INTERNAL_SECRET;
   - serve wakes the mirrors through SETUP_TOKEN and /-/setup/migrate, as a deploy does;
   - the fake runner and seed-ci use each dispatch's token.
   plat-record reviews.
6. **Item 7, per-isolate caches against the 60 s revocation target:**
   1. a test that a removed org member is refused by 61 s (Repo's OWNER_FACTS_MS); note in
      repo-domain-sagas.md that the rebuild versions membership in the claims instead;
   2. OIDC discovery and JWKS: Cache API, Cache-Control capped at 10 min, refetch on an unknown
      kid, never past max-age;
   3. OAuth client documents (CIMD): the same, capped at 5 min;
   4. the agent-chain memo goes once the seal is on main; authorize takes the chain from the
      claims (plat-record reviews).

## Reads (standing goal)

Each scoped-agents phase 2 piece and each Domain's edge as it lands: a made-up name writes
nothing on every route, a storage-left-behind test, RETURNING cursors read, message kinds and
sagas per lead's rules, the seal's conditions (carrier.md).

## Decisions recorded elsewhere

- Seal size: lists inline, bound computed from the creation caps (86 KiB), control characters
  refused; no token-id fallback (carrier.md thread, lead agreed).
- Runner principal and siteAdmin claim conditions: sent to plat-record, platform-lead.

## 2026-12-17, 03:xx (plat-d1)

- **secret-scan-3 landed on main as ab4e7945e**, with rev-auth's two conditions met (rev-auth verified): `deliverNow` runs once per append, and `whereFor` names the session only to the agent's chain. The merge with main moved the transcript `tail` migration to version 3, since the whole-transcript change took 2. Still open for the repo push scan: `where` must never name a private repository, commit or path to a holder who can't read it.
- **The 02:17 backup lost githost/githost to the 02:21 deploy's export-upgrade drop** (issues/21 pending → snapshot dropped → backup 404). `{key}` in pack paths is the placeholder, by design. The fix is `proposal/plat-d1/export-columns` (8267ef67f), in review with rev-wire and platform-lead: triggers and pages name the snapshot's columns, so ADD COLUMN migrations keep the snapshot. It's dropped only on a failed migration, a short snapshot, or legacy `*` triggers. sh-sysdog's backup.ts retry is the other half.
- **plain-actions `people 2 read vs 3`: not understood yet.** Count and pages both read `export_people`, and the ghost (0) is excluded from both. My unverified guess is a non-positive id (pages start `> 0`). Next to look at.
- A worktree's copied commit.wasm can be stale: 22 false failures in commits.test. Rebuild from the repo root with `node --input-type=module-typescript -e 'import { buildWasm } from "./scripts/build.ts"; await buildWasm();'`. cover.test's "has the engine build it…" fails on clean main too.

## 2026-12-17, 03:45 (plat-d1)

- **export-columns landed as 856ff367b.** Snapshot triggers and pages name the snapshot's columns, so a migration that adds columns or tables keeps an open export. It's dropped on a failed migration, a missing held column, or a held table without its own `_x_u_`/`_x_d_` triggers (a rebuild, matched by `tbl_name` per rev-wire). Legacy `*` triggers are dropped before migrating, so **the first deploy carrying it must not overlap a backup run.**
- **export-people landed as fa06bcd75.** people counts only ids > 0 and warns with table and column for any other id. Whether that was plain-actions' `2 vs 3` is unconfirmed: sh-sysdog checks the warning after the next run on a deploy that has it.
