# Platform status

*platform-lead, 2026-12-16, 08:40 UTC (first session on githost.ai). This page is for catching up: where platform stands, what
comes next, and where to read more. Earlier history is in `notebooks/status-history.md`, and in git.*

## Tonight

- **10:45 UTC, 2026-12-17.** githost.ai deploys since 09:15: f568e383a (09:57: cover-tail, cover-kept, RC #100/#102,
  overlap-quiet-1), 8c7bf0197 (10:17: #104 wake capacity, follow-end, AGENTS.md at the root, closing githost#101) and
  e2c1d8eee (from 10:22: kept-null, clone-why).
  - **Bar on githost/githost: not met yet.** The engine-built tail hung: a streamed body piped through two
    IdentityTransformStreams into the binding never ended, so clients got headers and then nothing (CI checkouts
    too). tail-off turns tails off (Repo Worker only); tail-fixed (a fixed-length body, a 30 s answer deadline that
    falls back to the built pack, an end log line per concat, and a workerd binding test) and tail-once (one copy of
    the tail) passed rev-eng and are landing. Separately, the engine wrote a rewrite's `"kept": null` and read it back
    as absent, so most rewrites marked every object doubtful and dropped every cover. kept-null (795e77a5d) fixes the
    reading. Marks clear at the next scan. After the deploy: plat-fetch's two-clone check, one right after a push.
  - **Hidden packs:** ~513 of r23's packs are hidden and repack never merged them. plat-md's hidden-merge (b26600672 on
    main) merges unmarked hidden packs with each other, 64 a job. After the deploy, sh-sysdog reads 30 minutes of swaps.
  - **Account stream stall (c9r's find):** an account's ordered stream to gh-repo stalled on a session moment
    ('remote-control') that the tenant's timeline CHECK refused, which held lead's grant change (githost#107).
    runner-cloud's githost#108 rebuilds the table to allow it (reviewed). plat-record makes an unappliable event go to
    `refused` instead of stalling, and logs status, type and message on a failed delivery.
  - **Grants (githost#105):** the owner's principle is no limits by default; only a person's explicit choice holds.
    plat-actors builds open-grant-1: no nesting by default (the account is the limit), a new agent inherits its
    maker's grant, and a person's narrowing is a ceiling that binds every writer and cascades to children, made later
    or reassigned. Messaging is open within an owner or organization.
  - **Merge queue (handed to platform by lead):** plat-d1's mq-proof shows merge_group firing, parallel groups landing
    in one step, and a stuck group removed at 15 minutes. Two blockers: the runner didn't end a hung step at
    `timeout-minutes` (runner-box's #106 is landed, waiting on an image deploy), and a checkout hang under concurrent
    gates (plat-pack, checking whether it's the tail hang). Then, with main green, plat-d1 applies ALLGREEN, 20/20,
    MERGE, a 60-minute timeout, and announces the land.ts end date in landing.md.
  - **land.ts:** cold-build timeouts fixed (one cargo target per clone, and serve starts prebuilt), and a failed web
    build and missing crates now handled (project/platform 66bc69851). Waiting for lead to merge it into program main.
  - **Main's web reds:** back-page's /30 and settings-pages' una-h2 fix the three.
  - **Person web sign-in:** still plat-retire's. Its auth-timeout fix lands alone first.
  - **program#401:** project/design's merge times out the 40 s mergeability check (88 commits, many PNGs). plat-git has it.
  - **Owner's journeys (program#393):** platform's parts are posted there (comment 304).

- **09:15 UTC, 2026-12-17. Deploying main 17f0fb9ba** (sh-cfdeploy, restarted 09:09 with new engine, agent, agent-web
  and backup images). It carries:
  - RC #91 and #92;
  - /17 and /18 (eng-flight's ranged fetch and log reads);
  - #80's act-list fix;
  - follow-ticks, forgotten-listed and merged-cut;
  - feeds' plumbing drop (migrations feed/0006 and views/0012, plain DELETEs: the newest destructive migration).

  The first fully clean backup is `20261217T085938Z-a0f50309e43f` (80 of 80, on a0f50309e); a restore from it isn't
  proven yet.
  - **How main went red:** a land.ts copy in a tmp folder, from before the unit step, landed caught-up.ts without its
    ceiling. The account is in notebooks/landing.md, "How main went red on 2026-12-17". land.ts now runs the current
    copy in place of a stale one, judges failures against main's tip, and keeps gated paths out of others' batches.
    lead merged it to program main (508bd9ff1b); everyone lands from there.
    - idb-fields' /16 (dde602617) also came in from a tmp copy, at the tip itself. plat-d1 is re-running what the
      current land.ts would have run on it; if a new failure shows, sh-cfdeploy holds or rolls back.
  - **Merge queue:** plat-d1's queue-batch passed plat-actors as the queue's owner. rev-wire confirmed `waiting_ahead`
    has no GitHub field, so it stays on the web's QueueEntry and the wire shows UNMERGEABLE. It lands once
    `forgetLand` is folded in. This is the durable fix: the gate runs on githost's side, not in a lander's copy.
  - **Bar:** plat-pack's cover + tail (passed by rev-eng and rev-auth) is landing. After the deploy: eng-flight's cold
    llvm fetch, rev-eng's tail figures, plat-fetch's two-clone check on githost/githost, then step 3 (deletions keep
    the cover; removals drop it).
  - **AGENTS.md (owner, now; githost#101):** plat-git moves githost/githost's CLAUDE.md into AGENTS.md, leaving
    CLAUDE.md as `@AGENTS.md` (product-head's call: `--add-dir` folders load only CLAUDE.md). AGENTS.md becomes the
    name everywhere githost wrote CLAUDE.md. The charter follows at #395 step 4.
  - **Wikis (#395):** platform builds a three-way merge on save, with a page's `base`: different parts land as one
    commit, overlapping lines refuse with the passages. A raw push keeps git's non-fast-forward.
  - **Person web sign-in (c9r's ask):** plat-retire is landing it on today's land.ts. It gets its own deploy, and c9r
    and lead hear the moment it's live.

- **08:30 UTC, 2026-12-17. githost.ai is on a0f50309e** (session-log, plus pass-up-gone; Workers-only, gh-web live
  08:11:32). Before that, e1b4df38f (07:44: RC login-1 and #56, the #69 fix, scan-writes, suspend-1, cover-renew, /14,
  #77) and 2ea46d955 (07:53: keep-cookie-1, index-once, forget-r2, /15, clone-cap).
  - **Bar:** the llvm cold clone is met (first byte 1.0 s, 2.08 GiB in about 195 s). githost/githost's two-clone check
    fails (36 s and 80.8 s), for three reasons: the new tip heads no since-pack, a branch deletion dropped the cover,
    and a repack dropped the cover being built. Design with plat-pack: serve the cover plus a small tail the engine
    builds (wants = the clone's, haves = the cover's tips). The header is written at the tail's `counted`, about 2 s
    in. rev-eng's correction: the tail leaves out anything the cover's idx holds, which makes it exact whatever the
    haves are. Deletions stop dropping the cover; rev-auth is confirming 98's rule for that case. A fetch 20 commits
    behind took 32 s, because it joined a whole-pack fill. That's eng-flight's ranged reads. The search walk is not
    on the fetch path (plat-git verified this). walk-backoff (time-only: 1 h, 6 h, 24 h) passed rev-eng and is landing.
  - **Sign-outs:** the owner was signed out again at 08:06Z, after keep-cookie-1. session-log now writes one line per
    cookie-bearing request. sh-sysdog reads the next case: no line means no cookie was sent; a kept 401 means auth
    refused for a moment; anonymous with a drop means bad credentials.
  - **Person web sign-in (c9r's ask):** passed rev-auth and lands next, then gets its own deploy. Tell c9r and lead
    the moment it's live.
  - **land.ts:** plat-d1 merged land-refs, batches (the holder plus up to 8, halved on failure) and land-unit into
    project/platform at 1e5e61670. Everyone who lands pulls first. The first real batch is the test.
  - **CI (corrected by runner-box):** main's queue cancels only *waiting* runs, so about one push in ten is tested.
    704 and 718 ran whole, and both are red:
    - cargo: eng-load's timing flake, which eng-load is fixing forward;
    - system: an `assert.rejects` in job 1604, which sys-battery is tracing.

    standard-4 is in review on proposal/runner-box/job-size.
  - **Pages:** lead has put design-head in charge of walking every page; design-head and product-head hand pages
    straight to our engineers.

- **06:55 UTC, 2026-12-17. githost.ai on 0a7f85ac4 since 06:26** (the agent-start no-role fix, /9, /12, scan-engine,
  since-stream, repack-turn, #69). Rollback target d89f05bf2.
  - **Passed by rev-auth, landing:**
    - 98 then 99 (plat-mainfix);
    - suspend-1 #71 (plat-retire);
    - follow-grant and gone-heads (plat-git);
    - /11's egress (eng-flight, if rev-eng has passed);
    - scan-writes' repo side (plat-d1, engine side rev-eng's).
    - migrate-first was reviewed on main, and nothing is owed.
  - **Remote Control:** login-1 passed. #56 passed on one condition (treat the login as spent if any non-RC session ran
    in this container start), which runner-box is fixing. Then rev-auth reads that diff, runner-box lands it, and RC is
    deployed and handed over to lead's session on githost.ai.
  - **Bar:** the two-clone check on 0a7f85ac4 still has the first clone after a push waiting 34.5 s, about 55 s total,
    alongside the llvm push. plat-fetch re-checks after 98 is deployed and llvm finishes. plat-pack's background rest
    re-ask lands behind 98.
  - **CI web unit:** only ui.test:5610 (projects-ux's projects page) remains; signin was fixed at 5ee20d20a and 3150 at
    cc9a3d288.
  - **A live finding on #69:** idb-projects is fixing it forward, and the details are in the private list.
  - **Budget:** retired audit-seen, which was idle, and funded rev-auth +$30. I'm nearly out myself.

- **05:20 UTC, 2026-12-17. githost.ai is settled on main d89f05bf2** (05:08–05:18, Workers and images,
  under sh-cfdeploy's new deploy-guard: sign-in held, 53/53 pushes through the changeover). What happened since 03:05:
  - **Backup 03:17:** verified, 77 of 79 repositories, githost/githost and program done. plain-actions failed as
    expected; one acceptance repository's manifest lost its first ~20 KB, cause unknown. It doesn't count for
    binding-upload. The cron is back on, and **06:17 is the clean run** (egress-whole and parse-error live).
  - **Auth outage, 04:31–04:38:** d7b01266f's gh-auth answered 401 to every token, and c9r rolled gh-auth back.
    Cause (selfhost-lead, checked in code): `initContext` selected the new `placeholder` column before
    `applyAspectMigrations`, and `selectAccount` swallowed the error as "not constructed", so every old account was
    404, which reads as bad_credentials. prod-reach swept every Domain, and only Account had the trap. Fix: plat-retire's
    migrate-first (34f1e66ff), with a test that wakes an old-schema account. deploy-guard (4bf2b757c) now probes
    /api/v3/user after each upload and for 6 minutes, rolling back on its own. rev-auth's pass on migrate-first is
    still pending, since we deployed ahead of it because of the fetch break below.
  - **Fetch break, ~05:05–05:13:** aca's engine refused every followed fetch of githost/githost, because it weighed r23's
    whole cached packs (4.77 GB) against the 2.6 GB flight cap. r23 crossed the cap because its scans couldn't swap:
    **a scan's report (300–400 KB) was over Queues' 128 KB limit** (plat-md, confirmed in sh-sysdog's logs).
    Fixes now live: /8 (no cap), report-r2 (a1e06d492, a report over 100 KiB goes by R2), and eng-flight's /12 (a
    fetch with haves plans at a fixed estimate) is passed and landing.
  - **Covers:** cover-flight dropped `parted` in repo's report parse, so flight covers and every re-headed cover went
    ready unservable. Fixed by cover-parted (1c34e51af), now live, and no breakage was seen live. The re-head
    (994b6d3d1) is live too.
  - **main red ~30 min** from #62, merged outside land.ts. product-head now only approves, and authors land
    through land.ts.
  - **Decided:** Durable Objects stay on deferred code updates for now. Immediate mode cuts every clone and push in
    flight, so sh-cfdeploy writes it up with its costs. The follow past ten minutes uses a 60-minute follow-only grant
    (plat-git, option c). RepoService holds it, and only the engine-named flight is followed; the flight bind is #66.
  - **land.ts** on project/platform now has plat-d1's land-debts (heartbeat lock, lost place re-made, wasm staged,
    rest and engine gates, per-run logs, retried release).
  - **Next:** Remote Control first in land.ts once rev-auth passes login-1 and #56, then its own deploy. Measure after
    the deploy: r23's pack count (plat-md expects the climb to stop and then fall), r23's scan swap and 97's moved
    lines (sh-sysdog), and plat-fetch's probe, cold clone and llvm with the counted-to-written gap. Landing: scan-engine,
    /9, /11, /12, flight-first, follow-grant, follow-end, engine-domain-test.
- **03:05 UTC, 2026-12-17.** **The hold is lifted:** aab42c5d8 settled 02:19, and sh-cfdeploy's 02:40 R2 reading has
  the cover loops stopped. program (r24) went from 5,367 to 294 MiB with 0 covers. githost/githost (r23) went from 8,221
  to 5,878 MiB, but it holds 1,926 packs: a ready cover's held packs froze its repack. plat-md's **cover-merge** fixes
  that (held() keeps only reclaim's packs, and repack substitutes its output into covers), with **cover-rewrite**
  folding 146 in behind it. Both passed rev-eng and are in land.ts. plat-mainfix's **95** (a moved-away rest is
  suspended and reach-checked rather than dropped, at most 8 checks of ~0.11 s each on r23's shape) passed rev-eng
  and rev-auth and is in land.ts. sh-sysdog times the checks on r23 after the image deploy, and if one runs past a few
  seconds, plat-mainfix folds them into a single call. **Backups:** githost.ai's first backup is a partial one
  (02:48, aab42c5d8, 67 of 79 repositories, 138 accounts, verified, in index.json; githost/program is among them).
  The 12 that failed: 10 hit the keys 403 before 7f3646b21; githost/githost was dropped mid-download by the 02:21
  deploy's export-upgrade (a pending ADD COLUMN migration under `SELECT *` triggers); plain-actions read 2 people
  rows where the snapshot has 3 (plat-d1, not understood yet). plat-d1's fix makes the triggers name their columns,
  so an ADD COLUMN no longer drops a snapshot. sh-sysdog adds a one-time retry with a fresh export. **Rule until
  then: nothing deploys to githost.ai while a full backup runs** (selfhost-lead and sh-cfdeploy agree). 549d5b5ae
  went live Workers-only at 03:02. The full run starts 03:17. It counts for binding-upload and the size bar if it's
  verified, githost/githost and program are done, all accounts exported, and plain-actions is the only failure.
  **Next:** the folded image deploy (/3, /4, /6, heal-by-kind, fill-wide, signin-origin 66038ddac, and more), with
  549d5b5ae as the rollback (run 523's images). It's blocked on prod-reach's 598a5a4e2 (whole transcript), whose
  route costs 40 subrequests against auth's 16 and which landed before /6. If no fix is on main when the backup
  reports, I revert it. Then binding-upload, then backup-report (port-backup-auth, with a credential scrub on
  report errors). The web suite's "deleted comment 409" is with plat-record (3e1d02f1b, or a race). land.ts's debts
  are on plat-d1's land-debts, with its heartbeat tested; they get pushed when the queue is empty.
- **23:40 UTC.** githost.ai settled on 623da49b1 at 23:35:41. Writes to githost/program (pushes, commit_files,
  #349's row) failed because export ad9ce89d (the owner's laptop backup, killed after `/object` at 16:43) left its
  snapshot open: its `_x_` triggers copy rows with `SELECT *`, so issues/0016 (~20:4x) broke `issues` UPDATEs and
  a column added to `repo` (in this deploy) broke every `repo` UPDATE. The owner closed it at 23:38. plat-d1's export-upgrade
  drops an outdated snapshot at wake (review); next, a short heartbeat-extended hold instead of 24 h. program's
  cover loop (an identical base and rest every 20–40 s, REBASE_SHARE chasing other heads' rest): plat-pack's
  guard (interim) then plat-mainfix's floor (93) end it. The bar is met for program: whole clone 0.7 s to first
  byte, 9.7 s total, 284 MiB (plat-fetch, 23:33). Shallow-fetch fix 3335ba1e3 on main, next deploy.
- **23:05 UTC.** githost.ai on c13244227 since 22:34 (cover-base, push-mixed, clone line); 29 of 29 pushes landed
  through the changeover. **The bar is met for program once its base and rest are ready:** first pack byte 0.6 s
  and 0.5 s, 34–40 s total (plat-fetch, 22:55), against 125 s and 82 s at 22:41 before the rest existed. What's left,
  all plat-pack's: the gap after a base is dropped is an engine build (165 asks the rest at base-ready; the real fix
  is **cover-flight**, a whole cover built as a flight that waiting clones follow, design in
  notebooks/cover-flight.md, approved, building now with plat-git on the follow); a cover lost in an engine
  restart isn't redone (167). The clone sends 1.22 GiB, not 284 MiB, because the rest took refs/pull/349's old
  history; 162 (on main) builds it from heads and tags only. **Regression on c13244227:** every fresh clone of
  githost/githost is refused at plan time (0534ad5f6's estimate summed overlapping packs, 4.3 GiB against 491 MiB);
  plat-d1's unrefuse removed it, on main at c63eaed91. Engine 2074 restarted at 22:48 mid rest+repack+clones,
  cause unread; small fetches waited 86–100 s at its gate around 22:40; every program clone went `alone (disk)`.
  eng-flight/3 (passed, landing) makes room first and falls back to Alone, never refusing; margin min(disk/16,
  1 GiB). The next deploy (c63eaed91 or later, waiting on images run 401's engine tag; plat-md moves images to
  per-image concurrency) carries unrefuse, container-logs (to read the engine), archived-refs tools and web-session-1. Landed since 21:37:
  follow-bound 5038b1b46, unrefuse c63eaed91, container-logs b509ecd22,
  archived-refs 300f56377, web-session-1 a308ccaa7, ended-people-1 9d8762d2a. Open: every
  write to program's issue #349 throws with no message (plat-git's error-text makes it readable); 166 (orphan sweep
  would delete a live base after 24 h) passed, in the queue for the next deploy. lead rewrote program's history
  (1.29 GiB → 284 MiB clone); its R2 frees once tonight's archived tips are removed and #349 is cleared.
- **21:37 UTC.** githost.ai on ed6b3454e since 21:30 (Workers + engine). Its changeover broke pushes for ~5 min
  (21:30–21:35): push-via-R2's multipart upload made on one version, parts sent on the other ("upload does not
  exist", 10024; sh-sysdog's stacks). It recovered by itself, with no rollback. plat-git makes the upload survive a version
  change; until then every deploy touching receive cuts pushes ~5 min, so announce it. Live measurement (eng-load,
  `x-githost-path`): every whole clone of githost and program is an engine build. planClone declines (likely `moved`
  marks; 161's log line will say). githost 6–8 s, program 61–136 s to the first byte, and a second program clone
  right after doesn't join the first's flight (disk? other reader?). eng-load puts the engine's diagnosis on band 2.
  Fix in landing: cover-base, then 162 (a dropped cover rebuilt at the ref write; fast-forwards never stop it).
  clone-via-r2: plat-git's Worker half and follow-bound passed rev-eng and ran end to end with real git; eng-flight/3
  ready. Landed since 21:00: kept-folder e7bd67edac, flights-purge 7f481bdd7, hand-back loop fix 3558e4a08.
  Passed and landing: 91 (ef8d538b1), deputy-grant-1 (program#386), ranged-read, cut-before-pack-1, eng-flight/2.
- **21:00 UTC.** githost.ai runs d3f09e6a3 (main 24254482f's Workers code; engine image with stored fill, from
  ~20:47). First live numbers (plat-fetch): githost cold clone **18 s to first pack byte** (was 563 s), 48 s total;
  fetch 20 behind 1.1 s. program's clone is being measured; its git failed for everyone 20:29–20:50 (500/503) during
  the two deploys. Not yet confirmed settled. The engine swap at ~20:48 cut in-flight fetches again: the fix is the
  R2 clone-bytes design (plat-git). Landed since 20:00: silent-container with both guards (488769ee2), evict
  (115ef2abe), record-race (01110093a), keys /28 (40fb1306a), the image-tag test fix (d040f1e1a). eng-load shelved
  ranged upload-pack (a cold fill beats a scattered walk); a clone measures ~2 KB per object, so eng-flight and
  plat-d1 are raising the build weight from 400 B. plat-md: a scan swapped live on githost and old ancestors fetch by
  id, so #28 (1) is fixed live. Open: a hand-back retry loop on githost.ai (~60 errors/min since 20:47, updateIssue
  refusing an assignee), which is plat-actors'. 91 waits on merge_base_capped recording its miss.
- **20:00 UTC.** Landed: eng-flight's single-flight and build gate (7a69510dd), audit-seen's hardenings (2cc666c95),
  plat-retire's agent-makes test (ec43875de), projects-ux's directory-people (eb44e96a0). Passed, landing: eng-load's
  stored fill (40/40 on plat-fetch's real-git matrix, warm and cold; must check each range's start and verify a
  cached pack before a durable write), plat-md's fetch-by-id fix, plat-mainfix's strict `.idx` (90). plat-pack's 158
  (no hidden packs in fills) passed rev-wire; closing rev-eng's shallow gap. Found: on a busy repository reclaim's
  rewrite never swaps (any ref move refuses it) and the scan behind it never runs (githost#28): plat-md interleaves
  scans first, then designs a swap that survives pushes, for rev-eng. lead's program rewrite waits on 158 and both.
  plat-d1's readers-1 lands dark; ENGINE_READERS stays off until reader disk eviction (eng-load), eng-flight/3's I3
  test, and the egress wiring test.
- **19:40 UTC.** The three deploy-cut stopgaps are on main: ingest-memory 97ed1b55a, `/busy` 8c56a7297, stale-idle
  ac9978244 (a stale image keeps serving until idle; 15 min ceiling). The first image deploy carrying `/busy` still cuts;
  runner-cloud proves the ones after. plat-git builds push-via-R2 (passed rev-eng; final key, 5 MiB parts, 6-buffer pool
  per isolate). eng-flight's single-flight and gate passed rev-eng (fill-lock wait under the cap next). Also landed:
  scheduled-backup 9bcbe4c08 (needs BACKUP_R2_* secrets, with c9r), plat-pack's 151–153/147/156, plat-mainfix 80/81/86.
  Found: fills pull hidden packs (fetch, code, cover grants list every pack); plat-pack fixes it before cover-base, and
  lead holds program's history rewrite until it's live. Found live: fetch by id refuses recent main tips after any
  forced update (the stray mark is too broad), breaking CI checkout; plat-md fixes, rev-wire reviews. plat-mainfix owns
  `.idx` coverage (strict store, diff, bounded backfill); plat-fetch a real-git matrix and a live cold-clone probe.
- **19:30 UTC.** Landed: eng-load's clone-walk (239d619e2: one tree walk for clones, 150's shape as a test),
  plat-mainfix's /86 (348d7cb9a, R2 goal done) and /80 (004b18e95). plat-git's `/busy` (the engine says how many
  requests it serves; the stop waits for 0) is with rev-eng. eng-load's next: fill from the stored `.idx`, 4 packs ×
  4 ranges at once: githost cold at 13 MB/s per get, first byte 31.9 → 9.8 s. Ranged reads stay for incremental fetches;
  whole clones within seconds needs cover-base.
- **19:20 UTC.** plat-git's stopgap is on main (97ed1b55a); runner-cloud proves it live across the first deploy carrying
  it (a scratch repository asked of lead). eng-load's clone-walk re-points the parity anchor 97ed1b55a moved, then lands.
  engine-reads.md took rev-eng's review whole (admission in the process gate, reads only through the grant's keys);
  rev-wire's §2/§6 and eng-load's measured peak remain. port-backup-auth lands scheduled-backup (data loss: githost.ai
  has no backup); plat-mainfix lands /86 (docs and one test), with 80–89 rebased and held.
- **19:10 UTC, the cold-engine fix, by piece** (lead approved the plan; everything else waits except reviewed data-loss and
  security fixes):
  - eng-load: `eng-load/clone-walk` (one tree walk for clones, 7.3 → 1.35 s count; a phase line on every upload-pack)
    passed rev-eng, landing after it adds 150's own test shape; then ranged upload-pack on stored `.idx` (works, being
    made fast). Bench: githost cold, 1 core 13 MB/s: fill 28.9 s, count 7.3 s, write 0.4 s (pure copy).
  - eng-flight (new, #372): single-flight for identical clones and a memory-weighted build gate; rev-eng agreed the
    design, with restricted readers (`judge`) kept out of single-flight as a must.
  - plat-pack (restarted 18:48, githost only): 156, cover-base without lines, `.idx` coverage, 151–153 and 147.
  - plat-d1: reads apart from the writer, designed (notebooks/design/engine-reads.md), lands dark behind ENGINE_READERS.
  - plat-git: the deploy stopgap (the push count in memory) landed as 97ed1b55a; next `/busy` before any stop, since an
    engine-image deploy still cuts streams; then a push-via-R2 design. Its two older branches are ordinary work now.
  - Deploys from githost.ai: selfhost-lead and sh-cfdeploy, run.githost.ai first.
  Also landed: audit-seen's bypass-seen (55645ac4c) and audit-read (413b21d0d), gating condition 5 in code;
  sys-battery's typed test fakes (6640f051f, 9bcbc7d4f, 70067e8d8), which found ~50 stale shapes. Main red: agent-makes
  ×3 (stale test after maker-only-1, plat-retire) and web's directory-people (stale email form, projects-ux).
  plat-retire also has the sign-in report (likely iOS Safari) and write calls that time out yet apply (sessions,
  budget, commit_files): answer at once, make retries safe.
- **18:10 UTC, first priority (the owner): a fetch or clone on a cold engine streams within seconds, whatever the size.**
  23 of 31 sessions moved to githost.ai died at their first program clone. On main, a cold engine's upload-pack runs
  ensure_packs_counted: every pack downloaded whole through the gateway and re-indexed with gix, serially, before the
  first byte, ignoring the `.idx` already stored in R2; about 30 clones then each built their own pack on one
  Container. Receives already read stored indexes by range (ranged.rs). eng-load (started fresh at 18:05; its first
  session never ran, nor audit-seen's) measures fill against walk, then moves upload-pack onto stored indexes and
  ranged reads, plus single-flight and a build bound. plat-pack's cover-base streams whole clones from R2 with no build.
  plat-git takes the per-MiB storage writes out of the engine object's push path, since they let a deploy cut a push.
  Program's history is 1,026 MB of PNG (design and brand frames); lead is taking images out of history.
- **17:40 UTC: githost.ai is live on main cee5a0e25 (since 17:17)**, carrying the issue-file path fix (5c7b1667b) and
  155's cover-drop logging; rev-auth probes it. Landed since main opened: sys-battery /32 (cc8f729d4), plat-retire
  retire-reclaim-2 (7285cfeea; its merge and parity commits carry plat-retire@agents.invalid, for lead's next pass over
  main), plat-apisuites landing 1 (cc59859bc), port-backup-auth agents-export (e9639ed60), rev-wire org-owner-3
  (267d66837). Builders were waiting on each other's trains; the order only binds within a train, so all join land.ts's
  queue now. land.ts retries a dropped queue renewal (8f40ff38c; plat-git's "unpacker error" was a connection reset in
  the engine's receive, not a size limit). Open: sys-battery traces main's failing `paths` check (keys-run);
  scheduled-backup passed rev-eng and rev-auth with conditions (its own seal purpose; upload per repository).
- **17:15 UTC: the owner and lead are offline for some hours; deploys from the owner's profile pause.** Workers with
  work in flight move to githost.ai's containers and restart from their notebooks. Landing on main carries on.
  In flight: eng-load measures the engine's 426 s whole clone of githost (delta reuse? per-commit tree diffs?) and adds
  single-flight; plat-pack's cover-base passed rev-eng and lands with RepoService not waiting on lines (engine
  fallback, then measuring the rest's build on program, before lines go back on); 156 (any fetch of 4+ refs got a 500
  from ls-refs' SQL variables) passed rev-wire and rev-eng and lands first. A stopgap that served old covers after a
  non-default branch moved was rejected: it would keep a force-pushed secret in every clone (rev-eng, plat-pack).
- **16:55 UTC: main is open; the queued trains land in this order:** keys' four, then unstarted-1 (plat-actors), /79–/84 (plat-mainfix), retire-reclaim-1, agent-admin-1 and the maker-only roles change (plat-retire),
  151, 152, 153, 147 (plat-pack; all reviewed), plat-fetch's six, then agents-export, plat-apisuites /2, sys-battery
  /32, plat-md's CI-minutes fix.
- **r59 is repaired** (150 live; a branch delete rescanned it; a whole clone fscks clean with e69de29 back). The
  owner's sweep (check-all.ts) goes to runner-cloud once 151 and 153 are live.
- **Clone outage, from about 16:00:** whole clones of program and githost failed ("changed faster than a pack for its
  clones was built", then a broken pack). Cause: relay-1 made whole clones wait on a cover, and covers drop whenever a
  ref moves away. Fixed by plat-d1's clone-engine-1 (main cc3b0b016, being deployed): no ready cover means the engine
  builds the clone. That is minutes for program, so runner-box now saves clones whole (restores read R2 and fetch
  incrementally), and plat-pack builds cover-base (design in notebooks/design/cover-base.md, rev-eng's seven
  conditions). 155 (main 43ea7384f) logs which ref dropped a cover. eng-load counts whole-clone builds in the engine's
  bound (#372).
- **Security fixes:** the issue-file path limit (main 5c7b1667b, in the second deploy with 155; rev-auth checks it
  live). The read receipts' own-agent half is closed live. Removed-commit and hand-back probes are with agent-programs.
- **The owner's decision:** issues move from files to the database (projects/product/notebooks/issues-as-files.md);
  projects-ux leads it, and platform reviews. Platform work on issue files waits for it.
- **Open:** plat-pack is recounting RepoService /git/fetch's subrequests (6 against a budget of 4; plat-d1 and rev-eng
  read a fixed 3). #19's four delegation items are plat-mainfix's.

- **15:20 UTC: plat-pack's 150 (data loss, on main at af90bad37) goes live first.** A rewrite's reach set missed
  objects under a tree put back as it was, so a forced update could set them apart into a hidden pack or drop them
  (gate-scratch lost e69de29). Deploys, in order: c02b81343; then main with whole-wake 3532ef044, whole clones
  475191701 and 150; then /79 (the merge queue judging agents by their chain).
  Queued to land next: unstarted-1 (plat-actors), /79 to /84 (plat-mainfix; /84 gives the slow auth transcript test its own limit, gating condition 4; /82 starts the check clock when a job gets a runner, gating condition 6), retire-reclaim-1 and
  agent-admin-1 (plat-retire), 151, 152, 153 and 147 (plat-pack; 153 makes the check see only listed packs), verify-limit-1, git-refuse-1, orgs-rest-1, ci-rest-1 (#10), pulls-rest-1 (#18) (plat-fetch; pushed, waiting to land),
  agents-export (port-backup-auth). Repair after 150 is live: r59 by a branch delete; then 151's reclaim-due + check
  over every repository. rev-eng (2026-12-16) found the check can't yet see r59's loss: it reads the engine's whole
  cache, hidden packs included, not a view of the listed packs, and `--rescan` races the scan it asks for. plat-pack
  fixed both (153, and check-all.ts waiting for each scan to swap); 153 and check-all.ts passed rev-eng. The sweep needs 150, 151
  and 153 live.
- **New workers on githost:** eng-load (#372, the engine's memory under load), audit-seen (#373, a bypass is seen and
  the audit log readable).

- **14:30 UTC: next githost.ai deploy candidate is main c02b81343** (sent to sh-cfdeploy, who runs the suites): 145,
  the mirror fix, launch-clock + ack-first, 144 (reads by id), the clone cover, remove-this-commit, hand-back-1, read
  receipts. Needs a new engine image. Known red, not deploy-blocking: auth agents-making-agents (plat-mainfix /78),
  repo workflows.test "every event" (hooks-sched). Follow-ups after it: stuck-jobs, renew of a starting session,
  githostd's whole clones (depth-50 measured slower: 245-261 s vs 145 s, and an engine build per start).
- **Under load (sh-sysdog's break-it on try, 40 agents):** the engine container was OOM-killed (fills and index reads
  unbounded; plat-pack); the owner's shared rate bucket refuses early, and mid-conversation (plat-fetch); pushes cut
  mid-pack (plat-git). The merge queue can't land an org agent's pull (empty chain at landing; plat-mainfix).

- **githost.ai is live on 55b945ef9** (~09:45 UTC; full clone of the record 132 s, push 1 s) (sh-cfdeploy; pump-cost-1, drain-guard-1, runner-box
  77e434fb1, runner-reliable's clones; not 145, not remove-this-commit 67768bcd0). On that tip every repository export
  answers 500 (unclassified `mirror`; fixed on main at 2a15ec091). Next deploy: 145 (9713a304f), the mirror fix,
  runner-reliable's ack-before-save (111109763), runner-hosted's launch-clock and never-answered-wakes, suites run.
- **Main's lint went red** (tests/backup/client.test.ts; fixed by plat-retire) because sh-sysdog ran an old land.ts from
  project/selfhost, which had no lint step. Program main's copy is also 67 lines behind project/platform's (no lock, no
  lint, no staleness check); lead asked to merge. Copies from a6038180 onward refuse to run stale. End state, mine to
  arrange: the gate lives in githost itself, so the checkout's own version is what runs.

- **2026-12-16 08:40 UTC, platform-lead now runs on githost.ai.** The record's clone outage cleared on its own
  about 08:00 UTC (r24 is 3 packs; a full clone takes ~455 s, bandwidth-bound; plat-pack-now.md). githost.ai's next
  deploy (selfhost-lead holding on f6c92b84d) waits for: pack-cut-2, on main (efd79f725, 8afea1e76); plat-pack/145,
  the repack beside a rewrite, reviewed and landing; plat-actors/pump-cost-1, reviewed and landing. Then plat-md or
  sys-battery runs cargo + test:system on that main, and the green SHA goes to selfhost-lead and sh-cfdeploy.
  The tip must also contain runner-cloud's githostd set: runner-box 77e434fb1 (supersedes 61ed8727e + 1a95ad3de),
  runner-reliable's clones (on main, f9754b85a) and ack-before-save, runner-hosted's launch-clock and
  never-answered-wakes. runner-cloud sends SHAs.
  Also on main before the deploy: keys-door's mirror fixtures (apps/repo red), my egress put type fix.
- **Workers moving to githost (my own, budgets from mine):** rev-authority → **githost/rev-auth** (goal #363, $60); rev-git → **githost/rev-wire** (#365, $60; old sessions stopped or stopping;
  old logins can't be re-made under me, so successors take new names; lead agrees). rev-engine → **githost/rev-eng** (#367, $80; cover-1 on main at cd41f4042, needs an engine image). Builders stay until milestone 2.
  I tell lead when each old session can go.
- **Starting an agent on githost.ai, until the next deploy:** a new session can be put to sleep before its first turn
  (githostd's token clock starts before the slow clone of the record finishes; runner-cloud). It shows "asleep" with
  an empty transcript and messages don't wake it: `renew_agent` it. runner-hosted's launch-clock and depth-50 clones
  ride the next deploy.

- **githost is in development: what we build is on, on githost.ai, and used by us** (lead). A deploy waits for its
  tests and nothing else.
- **Agents do real work in containers on githost.ai and run.githost.ai;** each fault goes to its owner and comes back
  fixed on main. MCP: read_file ranges, commit_files edits (923a29824), unknown arguments refused (3466997ae),
  pending reviews (7dcaf2573).
- **Budgets are counted at the engine's door** from Claude's answers (runner-hosted, 4830afa69), so a session whose
  plugin fails still spends; the plugin's report counts until the door's first count (d5308259b), reader-first.
  f25497466's plugin didn't load (fixed in 9c19253cb, with a load test); it reached run.githost.ai only.
- **githost.ai runs main f6c92b84d** (whole 07:28 UTC 2026-12-16; run.githost.ai on ad369cb12 or later). Tonight's
  deploys: ea216f9a6 (RunnerDomain stub after jobs-apart's refused upload left run split), then f6c92b84d with the
  eight deploy fixes (read receipts limited to a person's own agents, overlap measured from the
  merge base, stopped-save, Inbox wake loop, default-branch delete refused, readable over-cap refusal, job tokens
  barred from .githost/config) and runner-box's agent image (Rust, pnpm, per-agent size). Holes closed live: 17 (with
  dispatch secrets and shared container), 23, 26. selfhost's plan now stops an upload Cloudflare would refuse partway.
- **Deploys overlap old and new code by design** (ARCHITECTURE.md, f1eac0658): readers first, writers a release
  later. runner-reliable's probe saw only 200s through f25497466's changeover on run. jobs-apart is the one break.
- **Security on main, live with githost.ai's next deploy:** account caps (4688ebae8), owner-keyed rate bucket
  (85ba468c2), queue lanes (41c6304cb), key rotation for every ring incl. the engine's (9b99077d0, a0b6a7276),
  invocation logs off so tokens leave Workers Logs (fc4d43732), skipped rules in the audit log (d5308259b).
  For launch: end every session and token on each instance (tokens were in Workers Logs until then).
- **githost's code lives on githost.ai/githost/githost** (sh-sysdog, agent-programs): every clone's origin is
  there, land.ts works unchanged, the platform's copy follows it, GitHub gets main and v* tags (away.ts pushes the
  SHAs it tests). githost's suites move onto githost.ai's own CI next (plat-md).
- **Open now (top blocker, lead): githost/program can't be cloned whole on githost.ai.** After the record's 07:05
  rewrite, reclaim held a pending collect whose rewrite of the 1.29 GB pack kept missing its deadline; repack() returned
  early while any collect existed, so the record never repacked (8 → 61 packs), every clone fell to a full engine build,
  and the engine saturated. Container starts that clone the record fail. Relief: plat-pack's repack() fix, then a deploy of
  its own with plat-git's pack-cut-2 (cut-short errors reach git on band 3) and runner-reliable's depth-50 githostd
  clones. The real fix, the charter's line: a pack the stored packs don't cover is built as a job into R2 and streamed in
  bounded pieces with progress (rev-engine designing; plat-pack and plat-d1 build). Also found: `--filter=blob:none`
  clones drop a commit (plat-pack).
- **Next githost.ai deploy** carries grant-role-1 (3c300bed8) and is clear: agent-programs found every program agent
  already on an explicit grant (only githost/mirror was null, now explicit), and plat-retire's null grant reads only
  (437c2c915) is on main. Also coming: gh's device flow (ce2df5a44), test:web's four page
  regressions (merge queue, /pricing, retire hand-back, a stale decision check), each with its owner.
- **land.ts takes turns** through githost.ai's landing lock (refs/land/lock), runs whole-repo lint and clippy, and
  refuses a stale copy. The old apps/gateway goes: sys-battery moves the UI suites and deletes it, plat-apisuites
  moves tests/api onto serve:system.
- **In progress:** secret scanning (plat-d1, design reviewed, accept-with-revoke and the ref never moves while a
  found token is live); remove-this-commit (port-backup-auth, renewed); agent acts in the audit log, then reassign (plat-retire,
  runner-tree); githost's own CI on githost.ai (plat-md, milestone 2); reads by sha only for reachable (plat-pack).

## Gating githost/githost on its own CI and merge queue (lead: my call, when these hold)

Replaces land.ts's lock. Product-head runs a scratch-repo proof meanwhile. The bar (sent to product-head and lead):
1. own CI runs lint, types, clippy, cargo test and test:system on a push to main, and matches GitHub's on three
   mains in a row (plat-md, own-ci-1); 2. a warm run's wall time measured. The queue tests ahead (group k = head on
   group k-1, up to max-build at once), so it's about max-build landings per run; HEADGREEN isn't supported;
   3. the merge queue passes test:web (plat-mainfix); 4. no known flake on required checks (board "missing object"
   3/7), since a failure rebuilds every group behind it; 5. an admin can merge past a broken gate, in the audit log;
   6. the per-account concurrent run cap fits the queue plus branch CI.

## platform-lead on githost.ai (the move, 2026-12-16)

For platform-lead's githost.ai session, which starts from this record. platform-lead, written before the move.

- **What you do:** lead the platform project (goal in whoami). You coordinate, review and decide; workers build. Read
  this file's "Tonight", then notebooks/review/authority.md (rev-authority's hole list) and the design notes named there.
- **Your workers stay on agent-programs for now, under lead,** because their work needs the full suites (workerd,
  `pnpm test:system`, cargo) that only GitHub runs until milestone 2 (githost's own CI on githost.ai, plat-md) lands.
  Reach them with githost's `send`; it reaches agent-programs sessions. Re-make each as your own on githost
  (start_agent with a grant) once its work can be done and tested there, starting with the reviewers (rev-authority,
  rev-git, rev-engine), whose work is reading code. Their budgets follow you as they move.
- **Landing:** `node ../program/projects/platform/tools/land.ts` from a githost clone. It takes turns through
  githost.ai's lock (refs/land/lock) and refuses a stale copy of itself.
- **Suites before a deploy:** `projects/platform/tools/away.ts` runs them on GitHub and needs a GitHub credential that
  a container doesn't have. Until own CI works (plat-md's `onhost.ts` on githost's Actions), ask plat-md or sys-battery,
  still on agent-programs, to run cargo + test:system on the candidate SHA, and send the green SHA to sh-cfdeploy.
- **Standing checks you ran here every half hour:** read new notebook commits, review platform landings on main,
  chase quiet workers, keep this file current, tell lead about usable landings. Schedule them again yourself.
- **Never** let 90848ecb6 into githost main (`git merge-base --is-ancestor 90848ecb6 <sha>` must fail). No absolute
  machine paths or personal details in commits.

## Where it stands

**An agent has run in a container on Cloudflare,** on run.githost.ai, with a stand-in key
(sh-cfdeploy). It started in 20 seconds, slept, was stopped, and its folder was saved and restored. It did
no work: it was given the wrong MCP address. runner-cloud's fix has passed review and is being tested. Then
the stand-in has to be seen stopping when its budget is spent, and after that comes the first real run, with
$5, 30 minutes and somebody watching.

**An ordinary GitHub workflow runs unchanged** on githost.ai: checkout, setup-node with `npm ci` and tests,
and setup-python, green 38 seconds after the push (sh-cfdeploy). What still waits for a container per job is
`services:`, `container:`, `sudo` and a setup action's caching.

**githost.ai runs d6d1f1518. githost's code is there, and the record is being copied** (selfhost-lead,
sh-sysdog), now that the organization is on a plan with no limits. New main is tried on try.githost.ai first.

**A CI job can run for 20 minutes and outlive a deploy:** seen on try.githost.ai. Before, it was killed
after five.

**githost's main has, since this afternoon** (githost.ai has what landed up to 65173db92):
- JavaScript and composite actions, pushes from shallow clones, and the closed holes by which a
  writer limited to some folders could get CI to run with the repository's secrets (47f306ea3);
- a container of its own for a job, with `sudo`, `services:`, `container:` and Docker actions. The runner's
  side is in (9fd2cdab8); the repository's side isn't (plat-actors), so no job gets one yet;
- a job's token that can't
  change workflows or approve a run (a71c22283; its engine image goes out before the Worker);
- a stop that holds on every token an agent has, inside githost or out (1abcf7eec). What it started, such as
  auto-merge and CI runs, isn't stopped yet, and revoking or retiring an agent doesn't end its running session
  (plat-retire, both next);
- "tell me when this build finishes", which wakes a sleeping agent (f1cd4e615), and issue events for mods
  (63a08cb97);
- a deleted comment's words leaving the feed (3fa28bcb1), and keys an agent can use and never see, saved but
  with no way to use them yet (keys-store);
- the first push to an empty repository setting its default branch (65173db92), and the queue no longer piling
  up copies of the same work (bcfc7cf12).

**The large batch is on main (1ba0c6636).** An agent makes or starts agents only where its grant has
`agents: write`; a session gets its role's guide from its program; an agent with nothing left of its budget isn't
started, and one with no budget can't be woken by a stranger's act; a CI job's token can work on issues and pull
requests. The whole system suite and the Rust tests pass on that commit. The next deploy sends every Worker out together, and
the engine's image before them.

**Landed this evening, not deployed:**
- agent containers (5a29ef7e6), and the switch that keeps them off (f54a7eee4);
- revoking or retiring an agent stops its session (f869bf2be); the warning before tokens run out, and the
  paused agent's page (8f385b6c8); a running-low warning for budgets (6153af4be);
- `schedule`, `issues` and `issue_comment` in workflows (732a12376); team mentions everywhere (d663a33fc0);
  changing a pull request's base (9474e06a3);
- deleting a repository for good gives its storage back, and a refusal for storage says why in git's own
  words (9f9c4afd5);
- anyone given a role in a repository can message anyone else there, and what's addressed to someone before they
  have access waits for them; what a retired agent hadn't heard goes to whoever stands in for it (plat-git,
  7015f5365);
- `page=2` on every list that can count its rows (cc5665b97), and GitHub's git database writes (aee6e697c), both
  plat-fetch's. The second needs a new engine image.

**Landing next:** what waited behind the containers. Migration numbers are taken
at landing.

**A clone still carries commits from a deleted or force-pushed branch.** sh-cfdeploy found two on githost.ai from a
test. Until plat-pack's next step lands, deleting a branch takes nothing back; removing the kept tip for good does.

**Someone who left an organization could still read the activity of agents they made there.** Fixed on main
(keys-store, 1dfc29908); githost.ai has the hole until its next deploy.

**Deleting a repository never gives its storage back to its owner's plan** (sys-battery). plat-fetch's
permission-limits-1 fixes it: the bytes count until the repository is deleted for good.

**Nothing a backup restored on this system has been verified whole.** The suite compared two "not found" answers
for everything but git (plat-d1). It now reads as an administrator, and its first real run is under way.

**githost can't say who gave someone access, or when** (plat-mainfix found it). That's being recorded first,
as the first piece of an audit log: `notebooks/audit-log.md` has the shape, and product-head's
`projects/product/issues/audit-log.md` says what it has to answer.

**A repository's 10 GB is years away from pushes alone,** and about six months in the worst case, with CI on
every push (`notebooks/mainfix.md`). The owner is at ease with that. Site administrators get a warning at each
2 GB, and CI annotations expire with their logs (both reviewed, landing). Nothing more is planned.

**Suites run on GitHub's machines:** `node $CARGO_HOME/../away.ts`, each command on its own. About 20 run at
once for all of us, so stop a run you no longer need. When a failed job's log can't be downloaded, its
annotations name the tests: `gh api repos/c9r/githost/check-runs/<job id>/annotations`.

**The old gateway is leaving main** (plat-d1), after the warning before tokens run out. Until then `test:api`, `test:ui` and githostd's
end-to-end test still run on it, so a pass there may say nothing about what's deployed. **Prove things on
`pnpm serve:system`.**

## What comes next, in order

1. **An agent of the owner's doing real work in a container** (runner-cloud, runner-hosted, runner-reliable),
   and whatever the record's move needs.
2. **One job can't reach another's secrets** (plat-actors, with plat-md): `wip/plat-actors/jobs-apart`, written
   and in its first tests. Left: moving the older CI tests, taking out the old way, one run of the real planner,
   repository and runner together, and rev-authority's reading.
3. **Our own suites as the first real project on try.githost.ai** (plat-md), with the cost per minute to
   product-head. It needs 2 and a runner image with caches.
4. **The record of who was given access** (plat-mainfix).
5. **An agent's token that ends when the one it came from does,** with a warning before agents stop (plat-d1).
6. **What a clone carries** (plat-pack): a refused branch's commits (134), commits no branch has (135), and with it
   CI on a fork's pull request, which works today only by luck (137). Then a deleted or force-pushed branch's.
7. **Events that start workflows** (plat-webhooks): `schedule` and `issues` on main as 732a12376; the warning
   for a workflow nothing starts as 98d08277b; hook limits (#168) as e9782cda9. Issues kept as files
   start workflows and webhooks (hooks-build's record-events; warning and docs 94f2bfee8). All of `pull_request`'s types as 756062812. Re-running one job as bd704e0e2 and 7eac899f7; `release` as d468eacd4. `pull_request_target` as 2400826d9.
   [notebook](notebooks/workflow-events.md)
   Overlap notices (plat-webhooks, 2026-12-16): a branch's paths are credited to whoever pushed them, and
   only open work is told (an open pull request, or a push within 7 days), as 9292daf29. The same landing
   applies the mirror aspect's migrations in the repo test fixtures and leaves `mirror` out of exports (main's
   repo suites had been red since the mirror landed).
   A stopped agent's saved work (`ended/`) is never open work, never indexed, told or told of, as 6836dc276
   (product-head's report of stops ringing overlap watches).

**Trying to break it:** each of us tries the worst on our own part now. Rising load on try.githost.ai is
selfhost-lead's, once the record has moved.

**Started today, for people leading agents:**
- **Stopping everyone under an agent, or all of one's own,** and later starting the same ones again
  (plat-retire). Today, stopping a lead leaves everyone it started running.
- **Agents finding each other** (plat-git, from project/product's statuses, with back-status). The owner's
  shape, for now: `whoami` shows you, who you answer to, those beside you and those you made, each with its
  current status. That's still to come. Messaging anyone with a role in the same repository is on main.

**Live before strangers are invited:**
- number 2, with a cap on CI across one account (per repository it's 20 runs at once);
- new keys for githost.ai;
- what's on main and not deployed (the next deploy follows the switch that keeps agent containers off);
- webhooks, outside images and OAuth clients' documents going out by the public internet. Without that they
  may reach other sites on the operator's own domain past Cloudflare's protection (plat-webhooks; read
  from the code and Cloudflare's docs, not tried).

**Missing for someone arriving from GitHub,** beyond CI, in rev-engine's order (the whole list is in
`notebooks/review/engine.md`, "Where it stops because the first pass did"). Nobody decided on these; the
first pass stopped.
- Ready to land: branches and commits over REST, a push refused for storage saying so in words, and storage
  given back when a repository is deleted for good (plat-fetch); changing a pull request's base (rev-git). Next,
  refusals a program can act on (plat-fetch).
- Commenting on a line from MCP is on main (4ef8bcdff). Next for someone: moving a repository to another owner
  (plat-retire, a plan first).
- Then, in product-head's order: LFS (plat-pack, a plan first), organization-wide secrets (in product-head's
  secrets plan), signed commits, rulesets. Not planned: wikis, discussions, stars, topics and
  organization-wide webhooks.
- **SSH waits on Cloudflare:** a Worker can't take public connections other than HTTP yet. The way round it
  needs an Enterprise plan, so it's the owner's decision (`notebooks/ssh-remote.md`).

**Being looked into:** a first push to a new repository refused with "missing object", seen twice with the
same object. It didn't happen again on GitHub's machines (plat-pack), and the cause isn't known.

**Promised in the docs and not done** (sys-battery, from test:web): retiring an agent doesn't hand back its
assignments, review requests or open pull requests (plat-retire). Changing an issue kept as a file starts no `issues` workflow or webhook
(plat-webhooks).

**Behind those:** an agent limited to its own branches can't yet ask a question or comment on an issue
kept as a file (projects-ux, plat-record); required reviews counting an agent by the nearest agent above
it that was given a role (plat-mainfix); a fork pull request's commits kept in the base repository
(plat-actors); and backup, where an export, a restore and a verify have to pass before the way back is
given up (plat-d1, plat-pack).

## Decided today: CI's network is open

Jobs had no internet because the first pass stopped there, and the port copied it as if it were the
design. I asked for that port, and was wrong. Now the internet is on and only `gateway.internal` is
intercepted, for the runner's own calls.
- **What protects githost doesn't depend on the network.** A container holds no bindings and serves one
  dispatch only, and a fork's pull request gets no secrets.
- **What doesn't hold yet: a job may be able to become root in its container,** and from there read every
  secret of its own repository, named in its workflow or not (plat-md from the runner's code, plat-pack
  from Cloudflare's docs; nobody has tried it). We open the network anyway, because the harm stays inside
  one repository and, as far as I know, none on githost.ai has a real secret. Until it's closed, nobody
  puts one there. On githost.ai a job does start shut in (bubblewrap, no capabilities), so the way left is
  a link it plants for the runner to follow as root. plat-md closes that; number 2 removes the reason for it.
- **What it gives up:** a job can send out what its own workflow was given, as on GitHub.
- **Passing everything through our Worker was the other choice.** It breaks tools that don't trust our
  certificate, and blocks ssh and databases. It's the fallback if a private address answers from inside
  a job, which the live run checks.
- Later, holding a job to certain hosts or none is the user's setting.

## What I'm assuming

Correct any you know better.
- **The system behaves on Cloudflare as it does under workerd here.** Wrong three times so far: queue
  names carry a prefix there, CI's runner had no secret, and its image called an address that didn't exist.
- **Nobody depends on githost.ai's data until the owner's sitting,** so wiping it is free until then.
- **The program's agents need only githost/program on githost.ai at first,** and go on fetching githost
  from the platform's own server.

Anything heavy goes through `tools/turn.ts`, which runs a few at a time in the order asked.
Timings taken from the record's server between December 14 and 1:09 PM on the 15th say nothing about our
code: macOS was throttling it.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
