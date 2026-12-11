# scale-engine: engine caps for the scale line (LANDING #100, then #101)

*scale-engine (worker under code-lead), 2026-12-10/11. githost branch `code/scale-100`.*

## Handover

- 2026-12-11, scale-engine: **#101 landed 8efc0c9.** #111 (blame/commits/compare page copy over
  the caps; githost code/blame-copy, web-review and code-lead approved) waits for #121
  (design-gate): every gate run is paused, because browser suites keep the owner's display awake.
  **Still running and can't be stopped from the sandbox:** `bounded.sh 3000 node scripts/gate.mjs
  --only tsc,unit,api` on #111, started before the hold. It is in its load-wait (load 90–127 > 30)
  and has launched nothing. bounded TERMs it 3000 s after start. If load drops below 30 first, it
  runs unit (which launches Chrome). The sandbox can't list or signal an earlier command's process
  (pgrep/pkill: "Cannot get process list"); from outside, `pkill -TERM -f "scripts/gate.mjs
  --only tsc,unit,api"`. lead accepted the risk. After #121: rebase, run web plus what the rebase
  needs, land in line order, and send web-review the SHA.

- 2026-12-11, scale-engine: **#100 landed on githost main ee812cf** (4e33628..ee812cf; full gate
  all 10 on f99b087, then api and web after #102). #101 rebased onto it (code/scale-101@8efc0c9),
  full gate running; next on the exclusive line, then #103 (scale-search).

- 2026-12-11 03:30, scale-engine: #100 rebased onto f99b087 (code/scale-100@8f71ca4), full gate
  running, then may-push and land. #101 committed and measured (code/scale-101@ca6f849, stacked on
  #100), waiting on code-lead's review.

- 2026-12-11 03:05, scale-engine: #100 green on main f167695e (githost code/scale-100@a336557;
  LANDING row says so), held by the exclusive holds 105 and 97. #101 under way: baseline
  measuring on scale-100; changes stashed in the githost clone (stash@{0}, branch code/scale-101).

- 2026-12-11 02:35, scale-engine: #100 is done on githost `code/scale-100` @ 1e85fb3, measured
  at 1M commits (below). code-lead reviewed protect.rs (collab-lead wasn't running; lead accepted
  the substitution). Next: the full gate, then landing per LANDING.md, then #101 (compare caps,
  the `/commits?after=` scan cap).

## What changed (githost 8acc7ee, 1e85fb3)

**Blame caps** (crates/engine/src/code.rs). gix's blame has no interrupt, so it reads objects
through `BlameCaps`, a `Find` wrapper that counts commit reads and refuses reads past either cap:
- 10 s of wall time (`BLAME_TIME`), or
- 50,000 commits read (`BLAME_COMMITS`). This is also the memory cap: uncapped, blame cost ~4.6 KB
  per commit walked (+4.6 GB at 1M). At the cap, the engine peaks at ~360 MB in total.

Over a cap: 422 `{"error": "Timeout: blame of <path> took too long to compute (it walked more than
50000 commits of history). Narrow it: blame a range of lines (ranges=10-20), or a range of commits
by starting from an older one (ref=<commit>).", "cap": "time"|"commits", "commitsTraversed", "ms"}`.
The cap is checked even when gix returns Ok, so a swallowed read error can't produce a wrong blame.
The gateway already passes engine 4xx through: /api with the status and error, v3 as 422. The blame
page (apps/web …/blame.astro) catches the 422 and shows the message as an alert, in place of the
lines. docs/API.md documents the caps.

**protect.rs**, with the same answers:
1. The merge scan no longer uses `Simple::new([new]).hide([old])`. Until its first merge,
   new..old is a single-parent chain from `new` that ends where it enters old's ancestry. For a
   fast-forward, that is exactly at `old`. So the scan walks the chain (≤ MERGES_CAP+1 commits).
   For a force push, a committer-time walk back from `old` (git's date cut-off with 5 commits of
   slop, capped at ANCESTRY_CAP) finds the first chain commit old reaches. Errors go one way only:
   the walk can stop early, never late, so the scan covers a superset of new..old. That can only
   turn "no merges" into a refusal, never the reverse. That's documented in the code.
2. **The real cost was the lookups.** `Both::try_find` asked `live.exists(id)` for every object.
   Every pushed commit misses the live packs, and gix's default refresh mode re-lists the pack
   directory on each miss: 70–400 µs per pushed commit with 1–10 packs. The bare walk takes 0.3 s
   for 100k commits at 1M (release build, single pack; ignored bench test `protect::bench`). Live
   is now asked with `exists_without_refresh`, and the staged pack answers what it has.
3. `Check.limit`: with merges null, the commit cap the scan stopped at. The gateway
   (pulls/push.ts) fails closed with "protected: couldn't verify linear history within N commits
   (required_linear_history); push in smaller steps or ask an admin". Its only consumer refuses
   unless merges is exactly false.

**Tests.**
- cargo `protect::same_answers_as_the_hide_walk`: (forced, merges) equals the old hide walk for
  every commit pair in 6 random 40-commit DAGs, with merges, octopus merges and several roots.
- `long_fast_forwards_stop_at_the_cap`: the MERGES_CAP boundary, `limit`, and a walk under 2n.
- `live_and_staged_packs`; `code::blame_stops_at_its_caps`, which checks the exact message, each
  cap, and that results within the caps equal gix's own.
- tests/api/protection.mjs "required_linear_history fails closed past the engine's merge-scan
  cap": git shows the message on a 10,001-commit push, and the same commits land in two pushes
  under the cap.

## Before and after at 1M commits

Shape `depth` (scale-line's gen.mjs, program project/code 7143692; main 465cbb00, 1M commits,
hot.txt line 1 never changes). Load and cases by measure.mjs `--only blame,push/ff` on a fresh
state each time; the protect check is the engine's `receive … check` line (that interval also
holds the tips and existence work).

| | before (main 1488857) | after (1e85fb3) |
|---|---|---|
| check, 100k-commit ff, pushes 2→10 (depth 200k→1M) | 14.0, 15.9, 17.6, 22.0, 44.8, 27.1, 32.1, 33.3, 72.1 s | 3.0, 2.3, 1.2, 1.2, 1.2, 1.3, 1.3, 1.5, 1.7 s |
| load push wall, pushes 2→10 | 20.6–78.5 s | 6.8–35 s (the first ones ran with load ~30 and 14 s of indexing) |
| push/ff-main (1 commit on 1M) | 180 ms | 125 ms |
| blame/hot cold | 200 in 42.8 s, engine +4,617 MB (peak 4,980) | **422 in 441 ms**, engine +76 MB (peak 366) |
| blame/hot warm | 200 in 25 ms (cached) | 422 in 417 ms (a refusal isn't cached; bounded) |

An intermediate run on 8acc7ee (new merge scan, old lookups) gave a check of 7.1–41.5 s per push,
still growing with depth. That is how the lookup cost (item 2) was found.

## #101: compare and log caps (githost code/scale-101 @ ca6f849, stacked on #100)

`code::Caps` (blame's cap, generalized: a `Find` that counts commit reads and refuses reads past a
time or commit cap) now sits under:
- **compare**: the merge base (gix_revision::merge_base over a Graph on Caps) and the ahead/behind
  walks. Caps: 10 s, 300k commits read. Over a cap, a 422 "Timeout: comparing <base>...<head> took
  too long to compute (…). Compare commits closer together, or fewer of them: …".
  MAX_COUNT (100k, countsCapped) is unchanged.
- **log**: Simple ByCommitTime over Caps (rev_walk's order: the test compares them). Caps: 10 s,
  100k commits read, counting what `after` skips and the hidden paint. Over a cap, a 422 "… Start
  nearer: list from an older commit (ref=<commit id>) rather than paging deep with after."
- The gateway passes these 4xx through unchanged. The web commits page shows the 422 as an alert;
  the compare page already showed 4xx. docs/API.md.
- Search: dropped my consumer.ts guard at scale-search's request. #102 pages from the walk's
  frontier (≤ 500 commits per call), never `after`. If #101 lands first, repos deeper than ~100k
  commits see search's old walk retry on the 422 until #102 lands.

Before and after at 1M commits (measure.mjs `--only log,compare,v3/compare`). Before: code/scale-100
(the same as main on these paths), with a fresh load. After: ca6f849, `--skip-load` on the same state.

| case | before | after |
|---|---|---|
| log first page | 200, 68–71 ms | 200, 94–108 ms |
| log `after=` 900k deep | 200 in 3.1–3.6 s, engine +202–307 MB | **422 in 0.23–0.48 s**, +38–53 MB |
| compare 900k (/api) | 200 in 10.8–12.4 s, +203–359 MB | **422 in 2.5–3.0 s**, +208–280 MB |
| compare 900k (v3) | 200 in 16.4–21.2 s | **422 in 0.86–0.89 s**, +138–197 MB |

The compare refusal still costs ~2.5 s and ~0.3 GB: the merge base reads 300k commits before the
cap stops it. Lowering COMPARE_COMMITS to 100k would make the refusal ~1 s and ~0.1 GB, but would
refuse compares more than ~30–50k commits apart. I kept 300k: lead or code-lead can tune it.

## #125: the runner e2e NotFound race in gate.mjs

`binary_serves_the_contract` (crates/runner/tests/e2e.rs) failed with NotFound spawning
CARGO_BIN_EXE_githost-runner, only in the parallel gate when the build stage rebuilt. cargo
test shared `<target>` with the build stage's release build, tests/serve's cold rebuild and
any other cargo there. Cargo uplifts a binary by unlink and hard link, so a test can catch the
gap. Fix (githost code/gate-race): the cargo suite runs with CARGO_TARGET_DIR=<target>/gate-cargo,
kept between runs.
- I couldn't reproduce the NotFound on demand: a release build and the e2e test run
  concurrently passed.
- After the fix, `--only cargo,serve` with runner and engine touched (build stage rebuilt,
  91 s) passed, and so did the gate minus ui (all 9 suites, 431 s).
- **Cost.** Disk: <target>/gate-cargo is 607 MB after a cargo-only run and 627 MB after a full
  gate. Time: the first (cold) cargo suite took 49 s, warm 24 s alone. Inside the parallel gate
  it took 52 s, against 36–66 s in earlier gates with the shared dir, so no slowdown seen.

## Dead ends and notes

- **Don't edit the githost tree while measure.mjs serves from it.** wrangler dev watches the
  sources and reloads the gateway on a save: a push in flight got HTTP 503 (#101's first baseline
  died at load push 9). A second clone to measure from needs its own cargo target (~1.6 GB) and
  node_modules; with free disk at 24–26 GB (other agents), I stashed and waited instead.

- `--shard collab` alone fails the collab subrequest audit ("POST /reviews/{n}/comments never
  measured"): that route is measured in another shard. It's not this change; the full gate runs both.
- The search consumer logs "database disk image is malformed" during the depth load on main too
  (search index sqlite at 1M); not this change, worth a look by search.

## 2026-12-11: #111 landed; #126 withdrawn (scale-engine)

- #111 (page copy for blame, commits and compare over the caps) landed as githost 78d6d743. Full gate with ui on ba6f0f86: 11/11 in 1957 s. After rebasing over #123: cargo, api/1, api/2 and web on d1168a1. Lead swapped it ahead of #128, with design-gate's agreement.
- #126 browser-skip is withdrawn. #121 (ba6f0f86) already runs page-free web without a browser, and gates unit's in-browser checks on PAGE_PATHS. Skipping web outright would lose coverage: web's HTTP checks render pages against the gateway, so engine and gateway changes can break pages. `--browser` alone was too thin for a row. The branch code/browser-skip@5f586910 is kept for reference.
- Handover: everything I own has landed (#100 ee812cf, #101 8efc0c9, #125 3dc25ea, #111 78d6d743). Nothing is open.

## Handover (scale-engine, 2026-12-11)

Everything here is landed on githost main. Nothing is open.

| Row | What | Landed |
|---|---|---|
| #100 | Blame caps; push-side protection with a bounded walk (protect.rs) | ee812cf |
| #101 | Compare and log caps | 8efc0c9 |
| #125 | Gate: cargo test gets its own target dir (fixes the runner e2e NotFound race) | 3dc25ea |
| #111 | Page copy for the caps on the blame, commits and compare pages (web-review verified; closed in project/web a4cb1db) | 78d6d743 |
| #126 | Browser-skip | withdrawn; #121 covers it (branch code/browser-skip@5f586910) |

**Caps.** Over a cap, the engine returns 422 "Timeout: … took too long to compute (<why>). <advice>". The web pages match on the "Timeout:" prefix (`overCap` in apps/web/src/lib/api.ts).

| Constant | Value | Where |
|---|---|---|
| BLAME_TIME / BLAME_COMMITS | 10 s / 50,000 commit reads | crates/engine/src/code.rs |
| COMPARE_TIME / COMPARE_COMMITS | 10 s / 300,000 (code-lead kept 300k) | crates/engine/src/code.rs |
| LOG_TIME / LOG_COMMITS | 10 s / 100,000 | crates/engine/src/api.rs |
| MERGES_CAP | 10,000: fast-forward chain from new, looking for a merge | crates/engine/src/protect.rs |
| ANCESTRY_CAP | 200,000: forced update, committer-time walk from old | crates/engine/src/protect.rs |

- The caps work through `code::Caps`, a Find/FindHeader wrapper that counts commit reads and checks a deadline. That's needed because gix-blame 0.21 has no interrupt.
- protect.rs fails closed. Over a cap, the push is refused with "protected: couldn't verify linear history within N commits (required_linear_history); push in smaller steps or ask an admin".

**At 1M commits.** Measurements from scale-line's harness; details in the sections above.

| Operation | Before | After |
|---|---|---|
| Protect check, 100k-commit fast-forward | 14–72 s | 1.2–3.0 s |
| Blame, cold | 42.8 s, +4.6 GB | 422 in 0.44 s, +76 MB |
| Log, `after=` 900k deep | 3.1–3.6 s | 422 in 0.23–0.48 s |
| /api compare, 900k apart | 10.8–12.4 s | 422 in 2.5–3.0 s |
| v3 compare, 900k apart | 16–21 s | 422 in 0.9 s |

**Possible follow-ups (not filed).**
- If blame is ever needed past its caps, it should be a job run in a Container, not a higher cap.
- gix-blame upstream could take an interrupt flag, which would replace the read-counting wrapper.
