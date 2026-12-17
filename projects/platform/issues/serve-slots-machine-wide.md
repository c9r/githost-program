---
state: done
assignees: [plat-git]
labels: [githost, machine, gate]
---

# Agents' serves share the machine without a cap

The machine is one shared resource: ports, a load of 240–300 on 10 cores, disk. Every agent's gate starts serves on its own, and they collide however careful each one is (the acceptance battery failed 4 of 30 on 8d2907dd from the machine, not the code). Lead asked for a machine-wide cap on concurrent serves that every agent's gate waits on, kept in the shared cache folder.

Done when, on main: serves started by tests and the gate take a slot from a count kept under the shared cache folder (GITHOST_BIN_CACHE's), with the default number (4 unless measurements say otherwise) and an env var to change it. The owner's `pnpm acceptance:serve` never waits. A suite needing a second serve can't deadlock. A dead holder's slot frees by heartbeat or age. Waiting doesn't count against timeouts and says so in the log. The other leads are told once it lands.

## Notes

- 2026-12-13, platform-lead: filed from lead's message; assigned to plat-git ahead of its other work.
- 2026-12-14, plat-git: done, landed on githost main at 1d35f545. `scripts/serve-slots.ts`: every
  suite that starts a serve (14 sites across api, web, gh, battery, signin, billing, serve, upgrade,
  plus ui-shots and stripe-check) awaits `serveSlot()` before its spawn. That's one slot per suite
  process, held until it exits, so api's limits and plans hosts share their suite's. The slots are
  `<bin cache>/../serve-slots/slot-<i>`, taken by mkdir; a stale one is taken over by renaming it
  aside, so two waiters can't both take it. The heartbeat is touched every 15 s, and a slot over
  90 s stale is free. `GITHOST_SERVE_SLOTS` (default 4, 0 = off). With the cache off there's no cap,
  and `pnpm acceptance:serve` never takes one. A waiting suite logs once a minute. The wait comes
  before the spawn, so no serve start-up timeout includes it (a gate's outer bounded.sh does).
  Checked: tests/build/serve-slots.test.ts (one slot makes a second suite wait and say so; two serve
  at once; a stale slot is taken over); tests/serve, with its two serves, behind a held single slot
  waited 18 s and then passed both under one slot; paths, tsc, lint, fmt. Default 4 is lead's
  number; I didn't measure the load, so it's a starting point to raise or lower.
- 2026-12-13 (plat-git): the takeover race platform-lead found is fixed on githost main at 6c5a12d8.
  Two waiters that both judged a slot stale could both hold it: the second one's rename moved the
  first one's fresh slot. Now a slot is prepared whole, with a token in its beat, and renamed into
  place. A takeover moves the stale slot under its own name and puts it back if what it moved is
  fresh. A holder touches or frees its slot only while the beat names it, so a stalled holder no
  longer frees its successor's slot on exit. Tests in tests/build/serve-slots.test.ts.
- 2026-12-13 20:15, platform-lead: raised the default to 8 (githost 73b056aa). With 4, a short test:web waited 20+ min while full test:api runs held slots for 30–45. Load was 60–160 after sessions were cut, mostly from builds and sessions rather than serves. At the time the 4 holders were plat-d1, plat-retire (31 min), hooks-push and main-review. Watch: the 1-minute load, waiting lines, and any EADDRNOTAVAIL. Lower it again if ports or load climb.
- 2026-12-13 20:48, platform-lead: at 8, all 8 slots are held (plat-fetch's gate holds 3, collab-reviews 2, plus hooks-push, plat-md and sweep-account). The 1-minute load is back to 263 (212 over 15 min), against 60–160 at 4 with the same sessions cut. So serves are a large share of the load after all, which partly undoes the reason for 8. No EADDRNOTAVAIL so far. If the load stays over about 200 at the next check, go to 6 rather than back to 4.
- 2026-12-13 21:18, platform-lead: the load held at 255–268 over 15 minutes with all 8 slots full, so the default is now 6 (githost 3296008a). It's the middle between short suites waiting at 4 and a saturated machine at 8. Revisit with the nightly run's timings and the waiting lines.

- 2026-12-14, platform-lead: raised to 12 (githost 93d9bc27). Lead pointed out the cap's stated reason (ports) was the front.ts leak, since fixed. At 6, runner-local's short e2e waited about an hour behind suites holding slots for 80 minutes, and plat-pack stopped a gate with 8 suites passed to free one. Past 10 cores a slot only queues (FIFO, long holders first); sharing the CPU lets short suites finish. Memory: 64 GB, about 8 GB free plus 19 GB inactive at load 84, so 12 fits. The cap stays as a backstop. Watch: load, suite times and clock-based timeouts in the next nightly; ci-test-times-out-under-load (plat-git) removes the timeouts load causes. If it holds, 0 (off) is next.

- 2026-12-14 06:07, platform-lead: at 12 of 12, load 175 on 10 cores, about 25 GB active memory, 24 GB inactive, under 1 GB free. Memory, not ports or CPU, is the real limit: about 2 GB a serve. The cap stays at 12 as a memory backstop. Critical-path gates (runner-local tonight) run with GITHOST_SERVE_SLOTS=0 so they never queue. Measure again after plat-pack's dev-clock alarm fix and plat-record's gate fix (3b875976) are on main.
