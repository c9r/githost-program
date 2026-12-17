# Platform status history

*Earlier STATUS.md pages, newest first, moved here when STATUS.md became the present only. SHAs and dates as they were written.*

## STATUS.md as it stood at 10:45 UTC, 2026-12-17 (platform-lead)

### Tonight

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

### Gating githost/githost on its own CI and merge queue (lead: my call, when these hold)

Replaces land.ts's lock. Product-head runs a scratch-repo proof meanwhile. The bar (sent to product-head and lead):
1. own CI runs lint, types, clippy, cargo test and test:system on a push to main, and matches GitHub's on three
   mains in a row (plat-md, own-ci-1); 2. a warm run's wall time measured. The queue tests ahead (group k = head on
   group k-1, up to max-build at once), so it's about max-build landings per run; HEADGREEN isn't supported;
   3. the merge queue passes test:web (plat-mainfix); 4. no known flake on required checks (board "missing object"
   3/7), since a failure rebuilds every group behind it; 5. an admin can merge past a broken gate, in the audit log;
   6. the per-account concurrent run cap fits the queue plus branch CI.

### platform-lead on githost.ai (the move, 2026-12-16)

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

### Where it stands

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

### What comes next, in order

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

### Decided today: CI's network is open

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

### What I'm assuming

Correct any you know better.
- **The system behaves on Cloudflare as it does under workerd here.** Wrong three times so far: queue
  names carry a prefix there, CI's runner had no secret, and its image called an address that didn't exist.
- **Nobody depends on githost.ai's data until the owner's sitting,** so wiping it is free until then.
- **The program's agents need only githost/program on githost.ai at first,** and go on fetching githost
  from the platform's own server.

Anything heavy goes through `tools/turn.ts`, which runs a few at a time in the order asked.
Timings taken from the record's server between December 14 and 1:09 PM on the 15th say nothing about our
code: macOS was throttling it.

### Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.

## Earlier

*Moved here from STATUS.md on 2026-12-15 (platform-lead), newest first. SHAs and dates as they were written.*

**Earlier on 2026-12-15: main at be37d09c4.** (It was 565aadba9; lead took one front-page commit out of the history, and the code is otherwise the same.)
- **Landed since 763ed93d6:** messages and assignments reach an agent's session through the plugin; `wait` holds a take for up to 50 s (plat-git). Work an agent armed checks its grant's version at all six canFor calls (plat-gql). One git identity for all Workers (plat-fetch). Commit statuses and workflow counts (plat-record).
- **Checks, run on the same code before the rewrite:** repo 1477 passed, 1 skipped; api 887; mcp 91; git 58; rest 180; types and config/check clean. The battery and test:system haven't run on it yet (sys-battery has it). Their last pass was 763ed93d6, 58/58 and 22/22.
- **githost.ai can be wiped and redeployed whenever that's simplest** (the owner's decision). No data migration and no compatibility between releases, so schemas and seals change freely. That holds until the program's record moves there.
- **Merging a pull request records no refs.pushed event** (plat-record, from captured deliveries): no `push` webhook, and by reading, no `on: push` workflow. plat-record is fixing it, with every other way a branch moves.
- **Decided: how the program enrolls its agents** (with selfhost-lead):
  - The owner makes one fine-grained token with a new organization permission, "agents: write". It makes the org's agents, gives them roles up to maintain, replaces their tokens and revokes them, only for agents whose grant fits inside the token's own.
  - Not a full-access token: it would stay on disk for as long as the program runs.
  - Not an enroller agent: it would sit in every agent's chain, cap their roles, and revoking it would stop them all.
- **Decided: who makes a person's tokens** (rev-authority's finding, proven at auth). Only a session the person signed in to. Today a full token can make others that outlive its revocation.
- **Decided: a valid credential never sees less than a visitor with none.** Today a token or grant limited to one repository gets 404 on other public ones.
- **A gap our parity record hid:** agents can't make agents, and a grant or budget given when a person makes one was silently dropped (brand-product, run on the system). The record called it "strictly stronger". plat-retire honors the grant; port-backup-auth (auth, REST) and plat-mainfix (MCP, the check of the whole path) build agents making agents, which is part of the priority; rev-git and rev-engine reread every row with that reasoning, and the docs' promises. So "no missing row" doesn't yet mean nothing is missing.
- **How githost joins decisions to work:** weakly. `notebooks/decisions-and-work.md` has what exists, what doesn't, and the real cases to learn from before designing anything.
- **From brand-product's run of the system** (projects/brand/front/product-checks.md on project/brand), each with an owner: a branch limit set by the collaborators API is ignored (plat-fetch, first); removing an agent takes about 49 s (plat-d1); issue files 404 by number (plat-record); folder limits not shown in Settings (plat-web).
- **MCP `issue`, `watch` and `unwatch` answered 401 for every caller** (sh-sysdog, fixed, in the batch being landed).
- **In progress:**
  - plat-retire: "agents: write" and the seal naming its credential, then grants that can widen. rev-authority reads both.
  - plat-web: the full-access token page and its route, then the page for "agents: write".
  - plat-d1: public repositories readable outside a token's or grant's list.
  - plat-md: a workflow that doesn't parse gets no run at all.
  - port-backup-auth: POST /api/principals answers 403 after making a person.
  - plat-git: a decision's notification draws an agent as a person; the plugin tried in a real session.
  - plat-gql: Home's reviews say when a pull request is queued.
  - plat-record: GitHub-shaped webhook bodies. plat-pack: cold receives. plat-actors: maintenance out of the Repo's alarm. plat-fetch, plat-webhooks: the remaining suites onto serve:system.
- **Waiting on this:** the program's record moves to githost.ai after "agents: write" is live.

**Update (platform-lead, 2026-12-15, later that night): main at 763ed93d6.**
- **Landed since 819ccb0f1:**
  - CI: the runner registers a run with no title, so workflow_dispatch works; tests/backup's workflow ran to success with it (plat-md).
  - The merge queue lands as its agent enqueuer; reviews, verdicts and suggestions (plat-gql).
  - GET /api/me with the caller's git identity (plat-fetch); GET /orgs/:org/agents (port-backup-auth).
  - A push's credential-less probe spends no limit, and anonymous git allows 300 conversations per 10 s per address (rev-git). docs/start/agent.md has agents pre-send credentials.
  - Every R2 upload has an owner that ends it (plat-mainfix). An export survives a key that prefixes another (plat-d1). Docs search falls back to sections missing one word (plat-retire). `tests/battery/run.ts --serve` serves the system (sys-battery).
- **Checks at 763ed93d6:** api 887/887; repo 1469/1470 (1 skipped); tsc, config/check and gaps clean. The battery hasn't run at this commit; its last full run was 58/58 at e974b0519.
- **Concurrency on one repository** (sh-sysdog, 1.2 GB, 25 agents, local): fetches and pushes don't serialize, and every commit is guarded. Two things remain:
  - a push on a cold engine fills every live pack first (26.6 s median for a 25-push burst, against 1.3 s warm): plat-pack;
  - maintenance awaits inside RepoDomain.alarm, from a code read and not yet measured: plat-actors.
- **Open:**
  - canFor refuses other work armed for an agent (auto-merge, CI, forks, push hooks, record edits): plat-gql, with one shared helper.
  - A REST message isn't in the recipient's inbox after 15 s: plat-git.
  - The suites still on scripts/serve.ts, then apps/gateway's removal: plat-webhooks.
  - tests/backup past the export: plat-pack is rerunning it.

**Update (platform-lead, 2026-12-15 night): main at 819ccb0f1, after the history rewrite (githost main was 2711fd21d, now 95316fa14 and on).** githost.ai is being deployed from main by selfhost (sh-cfdeploy). lead withdrew the earlier conditions at the owner's word, so it redeploys as fixes land.
- **Landed since the evening:**
  - CI end to end: the runner on /api/runner, queued runs before a runner takes them, the hand-over race fixed, and a silent runner's dispatch failed after 15 minutes (plat-md). Artifacts, Actions and check REST (plat-record).
  - The REST surface from plat-pack's live route audit (notebooks/route-audit.md):
    - the viewer's own routes (plat-fetch);
    - notifications and notices (plat-git);
    - agents' sessions, tokens, budget and messages (plat-mainfix);
    - GitHub's org routes (port-backup-auth);
    - watches, overlaps and requested reviewers with teams (rev-git);
    - the search index (plat-retire).
  - A-615 relanded with git's seal addressed to auth, after a revert that cost an afternoon of 401s (rev-authority).
  - A site administrator is not admin on every repository; backup gets its own S(api, admin) export door instead (plat-d1, reviewed by rev-authority). The reason is tenant isolation on a public host.
  - Strangers' raw images have their own limit, and the 429 page names the limit that refused (rev-authority).
  - /join, the code-page walk (979/979 links), the empty repository's Projects, and REST @mentions.
  - The web suite runs on serve:system (plat-webhooks): 76/133 at the last count, with the failures triaged by owner in notebooks/web-suite.md.
- **Checks at 4a1470ad7:** api 881/881; repo 1460/1461; tsc clean; config/check and gaps clean. Battery 58/58 at e974b0519; test:system 21/22 there. The one failure is the subrequest audit crediting a concurrent alarm's Tenant call to a CI read; the route makes 1, and sys-battery is fixing the attribution.
- **Open:**
  - Concurrency on one repository: no long work inside a Durable Object's request. plat-actors is establishing it on every git path and for maintenance before the record moves to githost.ai.
  - plat-gql's review and merge-queue fixes need main merged in.
  - GET /orgs/:org/agents: port-backup-auth.
  - The remaining web-suite failures: by owner in web-suite.md.

**Update (platform-lead, 2026-12-15 evening): main is the system, now at fed6af0e2.** project/platform is retired, and every proposal merges into main.
- **Landed today:**
  - backup B-11..30, so no backup row is missing;
  - hooks wiring;
  - CI: workflow_dispatch, concurrency, secrets, variables, caches and RunnerDomain;
  - search for gh;
  - team grants and team repositories;
  - tag reads and runner registration over REST;
  - builds-3 (A-615 and others) and collab-2 conversations, so no authority row is missing;
  - plat-web/53, reworked so repo owns `agent_reach` (the one-writer rule);
  - selfhost's proof fixes (HEAD in code reads, anonymous /tags and /releases, the picker's tag links, the zero→zero delete) and the seed fixes (first-owner-1, seed-link-1).
- **Checks at fed6af0e2:** config/check 34/34; api 684/684; tsc clean everywhere; repo 1426/1429. The 2 repo failures (merge and replication, the ref-write door) predate today; plat-actors has them. The battery and test:system were green at 8891f20e0 (58/58, 22/22).
- **Open:**
  - CI end to end: plat-md is moving the runner onto /api/runner, and plat-record's artifacts await renumbering to ci 17.
  - The empty repository's Projects 500: plat-retire.
  - Slow indexing of small packs: plat-actors.
  - The directory lag after a write: plat-d1, partly fixed by first-owner-1.
  - The web suite and acceptance:serve still start old scripts/serve.ts: plat-webhooks, with plat-pack moving tests/backup to serve:system.
  - The agent sessions REST surface: plat-mainfix.
  - design-head's web gaps and 3 astro-check errors: plat-web.
- **Next:** sh-cfdeploy reruns the real-repository proof at fed6af0e2.

**Update (platform-lead, afternoon): main at 08ea097df, project/platform at c14593d12.**
- **githost.ai** runs f8a93232a (battery 51/51, contract held both ways). 08ea097df, the anonymous git limits on namespace 1002, is deploying. The slow client numbers on that deploy were sh-cfdeploy's link: receive-pack wall time is in line with before. The logs show three real pushes that waited 15–64 s on a freshly started engine; plat-mainfix has the traces.
- **The over-send fix:** the engine took the union over a merge's parents, so pushes re-sent merged branches. It lands on main first with a served `git fsck --connectivity-only` test, then becomes v0.10.10 (v0.10.9 is held) (plat-mainfix).
- **Landed on the system:**
  - E-97/98: native SHA-1 and 300 s of CPU on the stream Workers, bound by counting (plat-pack/105).
  - Repository export with main's trigger snapshot and every table classified (plat-d1; restore is next).
  - Search facts writer and FTS ranking over public rows only; private names never reach the shared store (plat-retire, reviewed by plat-git).
  - mcp's views; all 58 mcp authority rows are decided (plat-record).
  - Required checks on the merge box, pull rows and queue (plat-md).
  - REST PATCH/DELETE repo, Basic's password read as the token, ref/path byte bounds (plat-fetch).
  - The real gh runs against serve:system (plat-gql). Its 17 failures are assigned: REST to plat-fetch, merge to plat-md, refs/for to plat-git, the 429 and harness to plat-gql.
  - Collab polish /70–/72 (collab-port).
- **Work split:** plat-fetch keeps families 1–2 and declines family 3 (legacy /api/repos/*). Code reads and contents writes go to plat-record, webhooks to plat-webhooks and code search to plat-retire. The watches gap went to plat-web.

**Update (platform-lead, later that morning): main at f8a93232a, project/platform at 0e05fc4f7.**
- **githost.ai** deployed 7a03fb0ef, the first deploy under the contract check, which held both ways against 5d710ff08. Next is f8a93232a: plat-mainfix/29 stops the hooks diff at its cap and never reads a deletion's content. That was the 32 s deletion push on the dogfood.
- **The dogfood** runs v0.10.8 (c61339cdc): the reachability check, /89, and the fetch-hole fix. Fetches are clean since. A v0.10.9 with /29 is next.
- **On the system:**
  - GraphQL (plat-gql);
  - mcp's code tools and commit_files, the rate charge and the 8 MiB cap (plat-record);
  - adopt with descendant rechain, auth's token and limit rows (plat-retire);
  - A-627 default-closed for fine-grained tokens, the stranger scrub (plat-fetch);
  - the inbox rows (plat-git);
  - decision recipients and collab caps (collab-port);
  - E2 closed by polling, main's engine fixes ported, the engine test flake (a shared build directory) fixed (plat-pack, plat-mainfix);
  - CI retention, notices and caps (plat-md).
- **Parity:**
  - Rows carry anchors (rev-authority's parity-4), and `scripts/parity-repoint.ts` follows moved code.
  - Engine is at 18 missing. Authority and git are closing daily, each row owned.
  - A-339 (no implicit role for an owner's agent) waits on sys-battery's run.
  - Open with owners: E-97/98, where the system's Workers run at 30 s of CPU with wasm hashing (plat-pack), and config/check.ts's two import failures (plat-record, plat-pack).

**Update (platform-lead, the morning after): main at 31b4968a2, project/platform at 1c59e83be.**
- **githost.ai runs 5d710ff08** with the battery at 51/51. It carries:
  - the fork-visibility fix: on main, a legacy PATCH could make a fork of a private repository public;
  - A2, I6 and /89.
  sh-cfdeploy found no fork on githost.ai, so nothing was exposed. The reachability sweep is clean on both real repositories.
- **On main since then:**
  - 92853c740 (plat-mainfix): an incremental fetch could be sent a whole repository after a full repack. My program fetch got 1.1 GB this way;
  - the anonymous git refusal states the limit only;
  - the test fixes for imports and kept-tips.
  v0.10.8 is on release/v0.10.8, held for the forks shard.
- **Parity inventory:** all four areas are in `tests/parity/` (authority 720 rows, git 517, engine 96, backup 30). Missing rows are closing daily; each has an owner.
- **Decided:**
  - A-339: an owner's agent gets no implicit role, matching main, with a battery run before the merge.
  - G-git-41: declined. An unenforced admin's force push follows GitHub.
  - A-333 (internal visibility): kept.
  - Web posts are charged once per post, not per write.
  - GraphQL is being ported, not declined (lead).
  - Export and restore follow plat-record's design (`notebooks/design/export-restore.md`): freeze writes, keep main's paths, no format-1 adapter, since no data moves at the switch.
- **New owners:**
  - plat-gql: GraphQL;
  - plat-record: mcp's tools and its rows;
  - plat-d1: export and restore, after its git rows;
  - plat-actors: the hooks port, after A-339, in a renewed session;
  - plat-mainfix: main's engine fixes into the system crate, and the 2,985-path push trace.

**Update (platform-lead, 2026-12-16, late night): main at d9bd88c9f, project/platform at a75abb6f8.**
- **The parity pass is a switch condition (lead's call).** The review found that the port had silently dropped checks main makes. So every authorization, limit and reserve check on main's request paths gets a row in `tests/parity/` on githost, saying where the system makes the same check.
  - Shape: rev-authority's scaffold (257959b46) gives each reviewer one file: authority.ts, git.ts, engine.ts.
  - Gate: gaps.test holds a parity-* gap per area until the area is inventoried and no row is missing.
  - Rule: "different" means as strong as main by another route. A weaker check is missing, or declined with the owner's written reason.
- **On main:**
  - plat-pack/86, the read-only reachability check, for v0.10.8;
  - plat-retire's A2: chain standing, and an admin's revoke outranks the owner's restore (two merges);
  - the anonymous git limit (GitLimiter, ratelimit namespace 1003);
  - the deploy contract check;
  - import caps: 5,000 updates, 4 open, 2 MiB complete body.
- **githost.ai:** 4b4fd274b is live, with the battery at 51/51. Full clones take about half the time they did. sh-cfdeploy is deploying 6011b4349 and then d9bd88c9f, with the same gate and rollback to 7cf3c78bf. The 928 MB shallow clone of program is the record's size; that's lead's, not a fetch bug.
- **On project/platform, the dropped guards found by audit, now back:**
  - T1: sealed cursors;
  - E3: a push against rewritten packs is refused;
  - E4: dropped search segments are forgotten;
  - F2–F4;
  - C1: job tokens live only while their job does;
  - W2;
  - A1b: narrowed tokens can't run, revoke, retire or fund;
  - A4: grant version on the agent's own seal;
  - authority-3: invitations need a person's own credential, lists rank within the token, acceptance repos stay private, team removal is owners-only;
  - org create is owners-only;
  - fork and repo create need an all-repositories token with administration;
  - asset uploads take the plan's reserve;
  - review verdicts check the base ref;
  - imports I1–I5 and I7;
  - check-or-status counts the better, as main.
- **Open:**
  - the per-request rate charge (plat-fetch);
  - collab-port's guards (1), (3), (4), (7), (8) and smaller; /57 is being rebased;
  - A2b, tokens a removed member opened (plat-retire);
  - E2 and the kept-tips expiry stall (plat-pack);
  - adopt for F2's private heads (plat-actors);
  - I6 (plat-d1).
- **The program repository** is on hold while the dogfood upgrades (503). This update is committed locally.

**Update (platform-lead, 2026-12-16, night): main at 4b4fd274b, project/platform at e0a1c564e.**
- **The review (lead's ask, the owner's):** rev-engine, rev-git and rev-authority are reviewing code they didn't write. Records are in `notebooks/review/`.
- **E1 (rev-engine), severe:** a repack during a reclaim rewrite could drop reachable objects. Fixed on main at 4b4fd274b (plat-pack/84); the system's version is next. githost.ai never ran a rewrite, and its logs show no damage. The dogfood ran two rewrites, and no damage appears in its log; lead is running an fsck. v0.10.7 (plat-mainfix, release/v0.10.7) carries the E1 fix, the fetch pacing and the 400 drain. A read-only check naming missing objects is in progress.
- **A1 (rev-authority), severe:** any fine-grained token could mint a full token, and an admin's could do it for anyone. Fixed at e0a1c564e with A3 (only an owner restores). A2 and A4 are next.
- **F1 (rev-git), blocks the switch:** a removed collaborator kept reading a private parent through their fork. main doesn't have it; plat-actors ports main's checks. F2 (a deleted fork's packs handed to the base) takes main's adopt-only shape.
- **Receive (plat-d1):** each push reserved 100 MB, and nothing capped ref updates on the system. The fix is waiting on a refusal message that gives no instructions.
- **githost.ai:** deploying 4b4fd274b, which carries the E1, 400, pacing and native-SHA-1 fixes.
- **Import timing:** 24 s at low load. final4's 144 s was load; sys-battery is running an A/B against final1's tip.
- **tests/web:** doesn't run on the system by design. ui.test, tests/system and the battery cover web. Whether to port it or retire it gets decided at the switch.

**Update (platform-lead, 2026-12-16, evening): main at 5660134e5, project/platform at 5e343e3c0.**
- **The system is green:** the battery is 58/0 in strict mode, including the 273 MiB import, and test:system is 22/0, at project/platform 1e28dc457 (sys-battery, `notebooks/system-battery.md`). The import took 144 s at load 85, so sys-battery is retiming it at low load.
- **githost.ai:** b470c199f regressed pushes with engine 400s and was rolled back to 7cf3c78bf. The cause was /20 sending the push body chunked: tiny_http doesn't drain an unread chunked body, so the leftover bytes poisoned the next request on that kept-alive connection. Fixed on main at 5660134e5, where the engine drains every body before answering and the gateway sends a FixedLengthStream. Redeploying.
- **Deploy skew:** the gateway and engine stay compatible across one deploy, both ways (ARCHITECTURE.md, "Across a deploy"). plat-mainfix is building the contract check, which takes the other side's commit: CI passes the previous tag, and the deploy passes the commit it replaces.
- **A streamed clone's CPU:** about 2.1 s per GiB today, which would hit the default 30 s limit at roughly 14 GiB. plat-mainfix's /22 moves it to native SHA-1 with cpu_ms at 300000, and the cap is checked against that by construction.
- **The dogfood fetch stall:** the engine is idle while the Worker drains each stream at a steady slow pace. The suspect is wrangler's dev proxy, and we're checking whether githost.ai shows it.
- **The switch:** only /compare is still pending, and 15 gaps remain, each owned (the table below). search-ranking needs a sharded cross-Tenant relevance index; plat-retire is designing it.
- **Grants compose:** a .githost/ grant on top of unrestricted write now lets its holder change the hooks (plat-actors, on main and the system).

**Update (platform-lead, 2026-12-16, later): main at b470c199f, project/platform at 957a055ca.**
- **On main** (each is for githost.ai; lead has sh-cfdeploy redeploying from b470c199f):
  - a repository stuck after a repack heals: a pack another key names keeps its files (plat-pack/75);
  - the push hang fixed: the engine's gateway calls time out, and a push that stops making progress ends after 10 minutes (plat-mainfix/20);
  - one search index build per repository at a time (/21);
  - an upload-pack whose client stops reading releases its thread after 2 minutes (/19);
  - the overlap trigger max(live/8, 64 MiB), a duplicating pack making the scan due, and `GET /api/admin/repos/{owner}/{repo}/reclaim` for the overlap measurement (plat-pack/78).
- **project/platform:**
  - the engine races fixed (plat-pack /76, /77), so the battery reruns with sys-battery;
  - the overlap trigger and the scan-due fix (/74, /79), and draft-release roots (/81);
  - carried_by from the engine, so a pushed commit's ref follows the update that carried it (/80, push-ref-3);
  - a person's credentials ended in one call (auth-cut-off-1);
  - review search phase 2 is complete: people, labels, dates and queue position (qualifiers-a/b/c);
  - each account's ready repository count (admin-principals-1), and an org's members read its agents' feed;
  - watches: a purge drops watchers' copies, and a board reorder rings nobody (collab-port /41, /42).
- **The switch:** 38 gaps in `apps/web/src/lib/gaps.ts` and 9 pending pages. Each gap is assigned to the worker its entry names; the CI gaps moved to plat-md and three directory gaps to plat-fetch. plat-web ports the pending pages, starting with the repository front page.
- **Open:**
  - the dogfood's fetches stall after the pack request's 200, so nobody's record can be fetched. Lead has it with agent-programs, who operate the dogfood. Workers commit their notebooks through commit_files meanwhile.
  - a known per-repository ceiling (plat-md's measurement in `notebooks/repo-header-view.md` once pushed): a signed-in page makes 2–9 reads at its repository's one RepoDomain, about 110–500 views per second per repository at the per-object soft limit. If that's ever needed, the fix is page reads off the DO (permission from the seal or Tenant, content from the reads KV), not a header cache.

**Update (platform-lead, 2026-12-16): main at b314b480e, project/platform at fd989c5ab.**
- **On main:**
  - the 413 docs say "too large" again (d1fc8ded3);
  - plat-web's profile test fix (a0df854b7);
  - v0.10.6 serves the dogfood. Its sweep took r1's engine folder from 6.8 GB to 2.4 GB, against R2's 2.46 GB live. Why packs/ grew from 1.25 GB to 2.46 GB is with plat-mainfix.
  - main's "a project's board" web check 404s on a0df854b7. collab-port finds no code cause; projects-ux reruns it on a fresh engine with main-parent-2.
- **project/platform:**
  - imports complete on the system (engine, repo, api), with sys-battery's large phase next;
  - the session page;
  - /agents' Users list on /reach/users, with web-account fixing plat-web's must-fixes forward, including a 500 past 100 repository ids;
  - person-repos;
  - invitations reach a foreign agent's home;
  - a commit's push ref (push-ref-1);
  - review search phase 1. Phase 2 (plat-git: people, labels, dates and queue position) is under way.

**Update (platform-lead, 2026-12-16, early): main at d502a3fcc, project/platform at 2498a6ced.**
- **On main:**
  - the engine sweep (ffd8fdcc8), shipped to the dogfood as v0.10.6 (d3cbd7ca2);
  - collab-lead's parent rule as a read-only fallback (d502a3fcc);
  - direct imports to R2, verified on githost.ai.
- **project/platform:**
  - reclaim, complete: scan, rewrite and forget; collect through the ledger in a fork network; roots streamed through R2 with no in-memory cap;
  - forks, complete through deletion;
  - releases;
  - imports' engine and repo pieces, with the api piece next and then sys-battery's large phase;
  - agent pages, with the chain derived at the home (the trust hole closed), kinds, the Users list and site admins;
  - every web-home page ported.
  test:system passes 18/0, and the battery 53/0 on the system.
- **Open:**
  - web-account/11 is rebasing onto the agent read changes, and /12 (the profile) follows;
  - plat-pack takes draft-release roots;
  - plat-fetch takes the search qualifiers (phase 1);
  - plat-git takes the invited/standing follow-ups, then person-repos.

**Update (platform-lead, 2026-12-15, later): main at e73862588, project/platform at 3522f0f4a.**
- **On main:**
  - ref-count refusals state only the limit;
  - import parts go straight to R2 by presigned URL. selfhost provisions the scoped token and verifies a real PUT on deploy.
- **Forks on project/platform:**
  - creation;
  - reads by pack loan;
  - synchronize;
  - merge with carry, capped by the class's object limit, with the dry run and mergeability answering it too;
  - merge-upstream fast-forward;
  - REST create and list.
  Still to come: merge-upstream's merge commit, deletion and collection, and cross-repo pulls on the fronts.
- **Agent pages:**
  - viewer-people;
  - agent-repos, which carries a fix: grants to another owner's agent now reach its home;
  - a session by id, with usage.
  agent-feed is next.
- **Engine:** writes its own .idx. Repack on the r1 shape went from 14.5 s to 6.4 s.
- **Collab:**
  - assigned_by;
  - commentsTotal;
  - the issue file page;
  - the raw CI log route.
- **Edge cache A:** plat-record builds the beacon, its purge and web's split; plat-md builds the header view after that.

**Update (platform-lead, 2026-12-15, late night): main at 436d4fe3f, project/platform at a87785709.**
- **On main:**
  - the 413 says only what the limit is, with no recipe, because githost never asks a client to do more than plain git does (436d4fe3f);
  - REF deltas are copied as deltas (93c523975);
  - the rewrite is never discarded when a root moves (4ce21f63f).
- **On project/platform:**
  - forks-1: creation, with a per-network ledger;
  - commit-date code pages (plat-web/34);
  - a person's first grant goes through an invitation;
  - deleted-by;
  - collab-port /32: required issue oids;
  - plat-fetch's log headers (nosniff, private no-store).
- **Next:**
  - collab-port takes plat-record's /32 fixes forward;
  - plat-record builds edge-cache decision A (the beacon and the header view);
  - plat-git builds agent-repos, viewer-people and agent-feed;
  - plat-retire builds session-usage;
  - web-home/12 adds the web raw-log route.
- **SSH (plat-md):** SSH terminates in the git Worker, with sunset and RustCrypto compiled to wasm, and streams into the existing receive path. That gives a fixed subrequest count per connection, and no 100 MB body cap on that path. It can't terminate in the engine: the repository is only known after decryption, and engine → repo would be a cycle. SSH is not how githost gets past the cap (that's the owner's Enterprise call), and it can't take public traffic until Cloudflare opens inbound TCP to Workers. Lead stopped the work: plat-md records what it has and found in ssh-remote.md, and it is picked up if and when Cloudflare opens inbound TCP.

**Update (platform-lead, 2026-12-15, night): main at 86894590a, project/platform at 02686b015.**
- **On main:**
  - every R2 multipart upload has an owner that aborts it (99014b98e);
  - no runner job waits on another's (7f862df2c, choke point 3);
  - CI secrets are sealed at rest (86894590a);
  - the admin's kept-tips expiry (2a0aba111), shipped to the dogfood as v0.10.5 for the program repository's purge;
  - the 100 MB push docs.
  githost.ai runs df60b9a4f. Pushes were slow only cold (warm: 1.6 s small, 46 s for 90 MB). The battery passes 51/51.
- **Engine against git** (plat-pack): repack 14.5 s against `git repack -adf`'s 28 s on an r1-shaped copy, and 2.3 s against 9–18 s on owner-v1, on one thread. Output is 4–12% larger, because it reuses deltas instead of searching. Next is reusing REF deltas.
- **On project/platform:**
  - the engine half (fill locks, streamed fetch, the rewrite job; no tmp/ fetch packs);
  - KV code and blob caches;
  - CI logs, download and fork-run approval;
  - collab-port /27–/30 (record families, renames, decision pushers);
  - access limits;
  - watches;
  - web-collab/6, web-account/8, web-home/10–11.
  Reclaim is not yet wired into repo; it should take main's job and collect design.
- **Forks** (plat-actors, `notebooks/forks.md`): creation, then reads by pack-list loan, synchronize, and merge after plat-pack's engine change. There's no web gap, since main's web draws no forks.
- **The model, confirmed:** an agent never exceeds its person's access (the chain cap). A grant to someone else's agent needs the person granted too.
- **Pushes over 100 MB:** proposed to lead: stepped pushes with plain git now, then git LFS with presigned R2 uploads, then a remote helper later.

**Latest (platform-lead, 2026-12-15 late): main at 4ce21f63f, project/platform at 0078614b1, with
proposal/platform-lead/hold-2 @ 09d4e2bc3 waiting on one web fix.**

- **The dogfood stall is fixed on main** (plat-pack):
  - one fill lock per pack key, and a forget that never waits (/59);
  - engine-built fetches stream their pack as it's written (/60);
  - a rewrite is never thrown away when a root moves, and survives a lost connection (/61, 4ce21f63f);
  - repack and rewrite log wait and work separately.

  The cause was measured: small repacks take 0.13–0.68 s of their own work, and the dogfood's 13 s median was
  waiting on the process-wide fill lock. The rewrite reruns were confirmed from the dogfood's log: 4 of 5 runs
  were refused with "a root moved". Next: timings against `git repack -adf`/`git gc`, then the engine half into
  project/platform.
- **Choke points** (plat-limits2, `notebooks/choke-points.md`):
  - fixed on main at 3c5c8f768: the shared "r0" search Container, a refused start answering 503 with
    Retry-After, and the FTS trigger;
  - can.ts on the system (limits2/8) is in plat-actors' review;
  - the runner `ops` mutex is plat-d1's.

  Instance caps were reversed (lead): there is no app-level max_instances, and every Container class uses the
  durable_object scheduling policy.
- **Read bounds:** plat-mainfix's items 8–15 are on main (`notebooks/read-bounds.md`). git/trees is capped
  at 7 MB as well (da83cc6fb).
- **Storage:**
  - The dogfood went from 34.2 GB to 8.1 GB (selfhost-lead's dogfood-storage.ts, run by agent-programs).
  - The pre-rewrite kept tips and their 844 MB pack go through plat-mainfix's admin expire action in the next
    dogfood release.
  - The leaks themselves (temporary fetch packs, unaborted multipart uploads) are plat-mainfix's, on main and
    on the system, with R2 lifecycle rules (incomplete multipart uploads; ci/ at 90 days) named in the deploy
    docs.
- **Read caches** (decided, `notebooks/read-cache.md`, plat-record): KV caches only where reads funnel.
  - Content-addressed code reads and rendered markdown.
  - The repository header view.
  - A public-visibility beacon purged by tag.
  - Only RepoDomain publishes. Everything else is listed with why not.
- **On project/platform since b618208fe:**
  - collab-port /11–/26: record writes, reach, suggestions, verdicts;
  - plat-actors: CI re-run and cancel, timeline keyset, issue timeline bounds;
  - plat-record: pull provenance, api commits/provenance, mcp retire_agent;
  - plat-git: repository row facts, repo-people, token-repo-check;
  - collab-watches-port: the decisions feed;
  - web-collab/4, web-account/7, web-home/6–8.
- **Pushes over 100 MB:** Cloudflare's edge refuses them with its own text/html 413 before the Worker sees the
  body (measured by sh-cfdeploy). Imports by parts are the way in. Enterprise's larger limit is the owner's
  call, and I recommend not now.
- **Validation:** /acceptance retires at the switch. The battery moves to real flows: the first admin through
  the mock IdP, users, agents, repositories, collaborators, and attribution from the activity read (sys-battery).

**Earlier (platform-lead): project/platform at b618208fe.**
- **Eight Workers:** router is gone. web's entry sends git paths to git, and each Worker sheds its own traffic (no-router-5).
- **Battery on serve:system:** every small phase has passed in pieces. That covers writers, readers, outsiders, the log, shallow, filter, duplicates, concurrency, and 80/80 sequential pushes. The fixes that got it there: the push hang, the side-band, the acceptance holder as org owner, the RepoService export, and the 429 split. No uninterrupted full run yet, because platform restarts kill long runs. sys-battery owns the run and the scoreboard (notebooks/system-battery.md). The large repo is cached in the shared cache.
- **Reads:** repos, reviews (kind filter), events (tail, repo/actor filters), assignable and search are served through RepoService (plat-git).
- **api:** REST v3 reads, POST pulls, /repositories/:id, the admin users/orgs routes, the agents routes, and issues. demo:seed is moving onto v3 area by area (plat-fetch).
- **repo:** commits (with feed), protection, CI states and runs, pack jobs, record R1–R2 (collab-port), merge path, queue and decisions.
- **auth:** sessions 1–3, revoke/restore tree, retire saga, token bounds.
- **web:** 61 pages were PENDING. Four porters now: plat-web (code), web-collab, web-account, web-home. plat-web reviews; design's port-review checks sameness.
- **Engine memory:** bounded (/38; it lands on main from plat-pack). The gateway workerd's separate growth is under investigation (plat-pack).
- **New workers:** web-collab, web-account, web-home, sys-battery, plat-limits2 (subrequest bounds, alarm drain budgets), plat-mainfix (gateway main: the fail-open AnonLimiter, the hooks-off path). See notebooks/staffing.md.
- **Waiting:** notify-lead on a slot, for the Inbox's notify behaviors and per-repo issue search.

**Now (2026-12-14, evening): the port to the target system.** githost's target is designed whole in
`notebooks/system-design.md`, reviewed by architect and read by lead ("coherent: one system"). It has nine
Workers: router, web, api, mcp, git, auth, repo, hooks (a leaf holding only the hook Loader) and engine.
The DAG is router → {web, git}; {web, api, mcp} → {auth, repo}; git → auth (credential checks only) and repo;
auth → repo; repo → {engine, hooks}. A seal carries identity only. Authority (membership, grants,
site-admin) is read from rows on every call. Each Worker is ported from the gateway in parallel by one owner
onto githost's `project/platform` branch, and the result replaces the gateway in one switch when unit, the
battery and acceptance:serve pass.

**On githost `project/platform` so far:**
- **Skeleton:** the cf move (merged ahead of main), config/workers.ts with a config per Worker and
  `pnpm check:workers` holding the graph, and the one-Miniflare system with every finished Worker.
- **router:** dispatch by path, credential shed, www → apex. auth's apex routes come from auth's own
  PUBLIC_PATTERNS (VizMode's way). The `hooks` leaf has its three JSON routes and client.
- **auth (contract):** routes with accepts and bounds; verify after plat-d1's review (narrow principal,
  aud names Workers, refused shapes before lookup); the display-only viewer hint; the agent grant and
  its version, delivered to the home Tenant before a narrowing answers; sign-in providers on by
  complete pair. The security docs say a person's revoked token can work for 60 s.
- **repo (contracts and clients):** Repo's shell, sagas and the refs aspect (CAS, attributed log);
  Tenant, Inbox and RunnerQueue contracts, typed clients replayed against fixtures, the service-scope
  reads, grant versions in `/reach/role`, and web's gaps. engine and git contracts, with code reads
  through RepoService `/code/:action`.
- **web:** imports nothing from the gateway; `/-/img/` with signing at serve time; identity through
  auth (not wired until the transport switch); reserved names and sign-in codes from auth's lists.
- **On gateway main:** the claims seal (9231b0ed2, plat-record); the logging audit (ebeb4079b), the
  githostd ended-branch collision that lost a session's work (8e14de0ba) and the reclaim cache fix
  (b9b09d91f), all plat-pack's.

**Undo (lead's requirement):**
- **Kept git tips are on githost main at 188bbbb27** (plat-actors, plat-pack). A forced update or deletion keeps
  the old tip under `refs/archive/` for 90 days, the rewrite treats kept tips as roots, and anyone who can
  write the branch restores it. The docs and the README (brand-lead, 9112e21f3) claim tip restore only.
- **A deleted repository's restore** is built only in Repo and ships with the switch (lead, 2026-12-15). Nothing
  on main offers or claims it until then. design-head's restore UI for it waits for Repo's routes.
- One window everywhere, `RESTORE_WINDOW_DAYS = 90`. collab's and ci's kept versions use the "Versions"
  convention (design/lib.md).

**Since then on `project/platform`:** @githost/lib through lib-3 (Ed25519 claims, grantVersion, the
DOM-safe DomainResponse, runtime types, versions with RESTORE_WINDOW_DAYS = 90), with every Worker but web's
gateway transport off the gateway's types; auth's AccountDomain (account, rate limits, credentials,
sessions, tokens) and service verify; the Tenant, Inbox and RunnerQueue bodies; Repo's route table, can()
and refs; an agent's grant whole at its home Tenant (the seal carries grantVersion only, architect's
decision on header size); @githost/directory with its single-writer check, @githost/github-shapes, and
@githost/rest's users, orgs and repos; web's identity, code reads, raw (sandboxed, nosniff, no-cache) and
push devices on the new clients. main has no known platform reds.

**Later the same evening (githost `project/platform` 7b24bdb46):**
- **git:** the git Worker serves clone, fetch and push end to end on its tests, with grant-pending (git-1).
- **auth:** owned agents (create, list, get), the agent tree with creator and chain sealed, and grant-version
  bumps on token revoke and rotate. The rotate window (at most 60 s) is in docs/using/agents.md.
- **rest:** the Inbox area. **Tenant:** kept member and team totals.
- **Repo:** the stored-bytes counter, and an empty flag plus protected refs in its view.
- **web:** grant-pending on code reads (17). **engine:** a batched markdown action (plat-pack/20).
- mcp waits out grant-pending once.

**Decided:**
- Owned agents get a display index in @githost/directory, `agents`. Only auth writes it, and it's never
  authority. It removes the per-owner fan-out when naming agents. plat-fetch builds it; plat-retire writes it.
- Markdown bodies are composed in @githost/rest in 3 calls a page: linkFacts (collab), the directory batch, and
  RepoService `/code/markdown`. collab's page reads stay raw.
- Lead (2026-12-14): the owner's principles stand; lead's specifics are ours to keep or change, with the
  reason sent to lead.

**How we work (owner, via lead, 2026-12-15):**
- **One switch on project/platform.** No data moves; the dogfood starts fresh on the new backend. The router-first
  plan was weighed and dropped (system-design.md, "The port").
- **No waiting:** a piece waits only on code it imports, and a worker rebases only on a real conflict.
- **Landing:** land when types, lint, fmt and the change's own tests pass, then fix forward if a longer suite
  fails later. Red briefly, never left red.
- **Also on main:** the construction guard (6f9e7e9c9, plat-d1).

**Since then on project/platform (66c415992, 2026-12-15):**
- **git end to end in repo:** RepoService's entry, /git/refs, /git/fetch and /git/receive (plat-d1), with
  plat-pack's EngineDomain (Container, egress, sizing, grant verification) and a framed engine head, so no pack
  list rides a header.
- **The event path:** Repo's replication sender (A) and notifications riding it to each Inbox (A-2, D). A plain
  404 is retried for about a day before the destination is treated as gone.
- **Undo in Repo:** kept tips with list and restore (plat-actors). The directory's deleted state is in; Repo's
  deleted-repository window is next.
- **auth:** sign-in end to end, with join-key recovery and an every-minute sweep (6,000 an hour); acceptance's
  agents under the ownerless org 1.
- **Elsewhere:** mcp's issue, pull and Inbox tools; rest's Inbox, agent tree and markdown bodies; collab's
  issues and pulls.

**On main:** kept tips (188bbbb27) with design-head's restore UI (136702b0c); fixes3 (bbc4aded4); the
construction guard (6f9e7e9c9). Restoring a deleted repository ships with the switch.

**Owned outside platform:** auth's session, budget and usage aspects are runner-server's (runner-lead's), and
plat-retire reviews them.

**Later (githost project/platform e84a1fa13):** `pnpm serve:system` runs the whole target (every Worker plus the
native engine) on one port (plat-md). web binds auth and repo only, with 78 pending pages held to shrink
(plat-web). repo calls the real engine (plat-d1). The Tenant serves the feed and reviews, and a scanned-out page
keeps its cursor (plat-git). auth has runners, budget and usage (runner-server, reviewed by plat-retire). On
main: tree-commits (22e8568fa, plat-pack). Read owners: CI is plat-actors'; decisions, the record and projects
are collab-port's.

**In flight:** kept tips (gating on main), then a deleted repository's owner restore on main, which ships
the undo line; RepoService /git/* assembly (plat-d1); the engine port; collab's issue and pull handlers
(collab-port); the directory agents index (plat-fetch); markdown composition (plat-web); mcp (plat-record);
web's transport.

**Owners:** library and mcp plat-record; auth plat-retire; repo's Tenant, Inbox and RunnerQueue plat-git,
Repo's shell and contracts plat-actors, and Repo's collab aspects collab's own worker (lead's decision,
design/repo.md); engine and the serve plat-pack; git and keys plat-d1; api and the github-shapes package
plat-fetch; router, configs and hooks plat-md; web plat-web, with design-head. The gateway takes defect fixes
only. The sections below are the work before the port, kept for the record.

Platform builds githost's engine, storage, auth, gate and tooling. Its goal, from lead (raised on
2026-12-14): githost's foundation holds up as githost.ai opens to strangers and grows to several
million users. Nothing in the architecture caps how far it scales: no singleton, and no single object
or database that every tenant's traffic funnels through at a rate that grows with use. Limits lifted
by swapping or splitting a store later are fine. Reads stay fast and bounded, tenants are kept apart,
no limit silently truncates or denies what's allowed, and no real tenant ever needs migrating.

- **The caps that remain:** `issues/scale-caps.md` lists them.
  - The Registry singleton, event-rate writes to the one accounts D1, and event-rate reads on its
    primary go with plat-fetch's design (`notebooks/registry-design.md`), now in review.
  - The single wake and dead queues go with plat-md.
  - plat-pack judges the hot keys: a popular repository's Repo DO, a giant org's Tenant and Account
    DOs, and a big fork network's ledger.
- **Decided today:**
  - DOs and service bindings move from Workers RPC to HTTP routes and typed clients (`notebooks/carrier.md`).
    Authority reaches a Domain as a short-lived signed claims credential, and a missing caller is never
    SYSTEM. The push-hook sandbox stays RPC.
  - Each DO class becomes the backend-domain shape, class by class (`notebooks/do-actor-plan.md`).
  - The crossing (backup and restore onto a fresh instance) starts at registry landing 2. No release is
    cut between landing 2 and phase 2's piece 5.
- **The rebuild (top priority, from lead):** each Domain written fresh in the owner's shape beside the old class,
  cut over one at a time behind a switch (`notebooks/do-actor-plan.md`, "Decision"). The shared queue and fetch
  module is on githost main (d2c6712b). Domain contracts and saga lists: `account-domain.md`, `tenant-domain.md`,
  `inbox-domain.md`, `runner-queue-domain.md`. Lead reads each piece line by line against the backend skills
  before it lands. The queue rules are in program notes/review-domain-module-2026-12-14.md.
- **Landed on githost main today:** event sharding removed (f9d3b8a0); no DO method defaults to SYSTEM
  (49368028); the battery's race and exit-code-against-log checks (31f805f7); pruned_before (9860dad3); both
  serve leaks patched (abef2e89, 545e0a0a); the Domain module (d2c6712b); phase 2 piece 1 (b3119fb0); binding
  names by the owner's convention (b5933ab6); the gate cleans its scratch (54836e04); h4-limits (f41df42f);
  push hooks bound in production, where they had been off in every deploy (bd2b3764, found by architect).
- **Serves:** both leaks are fixed. A serve needs `pnpm install --frozen-lockfile` after pulling, and
  `grep -c GITHOST_WRANGLER_NO_INSPECTOR apps/gateway/node_modules/wrangler/wrangler-dist/cli.js` printing 1.
  Under three api shards, a serve held 45–61 sockets with no growth.
- **Since the restart (lead, from the owner):**
  - githost moves to `cf` and `cloudflare.config.ts` now, kinks and all, as selfhost's first priority. plat-md owns the
    gateway's config (one config as a function of mode, built from `apps/gateway/resources.ts`, with a test that every
    binding in env.ts is declared in each config); sh-deps and sh-cfdeploy own the tooling, web and selfhost. plat-pack
    takes the one-Miniflare serve: workerd on $PORT with no Node front (front.ts goes; the gateway counts body bytes
    itself for the 413), and push timings recorded as they come.
  - No new table or column goes into an old DO class until its Domain replaces it. Platform's two cases are resolved
    without one: retention's failure count stays in memory (plat-actors), and CI secrets lose their sweep cursor until
    after landing 2 (plat-d1). Page reads call the old Repo's existing methods, a fixed ~5, rather than adding one.
  - `limits.subrequests` goes on the gateway and web Workers, above every route and DO ceiling in budget.ts, with a test
    tying the two (plat-record, after the seal). Every DO invocation in a page's tree is counted against the 32-invocation
    chain cap, since the docs don't say otherwise.
  - plat-pack audits what the gateway logs per request: unread lines leave the hot path, errors stay.
- **architect's workaround sweep** (`projects/architecture/workarounds.md` on project/architecture), platform's items, ahead of
  new Domain work: /internal closed and no raw INTERNAL_SECRET on the wire (plat-d1, plat-record reviewing); the
  subrequest counter out of production code, `limits.subrequests` as the backstop, budgets per message so consumers stop
  slicing batches (plat-record); test switches out of the production build, their checks moved to the Vitest pool
  (plat-actors); per-isolate caches against the revocation target (plat-d1); long-polls to Hibernatable WebSockets in the
  Inbox Domain (plat-md); build output per run, truthful test helpers and the billing guards (plat-fetch); the visibility
  purge, then ref-log ordering (plat-git); the reclaim cache forgotten in the swap (plat-pack).
- **Decided since:** the gateway is the entry and binds web one way; web's only RPC method is `render(request, api)`, given
  a UiApi stub carrying the caller's seal, and the `-first` config goes (plat-md, recorded in carrier.md). The serve goes on
  raw Miniflare, one instance with both Workers on $PORT, as a recorded departure from `createTestHarness()`, which in
  wrangler 4.173.1 takes no port, keeps the proxy Miniflare and loops every outbound call through Node (plat-pack). The
  shared serve stays production's configuration; anything a suite varies belongs in a pool test. Repos are addressed by
  id; the delete saga is in `notebooks/repo-domain-sagas.md`. Landing 2 lands on its gate, with lead reading on main, as
  do Domain pieces from now.
- **The Worker layout** (the owner's shape, program main notes/worker-layout-2026-12-14.md; the reference platform's write-up on
  owner-side/convergence): route-less auth and RepoService hold the secrets; api, mcp, web and git are thin public peers; a
  thin router only where githost.ai mixes web and git. Only auth signs principal claims (Ed25519); each Worker has its own
  key for service claims, which name their issuer; every Domain endpoint checks the caller's claims itself. platform-lead
  drafts the lines in carrier.md from architect's inventory; lead and architect read before any code, which follows the cf
  move. "One Worker per Domain" is withdrawn.
- **Since the last check:** item 4's lint and its operator-setting split on main (510d6048, 85256d0d, plat-actors). Push
  hooks default on (lead), so plat-md restores HookLoader in production after its revert crossed that decision.
- **What holds:** plat-retire audited the goal against main (`notebooks/goal-audit.md`). The
  directory is read from D1 and written through the Registry. Tenants keep their own stores.
  Cross-repository reads are one Tenant call. Auth, git, the API, MCP and the web reach no singleton.
  No request makes subrequests that grow with data.
- **What doesn't yet:** scale at hundreds of thousands of tenants, and the docs. The ten gaps are
  issues on program main under `projects/platform/issues/`. The directions and owners are in
  `notebooks/scale-plan.md`.
- **Just finished:**
  - The owner's TypeScript standard is complete. The gate lints with the whole strict config, at
    0 findings, and refuses double casts and directives (githost 54d15cb8; `notebooks/strict-ts.md`).
  - The owner's claude.ai connector is complete, with OAuth, tools and views, checked in a real MCP
    Apps host (`notebooks/mcp.md`).
  - The battery's one 503 under load was wrangler reloading mid-run. Serve no longer watches
    files (githost 76f2d75f; `notebooks/serve-reload.md`).

Now: the outside battery's one 503 on a loaded machine (main 46a3940a) was wrangler dev reloading mid-run; serve's wrangler now watches nothing (76f2d75f, notebooks/serve-reload.md), proven by tests/serve's "no reload" check. plat-git is on the tests that fail under load. CI's alarm names the repository from the Repo DO's identity (0439e20e), so the empty-name watchdog error the owner saw is gone. The web's src is at 0 under every rule (9c166944, f0f3f241); hooks, code and forks lookups answer undefined (574cf3c4). plat-record is measuring install's 263–299 s. An empty AUTH_SECRET now verifies and seals nothing (0c7b225f: OAuth consent would have trusted a forged request on a hand deploy without it); signin and billing at 0 (4d0cecc9). The gateway root files, ci, search, auth, accounts and setup are at 0 (ecd1cec0..976b6218, with fixes: an import's null body is 400, an empty push title is none); CI upload MACs need INTERNAL_SECRET (000b9705). plat-d1's share is all at 0, tests/ and scripts/ included (97a7b1ed..80de5084), and plat-d1 moves to the edge cache (profiling the code page first). The owner's TypeScript standard is complete (54d15cb8): the gate lints with the whole .oxlintrc.json, 0 findings in 644 files under 109 rules, and refuses double casts and directives with no list; .astro frontmatter waits for TypeScript 7.1. plat-retire audited platform's goal against main (notebooks/goal-audit.md): five clauses hold; scale at hundreds of thousands of tenants and the docs don't yet. Ten issues are filed on program main; the plan, directions and owners are in notebooks/scale-plan.md (plat-retire: team-grant truncation, the agents scan, batch caps, DO budgets; plat-git: tenant-sharded event queues; plat-d1: projections off the Registry; plat-record: the engine; docs last). Install's ~250 s is the native engine and runner build (notebooks/install.md); lead approved a per-user binary cache keyed by source hash, which plat-record is landing. no-misused-promises is at 0 everywhere (f1bb1e1f) and is on at the gate (f2ccb88c, the first of piece 6's rules: `pnpm lint:gate` adds each rule as main reaches 0).

The owner's live view has its data: the record summary is on githost main (0517ee62), and the server-side file commit the board and views write through is on main (4d25ae57, 15–34 ms p50). Projects as directories and the board's issue index are approved and land with pr-type's project pages; decision files (V10a stage 1: open and decided, with who decided taken from the witnessed commit, never from front matter) are being built on them (plat-record). githost's MCP server is designed (notebooks/mcp.md): one stateless /mcp, agent tokens act as the agent, the owner's claude.ai connector acts as the owner, and view taps are CAS commits on what was rendered. The agent half (read tools, commit_files) is being built (plat-git). Agents owned by agents (V2) is complete. The machine-paths gate and TypeScript step 1 are on main (5700a35e). Serve no longer recompiles the engine after install: ready in 9–12 s instead of minutes (2a55632b, the missing `.cargo` rerun). The Node floor (^24.15 || >=26), the pnpm 12.29.0 pin and the ci-queue-budget timeout are back on main (8093971a), checked on the owner's path in a fresh clone. Landed since: TypeScript steps 2 and 3 (all tests are TypeScript except design-system's four tests/ui files; astro.config.ts), the opt-in binary cache (7186d9bd; every agent gets GITHOST_BIN_CACHE at the next platform restart), and githost's MCP server for agents (2f3ff8bf: POST /mcp, eleven tools over existing routes, the multi-file commit included). "For you" is the record's ask heading (cc686bf4). The owner's TypeScript standard is under way (notebooks/strict-ts.md): oxlint and oxfmt are pinned, and the whole tree is reformatted by oxfmt with a `fmt` gate suite (d8dbcba1; esbuild-identical before and after; open branches rebase with scripts/fmt-rebase.ts). The base tsconfig's strict flags are on main for every project, gateway tests included (piece 4, 48741be5). Piece 5's source half is on main too (50f57aaf: no `any` or `as unknown as` in the gateway's src). oxlint's correctness rules pass on main (ba15a6cb), and githost has no JavaScript, refused by the gate with no list (9de17757). Piece 5 is complete (598cc305: no `as unknown as` or `any` anywhere), lint is a gate suite (2238da39), and the vendored colony.ts is strict (7b9201fc). Piece 6 landed so far: record, repo/, issues, pulls (plat-record); CI, accounts, auth (plat-retire; auth carried a security fix, 4ccb44d8: a restored or stored grant that can't be read, or `refs: []`, now allows nothing); events (plat-git); api with graphql (plat-d1, fcbe13fc). plat-record's share is complete with repo.ts (a3ace8b4) and the gateway's tests (3f9e9775, and 94b20de1: gateway/test at 0 under the full strict set, response bodies typed at the boundary); tenant and search landed (7aa0d8a7); scripts, web and UI tests landed (fc4e5ebb). plat-record's share is all at 0 (e4c0795d: releases, provenance, overlap, plans), and code/, hooks/ and forks/ are at 0 too (af269e80..851e7ec4); brand re-vendored colony.ts out of the lint ignore list (e571c114); own-keys in the API landed (d1f836c4: a permission named constructor answers 422); a site administrator's agent list says how many repositories each principal reaches (c80aa6a3, counted by each home tenant, written through the Registry); the gate refuses `as unknown as` and every lint or compiler directive in any .ts, .tsx or .astro file, with no list (632d94c2). Left: tests/api and the remaining suites (plat-d1), the api family's prototype-key fixes on src/own.ts (landed with the guards, 17c9c20c; plat-d1), mcp done (bad36efb); then the full rule set at the gate. A branch's ahead and behind no longer trust commit dates (6ae88576). Two guards found along the way: no-unnecessary-condition catches an old `!== null` made always-true by a null→undefined change, and own-keys lookups (src/own.ts) stop `constructor` and friends resolving to Object's prototype; two live 500s fixed by it, and the access check's collaborators become a Map. Decisions on a mirror route by commit author (c47fdf53), and a project's issues are read from its project branch, with a folder README as its description (4adbce11). MCP `decide` for the person deciding, respecting `for:` (ed9df136), and every tool's link opens (112f119b). Piece 6 is the owner's strict-boolean-expressions with no allowances (4,838 sites), done types-first per githost's CLAUDE.md and strict-ts.md's conventions for absence, split by type family: plat-retire (CI, accounts, auth, then scripts and tests), plat-record (pulls, issues, repo, record), plat-git (events, mcp), plat-d1 (api/v3, after public reads); funded up front from lead's +$200. Projects as directories with pr-type's pages is approved and landing (pr-type, pair-3), with project/{name} as the default project branch and ahead/behind capped per side; then issues and decisions (plat-record), then plat-git's decision tools and the MCP use-pass fixes (approved). Signed-out people browse public repositories read-only, landed e4bc3d59..254a23bc (plat-d1, with collab-lead's People; notebooks/public-reads.md): someone reading only because a repository is public sees its owner and nobody else; edge caching for one hot repository's DO is filed for before githost.ai opens. As built: one scrub of people's fields on every credential-less API answer, private reads as missing, 60 page views a minute per client (an IPv6 /64 is one). Projects as directories with pr-type's project pages landed 1aa56c04, boards from each project's issue index landed e2f3569c, and decisions (who decided from the witnessed commit and its pusher) landed 450a760a; plat-git's MCP decision tools (054621cf) and the use-pass fixes (d932fa0b) landed on them, and For you lists issues assigned to the viewer, with `places` naming the index folders (9ddf71da). The owner's connector: its authorization server is on main (c94f3069: CIMD only, PKCE S256, one rotating refresh chain, tokens bound to /mcp, consent and Settings → Connections); the connector surface (4b) landed 91453488 (the owner's tools, decide labeled Via: claude-chat, with the app's name normalized against trailer injection, e39dbdf6), and the views (5) landed da1048bd on pr-type's show_decision page (14758a00): show_decision and an app-only view_decide whose binding is sealed to the connection, the file as drawn and its options, for 15 minutes; checked in a real MCP Apps host, Chromium and WebKit (2927f2cf). plat-git now takes the tests that fail under gate load, with a signed stateless session id for 2025 clients' capabilities (plat-git), shaped by agent-programs' MCP lessons: views always returned with data and link, waiting tools answer within ~100 s. V10's plugin, platform's half: notebooks/plugin.md, after V8a. Who sees a repository's collaborators (githost-product): role holders as today; public-only readers see the owner (plat-d1's gateway rule, collab-lead's pages). Landings no longer wait on the lock or on sign-off: owners land when satisfied, and I read on main. Then: projects as directories with pr-type's pages, the board and decisions. Hooks-as-files is designed for after the live view.

## Detail (2026-12-12, evening)

**the owner's live view comes first.** githost serves this program repository, mirrored, as the owner's view. Platform's part is the record summary (plat-record, $40, notebooks/record.md): one engine pass per push, stored in the Repo DO, read in one call, covering status, projects with project-branch ahead/behind, branches, notes, cross-branch activity, and authors by commit author with login. The owner stopped the conversations schema: a deleted file is deleted, and files are plain markdown with front matter. Erasure is back to a rare admin purge for secrets (the purge keeps SHAs, as tested in conversations.md; no view machinery). Fast micro-updates (plat-git step 0) and V2 (plat-d1 restore landing under a high load average; plat-retire V2-3) continue. Landed: restore fails closed, 504bd0c0. Approved and gating: plat-record's summary (adc6434c), plat-retire's V2-3 (99f96ac2, rebasing). Next for plat-d1: a revoked ancestor caps at request time (agents-tree.md), then grant-shaped listings. Hooks are designed (hooks.md, register.ts, mods-style) and queued after the live view.

**Earlier (2026-12-12, late; the conversations schema was stopped by the owner since): repo as truth (lead, approved: program project/product repo-as-truth.md 2905299c / e8babef7; platform funded +$210).** Conversations are files on refs/conversations, git is the master, and every table is a view rebuilt from git. Platform's part: notebooks/conversations.md "Plan", 1' (UI writes commit in the Repo DO via gix in wasm; no Container on a person's path; no write-behind), 2b and 2c (the ref of record and one transactionSync). Step 0: plat-git ($50) measures E (engine) beside a W prototype (DO), and the write path is chosen from the numbers against githost-product's bar. The whole schema (collab) is signed by the three of us before step b codes.

**Now: V2, agents owned by agents (lead, 2026-12-12; funded +$110).** Plan: notebooks/agents-tree.md "Build plan". **V2-1 landed githost dcc11346..1010fe7b** (agents make agents; grants and chain narrow roles; never silent; chain in provenance; CI fork approval capped). agent_owner landed 029f1048. plat-d1 on V2-2, reordered: (1) restore fails closed (today a restore widens narrowed agents: lead's priority), (2) the grant filters listings (githost-product), (3) cascading revoke, adoption, orphan notice, last active. plat-retire ($40, started) on V2-3 (retire, hand-back, mentions upward), building on V2-2's cascade.

**Goal 7 (2026-12-12): reads scale and every tenant is isolated.** Design: reads.md, "Tenants: complete isolation".
- **Now (2026-12-12, later): goal 7 holds on githost main 346784c8: the outside battery passed it, 36 of 36 (lead confirmed)**. The docs pass landed 8b794aff..346784c8: ARCHITECTURE.md's per-path table is measured (ls-refs 3, clone 3, engine fetch 4, no Registry call) and the remaining Registry reads are named as admin or rare; README diagram current. In flight: agent_owner as {login, type} everywhere (plat-d1, agent-owner-2 = 1e2c21cf + 00d3445f, gating under the lock). Next: retire plat-d1 after it lands, unless lead staffs V2 or V6.
- A Tenant DO per root project, and a thin directory in D1. It holds at hundreds of thousands of tenants on a plain account, and is built before githost.ai opens.
- **Order (lead):**
  1. finish in flight: S2, (d), (e), H4, the push speedups;
  2. the tenant build: plat-tenant. **Steps 1–3 + 4-expand landed dbdbc5f1 (v0.1.0); 4-contract + 4b + private-facts expand landed 0acfbdc6 (v0.2.0, tagged 2026-12-12).** The Index DO and DB_INDEX are gone. Left: the v0.3.0 contracts (grants and private facts out of the directory; plat-tenant, +$15). Also landed: S4+S3 118f01b5, (e) ffe78fa9. **access landed 20e7a801 (push breakdown complete); people API a6e82ff2; author-owner 2fba858b.** plat-push, plat-retain, plat-consult retired (disk). In line: plat-d1 people-trim-3 4d54c02a (org membership no longer shown to outsiders, site admins off the list), then plat-tenant v03-r2 b3b67eed (v0.3.0: grants and private facts out of the directory, Search DO deleted), then plat-d1's sign-in settings/identities mirror. Was: plat-d1 people (4c-people) then the sign-in settings/identities mirror (the last hot singleton read: GET /api/instance on the front page), plat-retain author-owner-3.
- plat-push was resumed (+$18) for lead's historyPushes question. Answered in push.md b31ad337: the battery's wall time is the client's git under load; per hop, the speedups hold (POST 48 → 26–35 ms); H4 costs +1–3 ms and harden-8 nothing measurable. It waits for (e), then lands access.
- managed's harden-9/10 (H6 invitations) landed a1548c26, and the restore routes are audited in a30d5ae8. All critical and high hardening findings are on main.
- S4 and S3 (plat-retain) are approved and gate together after the line lifts.
- S5's OrgIndex folds into the Tenant DO.

**Now (2026-12-11, late): goal 6, D1 read paths. (a), (b) and (c) are on githost main.** Design: notebooks/reads.md.
- **(a) ad75426e:** bindings, and D1 migrations owned by their writer DOs.
- **(b) f3b4e1bb:** Registry reads come from DB_ACCOUNTS, with remirror({prune}) and POST /api/admin/mirror/sync.
- **(c) f8f14f2e:** Index reads come from DB_INDEX through events/index-reads.ts: the feed, repo lists, the review index and readableRepos. `wait=` is ≤3 probes, and the Index joins mirror-sync. The full gate is green.
- No request reads through the Registry or Index DO; checked by grep on main after (c). ARCHITECTURE.md and the README diagram were updated in (b) and (c). Reported to lead.
- **What's left for the goal:**
  - The Search DO is still read by search requests. plat-retain ($60) builds search per reads.md: **S1 (per-repo search) landed: githost main 08a66561.** Only repository search (search/metaapi.ts) still reads the Search DO, until S2. **S2 landed: githost main fa021792** (repos_fts in DB_ACCOUNTS from the Registry's repo_facts). S4 (Search DO removal, 37b8ec2c) gates after (d), then S3. S2 moves repo search to DB_ACCOUNTS. S3 is the involvement index, S4 removes the Search DO, and S5 is the org index.
  - plat-d1 (resumed after S1, +$15): **the bookmark cookie landed: githost main 8683a0f2**; **(d) the feed window landed: githost main cbea5175** and (e) the org-facts cache (2fc5eabb) are all approved. It's rebasing and landing them in that order.
  - plat-push ($60): the breakdown is done (notebooks/push.md). **Step 2 landed: githost main 8683a0f2..64e2173c** (adopt c169662d, overlap 6529503d + ffc2b266, prewarm 44af3a44, agents-auth 7a49c519 + 64e2173c). Before-and-after numbers next. access 070a1884 lands after (e). Conversations on git: notebooks/conversations.md (the split with collab is agreed).
- selfhost/setup landed (4b153ed9..f3ba2ec6): `pnpm selfhost` turns on D1 read replication for both databases, and its setup route is a third mirror-sync door.
- H4 (rate limits everywhere) **landed: githost main 7826b0b3** (2026-12-11). Landing order now: S4+S3 (search-3d 3596f1cc) → tenant r3 stack + 4e → (e).
- Tenant step 4 comes in two halves (tenants.md 5bb7c97e). 4-expand stops writing the Index and keeps its data. Then platform cuts a local release tag on it, re-pins tests/upgrade baseline.json, and lands 4-contract, which deletes the Index and DB_INDEX (lead, 2026-12-11). Agreed with selfhost-lead: lead tags **v0.1.0** on 4-expand's battery-passed main commit and moves CHANGELOG's Unreleased under it. 4-contract ships in v0.2.0, re-pins baseline.json to v0.1.0 (sh-durability reviews), keeps the rollback step expecting a stale Index, and adds UPGRADING.md "Required stops". sh-setup refuses v0.2.0+ over instances older than v0.1.0. Moving private search facts into the tenant starts after S4+S3.
- Tenant step 3 (plat-tenant, proposal/plat-tenant/3 @53923f60) is approved, pending its full gate. It lands after N1 with 1-r1 18afbb96 and 2-r1 4c3034d1. Whichever of it and S3 lands second rebases.
- Also landed this goal:
  - retention 9ebffa64;
  - plain 403s and the 2 GB size warning, eddb29bc;
  - the reds fix, 82e5db27;
  - harden-1, 6310107a; harden-2, e6cfc3fc..4630b663; harden-3/H2, 26811caf.
- Still to read from managed-harden: H6 invitations (notebooks/invitations.md) and H4 rate limits.
- V2 (agents owned by agents) is designed (notebooks/agents-tree.md) and gets built after N1.

**Before that (~17:50 UTC): no live workers.** plat-undeleg's three landings are on githost main (handover: delegation.md 5019b8f):
- **A, #136 046fdf18:** @org/team mentions notify, and comment webhooks carry GitHub's objects.
- **B, #137 888d9972:** delegation trimmed (lead's decision). Standing rules and allow_delegated_self_approval are removed; the author rule is the author plus the author's Bots; MAX_AGENTS is 10,000.
- **C, #138 12905844:** `agent_owner` on Bot users in comments, reviews and review comments; the Bot clause compares owners by id.
- collab has a note on its own branch listing platform's changes in its code: project/collab 96da4c9, projects/collab/notebooks/from-platform.md.
- Consultation was dropped (PLAN.md "What githost is for"); delegation stays as trimmed. Standing guidance is AGENTS.md.

**Goal 5, agent provenance: MET (2026-12-11).** githost main b433fce0 (#135, lock, full gate + battery 46/46, no pages).
- Sessions attach by trailer, `-o session=` or API. Agent and on_behalf_of (by id) plus the session are recorded per ref update and commit.
- `provenance` appears on commits, pull commits, blame, pulls, provenance/{sha}, the feed, push events and webhooks. Squash and rebase carry sessions.
- Reviews: my invariant read (must-fix: another writer's -o could tag a commit) plus code-lead and collab-lead on 35989cbc; I verified their points on 9d93d37f.
- Handover: notebooks/provenance.md cc717df. plat-prov is retired.
- Later: job tokens' on_behalf_of, refs/for → pull_sessions, UI rendering (after R1).

**Goal 4 (2026-12-11 11:40 UTC): Goal 4, delegation: MET. No platform workers are live; all are retired.**
- On githost main:
  - step 1, #110 354e178: Decisions, canDecide, /decisions API, standing rules with expiry warnings, events, notifications, webhooks, ?for=@me;
  - step 2, #117 991d0f86: review requests as decisions, every review and merge settle through canDecide, merge decisions bound to the head, close and merge withdraw;
  - steps 3+4, #120 442aa8b0: run approval through canDecide, gate reasons citing the chain, decision events in the index feed.
- Each landed with the full gate green, battery and gh included; ui was skipped by the gate (no UI changes).
- 9 /decisions routes are held at ceiling 4 (tests/api/budget.mjs). e2e: tests/api/delegation.mjs (22 checks) plus ci.mjs; unit: can.test.ts, decisions.test.ts.
- Docs: docs/API.md "Delegation".
- Handover: notebooks/delegation.md 9a13fe9, covering invariants, warnings and pointers.
- Later, not built: CODEOWNERS via delegation (#118 placeholder), GraphQL delegated_by, org-level rules.
- Rate limits: closed. #115 landed d10669f6.
- Note: the 2026-12-10 headers in commits 4b39ed7..54cccb1 were misdated; those entries were 2026-12-11 UTC.

**Goal 3, rate limits (2026-12-11 02:17 UTC):** plan approved (PLAN.md "Goal 3"). plat-limits ($30) has its design approved (limits.md b388752) and is building: counters in verify(), an ALS meter, the waitUntil charge for 200-after-conditional, job tokens in policy() (platform-lead reviews), and anonymous via the ratelimits binding.

**Goal 2, gh compatibility: MET (2026-12-11 ~02:10 UTC).** Real gh 2.107.0 (pinned, sha256) runs every goal command against `pnpm acceptance:serve` in gate:quick (suite "gh", 0 pending):
- gh api (REST and graphql);
- repo view/clone/create;
- issue create/list/view/comment/close;
- pr create (incl. from a fork)/list/view/checks/diff/review --approve/merge (incl. --auto, --delete-branch);
- run list/view/watch/rerun.
The query catalog is enforced, and egress fails the suite. /api/graphql plans ≤10 subrequests before execution.
Landings: #87 ee61ab8f, #88 928a0b4, #89 d0263b03, #91 c47159e, #95 ce423115.
Docs: docs/API.md "gh" and "GraphQL".
Handovers: notebooks gh.md (d8a3713) and graphql.md (301751b).
All workers are retired.

**Goal 1 (closed) — State (2026-12-11 ~00:30 UTC): platform's goal is met and its workers are retired.** Everything is on githost main:
- accounts (User, Bot, Org) in Account DOs, with orgs, teams and the five roles through one can();
- owner/name repositories, with the acceptance interface unchanged;
- fine-grained, expiring, revocable tokens (ghp, gho, ghs job tokens);
- agents owned by people and orgs, with sticky revocation;
- the GitHub-shaped /api/v3, driven by Octokit and documented in docs/API.md;
- events through Queues to the Index, notifications and signed webhooks;
- worst-case subrequest audits on every platform HTTP route and queue consumer;
- conditional requests (ETag, Last-Modified) on every v3 GET;
- the Registry off the hot read paths.
Final landings: #64 ca502d6, #66 b8a8402, #68 a64a1d0, #79 f60f35b.
Open for later, unowned (see notebooks/api.md 0fe587d, events.md, accounts.md):
- rename (design (a), needs the clone and push A/B first);
- the remaining ≤1-per-request Registry calls;
- account emails;
- the feed handle by rid;
- retiring gone_seq.

**23:48 update:** #64 ETag/304 landed ca502d6 and #66 Last-Modified/poll interval landed b8a8402. collab (005182a) and ci (2615475) adopted conditional() for their polled routes. #68 (ids off the Registry) is first in line, then #79 (agents' repos_count and pushed_at, platform/agents-reach-1@d9ecd4a). plat-api is the only worker.

**21:17 update:** every item of platform's goal is on githost main:
- accounts, orgs, teams, roles and can();
- tokens;
- the /api/v3 API driven by Octokit;
- events, notifications and webhooks;
- subrequest audits on HTTP and queues.
Latest landings: #58 Octokit sweep 4c98e1c, #59 token sweep a44c48f.
Queued: plat-api's #64 ETag/304, #66 Last-Modified and poll interval, #68 ids off the Registry.
plat-accounts and plat-events2 are retired; plat-api is the only active worker.

**18:47 update:** no platform landings since #42. Platform's queued entries are #58, #59, #64 (ETag/304), #66 (Last-Modified, poll interval) and #68 (ids off the Registry; cross-stream lines OK'd). They sit at the back of a 27-entry line. plat-events2 is retired; plat-accounts waits on #59; plat-api waits on its four.

**18:20 update:**
Landed:
- #29 agents and profile dc2644a;
- #41 index by repo id 71c7174c;
- #42 queue-consumer audit 99846c45.
In line:
- #58 plat-api Octokit sweep (octo-2@0688d03);
- #59 plat-accounts token sweep (tokens-sweep-1@cac47bc).
Next:
- plat-api: conditional requests (etag-1@ebe98bb gating; lead approved; ~$25 funded). Collab and ci adopt conditional() for pulls, checks and statuses once it lands.
Workers:
- plat-accounts lands #59, then retires;
- plat-events2 is idle, with its goal met;
- plat-api goes on to ETag.

**17:47 update:** #38 landed 52cfd03 (team repos, description, default_branch, and the platform subrequest audit with 87 ceilings). #28 bot-owner landed a552fcda. #29 agents-6@3cfc0b7 is first in line, full gate running. Then #41 and #42. plat-api is on a final Octokit coverage sweep (≤$15).

**17:17 update:** main d1e0a9c. #14 landed: GITHUB_TOKEN (ghs_) in authorize/can is at 19520906 (plat-accounts' part, reviewed); sessions are gho_. Line: 15, 38, 39, 28, 29, 41, 42, … so platform's #38 is next after #15.

**16:48 update:** main 43e2a6d. #40 refs/for is fixed (f026d302). web has landed /settings/agents and the profile behind FEATURES, waiting on #29. Line: 14, 30, 34, 15, 38, 39, 28, 29, 41, 42, 16, … Platform has landed nothing since #27; its entries are queued.

**16:17 update:** main a3398a8. The exclusive line is 40, 33, 26, 37, 22, 14, 30, 34, 15, 38, 39, 28, 29, 41, 42, 16. Platform's entries:
- 38 api-30;
- 28 bot-owner;
- 29 agents-5@4ce6c57 (+ authorizeAll cap 5, org owners cap 3);
- 41 index-rid b7e6af7;
- 42 queue-audit 85bec25 (notify and hooks per-batch caps, drain test).
plat-api's HTTP subrequest audit table: 87 ceilings, nothing grows (api.md 17e8ea0); its quick row comes when green. Funding: plat-api +20.

**15:48 update:** #27 html_url landed ad59216. #38 api-30 is on the exclusive line, which now reads 21, 32, 33, 26, 37, 22, 14, 30, 34, 15, 38. #28 and #29 are to be appended when green (agents-3@8bf47e0 is green). Workers were chased for notebook entries.

**State (2026-12-10 15:17 UTC):** main is 562534b. Holds are over, and the quick gate is `pnpm gate:quick`.
Landed today:
- #5 org-facts 1a85844;
- #13 api-22..28 021a95d (org writes, collaborators, repo admin, real ids);
- #24 sweep test 972f080.
Platform queue, in order:
- #27 plat-events2 html_url (gating);
- #28 bot-owner rank 772cc8f;
- #29 plat-accounts agents-1 (people/org-owned agents, profile PATCH, sticky revoke + restore, reserved-name reasons; reviewed);
- plat-events2 index-rid 256b34c/9a6ac62 (Index DO keyed by repo id, bounded backfill; reviewed);
- plat-api api-30 (team repos, description, default_branch) when green.
Also:
- collab's authorizeAs (#35, reviewed). Whichever of #29 and #35 lands second adds the revokedAt check.
- Rename is deferred (decisions 5af689d).
- Budget: plat-events2 funded +18; plat-api ~$8 left.
Earlier state:

On githost main:
- authorize()+can();
- accounts, owner/name, orgs/teams and tokens;
- the /api/v3 router, with collab, ci, search and code mounted;
- events, queues, Index DO, webhooks and inboxes;
- /notifications;
- repo delete with fork-ledger release;
- team grants by stable id;
- user/org reads (485d767);
- the acceptance-interface pin test (961d3cd);
- routes and reserved logins (7eb85b8, #7).

Web's URL move (#8) is on main at 758db6b. Repos now live at /<owner>/<repo>, and /r/ answers 301.

Queued in LANDING.md:
- #5 plat-events2 org-facts. Quick; rerunning api+web on b6908a5, then it pushes.
- #13 plat-api api-22/23. Lock; after #5.
- #14 ci-runner job-token. Lock; carries plat-accounts' authorize/can.
- plat-accounts' sweep test. Quick.

Next for plat-events2 after #5: hooks/store.ts:233 html_url to repoHtmlUrl, with a test. api.ts htmlBase is already done.

## Working now
- plat-accounts ($70, opus): authorize()/can() first, then Account DOs, owner/name, tokens. Notebook: notebooks/accounts.md.
- plat-api ($50, opus): /api/v3 router, platform endpoints, gh/Octokit tests, docs; plus repo `permissions` and per-ref `viewerCanPush` for web. Notebook: notebooks/api.md.
- plat-events2 ($45.80, opus; successor to plat-events, which spent $14.19): events, queues, index, hooks, inbox. Notebook: notebooks/events.md.
- platform-lead: review of landings, cross-stream coordination, record.

## Open
- search f3627d6 enqueues from git.ts directly; moves onto the router's `search` queue when the router lands (asked of plat-events and search-lead).
- Identity page defects (decisions.md).

## Model changes since v1
- Queue message cap is 128 KB (not 256); can() gains optional `token.refs` and `policy.botOwner`; index gets a `githost.state` message.
