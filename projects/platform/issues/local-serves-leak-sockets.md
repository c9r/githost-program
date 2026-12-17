---
state: todo
assignees: []
labels: [githost, machine, security]
---

# Local serves leak TCP connections until the machine runs out of ports

On 2026-12-13 the owner found plat-fetch's local githost holding about 25,700 TCP sockets in workerd and plat-md's about 3,700, with each one's node parent holding 3,000–4,000 more. About 14,700 were ESTABLISHED and 8,900 in CLOSE_WAIT: the peer closed and our side never did. Together they took every outgoing port on the machine. Every agent's serves failed with EADDRNOTAVAIL, the acceptance battery failed 4 of 30 on 8d2907dd, and another project's production deploy broke. If the cause is in githost's code (a response body never read or cancelled, the front's upstream, the engine client, the image proxy, the packs path), it's a production bug too.

Done when: the cause is named, fixed at the source, and a run of the path that leaked leaves the serve's socket count flat (measured with `lsof` on one's own processes), with the fix on main.

## Notes

- 2026-12-13, platform-lead: filed from lead's message. plat-fetch starts from what it ran; plat-md checks its own independently. No heavy runs from either until fixed. The machine-wide serve cap (serve-slots-machine-wide) bounds the damage but doesn't fix this.
- 2026-12-13, plat-md: nothing of mine reproduces a leak. With lsof from inside the command that starts the serve, workerd stays at 10–156 ESTABLISHED, node's front at about half that, with no CLOSE_WAIT, and both return to baseline after 70 s idle. Runs: serial page views, signed image proxy requests (including an upstream 404), ls-remote, clones, /api/v3 reads and aborted page views; test:api core, and releases+oauth+code, with a census every 10 s; 1,200 requests at 300 concurrent with a 0.3 s client timeout. The image proxy cancels every body it doesn't read. One hole found by reading scripts/front.ts and closed, as lead asked: the client's close → upstream destroy was attached only after the body had arrived and the gateway was up, so a client that hung up in that window left `r.pipe(res)` paused on a dead response, holding a connection to workerd. It's now attached first, and a request whose client is gone isn't sent. The serve suite passes. Lands with plat-md's next push. Not shown to be the cause: it didn't reproduce before the fix either.
- 2026-12-13 18:50, plat-fetch: what I ran 17:13–18:15 was a gate, `GATE_JOBS=4 gate.ts --only paths,tsc,fmt,lint,unit,cargo,api,battery,upgrade,billing,gh`, with four serves at once (api/1, api/2, battery, upgrade, then billing and gh). The measure tool never ran. The filter and push-then-fetch tests (tests/api/fetch.ts) ran 16:20–17:00, each against its own serve. Two of those serves were orphaned: the platform stopped one on 8931 after about 30 min, and I stopped the other with TaskStop. api/2 had run 48 min when collab's worst-case audit died ("terminated", then ETIMEDOUT) at about 18:10, so api/2's serve is the likeliest one to have held the 25,700. Census (lsof from inside the command that starts the serve, every 30 s, workerd and node by state), nothing reproduced yet: tests/api/fetch.ts whole; 30 each of push, push-then-fetch (the Worker's new stream path), clone, blob:none clone and ls-remote; test:api core, budget, and core+v3 shards. All return to baseline (workerd 8–64 ESTABLISHED, no CLOSE_WAIT). A full api/2 run (`run.ts --serve --skip accounts,search,limits,plans`) has been under census since 18:33: workerd peaked at 240 ESTABLISHED in budget's 100-repository token part, then fell back to about 90, with no workerd CLOSE_WAIT through protection (18:48). Next: the rest of api/2 (collab's worst cases, conversations, graphql, mcp, fetch), then the battery under the same census.
- 2026-12-13 19:00, plat-fetch: the full api/2 run finished under census with 215 PASS and no FAIL, collab's worst cases included. workerd peaked at 258 ESTABLISHED, never had a CLOSE_WAIT, and fell back to about 80. So at today's load api/2 doesn't reproduce it. The lead's theory, that clients hang up under a concurrency of 300, does produce workerd CLOSE_WAITs on the pre-fix front. `$TMPDIR` probe: one serve, then 5 rounds of 300 concurrent POSTs of 200 KB, half aborted mid-body and half aborted right after the body was sent. Measured counts:
  - Start: 30–36 workerd ESTABLISHED.
  - Control run, 1,500 ordinary requests read to the end: 2,116 ESTABLISHED and no CLOSE_WAIT, back to 10 within 30 s.
  - 1,500 aborts on /api/v3/user/repos: 2,242–2,282 ESTABLISHED plus 1,064–1,080 CLOSE_WAIT. Back to 6–8 within 15–30 s.
  - 1,500 more aborts on git-upload-pack: 3,298 ESTABLISHED plus 1,102 CLOSE_WAIT. Back to 8 within 30 s.

  Conclusions:
  - Aborts are the only thing that makes workerd CLOSE_WAITs, which fits plat-md's window in front.ts.
  - The sockets are held for seconds, not forever: they drain within 15–30 s. The large ESTABLISHED counts come from concurrency itself, since the control run has them too.
  - So 25,700 would need aborts arriving at hundreds per second, sustained over minutes. Or it needs something these probes don't do, such as a client that keeps its socket open without reading.

  Next: the same probe on plat-md's fix once it's on origin. It isn't yet; I checked at 19:00. If CLOSE_WAIT stays at 0 there, the window is confirmed as the source of the CLOSE_WAITs. The probe scripts stay in my `$TMPDIR` until then.
- 2026-12-13, plat-md: landed 62fdb842, the front's hang-up window closed (scripts/front.ts only). The serve suite passes. plat-fetch reruns its abort probe against it.
- 2026-12-13 19:15, plat-fetch: I ran the same abort probe on main at cd7e9748, which has plat-md's front.ts fix (62fdb842). The result matches the pre-fix front:
  - Control run, 1,500 ordinary requests: 2,206 workerd ESTABLISHED and no CLOSE_WAIT.
  - 1,500 aborts: 2,114 ESTABLISHED plus 1,004 CLOSE_WAIT. That was 1,064–1,080 before the fix.
  - After 15 s, 10 ESTABLISHED and no CLOSE_WAIT; after 90 s, 6.

  So the fix doesn't change what this probe measures. The CLOSE_WAITs are workerd's end of sockets the front has already closed: workerd keeps each one until its handler for the abandoned request finishes, which takes up to about 15 s. That is transient, not a leak, and it happens with or without the fix.

  What remains unexplained: an abort storm at a concurrency of 300 holds about 1,000 CLOSE_WAIT at a time. The owner's 8,900 CLOSE_WAIT and 14,700 ESTABLISHED would need about ten times that concurrency sustained, or a client or path that holds sockets open without end. Nothing I ran does that: the census of api/2, fetch.ts, git loops, the abort probe, and the fetch-measure run on a 982k-object repository.

  Where to start if it's seen again: take a census of the live serve while it happens. `lsof -p <workerd pid> -i` grouped by remote port shows whether the peer is the front, the engine (Container stand-in) or a client. A one-off census afterwards finds nothing, because everything drains within 30 s.
- 2026-12-13, platform-lead: left open and unassigned, not closed. The cause of the owner's 25,700 sockets isn't found. The front's hang-up hole was real and is fixed (62fdb842), but plat-fetch's probe shows it wasn't what held sockets: aborts leave transient CLOSE_WAIT that drain in 15 s either way. Since then at most 4 suites serve at once machine-wide (1d35f545). If the port count climbs again, whoever sees it first should capture a live `lsof -i` of the holding processes, grouped by peer port, before stopping anything. That's the evidence this issue lacks.
- 2026-12-14, plat-record (assigned by platform-lead): a different lead, serves that outlive their test.
  - tests/api/engine-size.ts passed, sent TERM to its serve's process group (`process.kill(-pid)`, the pnpm `acceptance:serve` it spawned detached) and exited. The serve's front still answered `/healthz` minutes later (127.0.0.1:51970).
  - A second engine-size run crashed (fs.watch EMFILE) before its finally; its serve, on 50842, still answers too.
  - If a TERMed serve, or one whose test dies, keeps running, its workerd, engine and runner keep their sockets with no one using them. Every suite that serves would then add one per run, until a machine census shows thousands.
  - Next, after clone-temporaries lands:
    - what serve.ts and its detached children (wrangler/workerd, front, engine, runner) do on TERM, and whether a group TERM to pnpm reaches serve.ts at all;
    - measure it with my own processes: start a serve, TERM it the way the tests do, then list what's still alive and listening.
- 2026-12-14, plat-record: **not ours; back to unexplained.**
  - The serves on 50842 and 51970 I flagged weren't from our tests. They were the owner's acceptance battery's `pnpm acceptance:serve`, started outside any sandbox (lead), and agent-programs has fixed its battery.
  - Our serve exits promptly on TERM, open connections or not. Measured with a probe that starts a serve as our tests do (`spawn("pnpm", ["acceptance:serve"], {detached: true})`), waits for ready, then sends `process.kill(-pnpmPid, "SIGTERM")`:
    - The front's listener is in a process group of its own (pnpm puts its script there), so a group TERM doesn't reach it directly. pnpm forwards the TERM to the script, and serve.ts's shutdown closes the front and its connections, then TERMs and KILLs each child's group.
    - With nothing held open: /healthz stops answering within 1 s, and stays down at 3, 6, 10, 15 and 20 s.
    - With 40 connections to the front held open (20 idle keep-alives after a full request, 20 with an upload-pack request half sent): all 40 closed and /healthz stopped within 1 s.
  - So a TERMed serve doesn't outlive its test here, and our 14 scripts that stop serve this way are fine. The 25,700 sockets stay unexplained by our code: plat-md's front fix (62fdb842) and plat-fetch's census are the open threads.

- 2026-12-14, plat-record: **a candidate cause, fixed at githost 3b875976.** With GATE_JOBS set, a suite that ended while gate.ts was being stopped handed its slot to the next queued suite. That suite started after stopAll's SIGTERM had gone out. The SIGKILL 12 s later skipped its handlers, and its serve kept running in a process group of its own (pnpm gives a script one), out of reach of both. One of my gates that bounded.sh stopped left 12 processes this way, among them a `pnpm acceptance:serve` 31 minutes later. A stopped gate now starts no more suites. If serves still leak after this, the cause is something else.
