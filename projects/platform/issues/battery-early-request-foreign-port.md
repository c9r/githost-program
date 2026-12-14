---
state: done
assignees: [plat-git]
labels: [tests, battery, serve]
---

# The battery's early request can reach a process that isn't the host

On plat-d1's gate (2026-12-14, 12 serve slots, machine loaded), the battery check "serve: a request sent as soon as the port opens, before ready, succeeds" failed: "POST /acceptance/agents sent before ready: 200 {}". The serve log went with the battery's temp dir, so nothing shows what answered.

What it can't be: the host. The gateway's `POST /acceptance/agents` (apps/gateway/src/index.ts, `acceptance`) answers only 201, 400, 401, 404 or 409, never 200. The front (scripts/front.ts) holds a request until serve calls `gatewayUp()`, after the gateway's healthz, signin and mirror sync. It answers on its own only with plain-text 403, 413, 502 and 503, never `{}`.

What it was: a port the battery had let go. With `--serve`, tests/port.ts `servePort()` found a free port by listening on 0, then closed it at once. The battery then waited for a machine-wide serve slot, minutes under load, while `earlyRequest` polled that port from the start. Any process's `listen(0)` in that time could get the port: a test stub, a wrangler or workerd socket, another serve's parts. The early request then went to whatever had it, and serve itself got the port only after that process let it go. The outside battery, given a fixed PORT, isn't exposed this way. The check is ours, and so is its flake.

Done when: the battery's early request can reach only the host it started, and a failing battery keeps the serve log.

## Notes

- 2026-12-14, platform-lead: asked for this after plat-d1's gate. plat-d1 gave the battery log; the serve log was gone.
- 2026-12-14, plat-git: landed at f9bfc562.
  - tests/port.ts `holdPort()` keeps the port listening, closing each connection, until `release()`. `servePort()` is hold-then-release, as before, for its other user (scripts/stripe-check.ts).
  - The battery holds its port through the slot wait and lets it go just before spawning serve. `earlyRequest` starts polling only then.
  - What's left open: the second between the release and serve binding the port. A process that takes the port in that second makes serve fail to bind, so the run stops loudly and the check doesn't run. Only one that takes the port and lets it go again within that second could still answer, which is far less likely than the minutes-long window was.
  - A failing battery now copies serve.log to `$TMPDIR/battery-serve-<pid>.log` and prints the path, as plat-d1 suggested.
  - Checked: a `--serve` battery run, large phase skipped, passed the early check. It failed the two concurrency checks on the push ENOENT ("remote unpack failed … os error 2") that plat-pack holds. That failure showed the serve log kept and its path printed.
- 2026-12-14, platform-lead: closed at f9bfc562. The cause was our battery runner releasing its port during the slot wait, not the host. The outside battery doesn't take slots, so it was never affected.
