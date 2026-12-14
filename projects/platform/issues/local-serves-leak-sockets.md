---
state: doing
assignees: [plat-fetch, plat-md]
labels: [githost, machine, security]
---

# Local serves leak TCP connections until the machine runs out of ports

On 2026-12-13 the owner found plat-fetch's local githost holding about 25,700 TCP sockets in workerd and plat-md's about 3,700, with each one's node parent holding 3,000–4,000 more. About 14,700 were ESTABLISHED and 8,900 in CLOSE_WAIT: the peer closed and our side never did. Together they took every outgoing port on the machine. Every agent's serves failed with EADDRNOTAVAIL, the outside battery failed 4 of 30 on 8d2907dd, and another project's production deploy broke. If the cause is in githost's code (a response body never read or cancelled, the front's upstream, the engine client, the image proxy, the packs path), it's a production bug too.

Done when: the cause is named, fixed at the source, and a run of the path that leaked leaves the serve's socket count flat (measured with `lsof` on one's own processes), with the fix on main.

## Notes

- 2026-12-13, platform-lead: filed from lead's message. plat-fetch starts from what it ran; plat-md checks its own independently. No heavy runs from either until fixed. The machine-wide serve cap (serve-slots-machine-wide) bounds the damage but doesn't fix this.
- 2026-12-13, plat-md: nothing of mine reproduces a leak. With lsof from inside the command that starts the serve, workerd stays at 10–156 ESTABLISHED, node's front at about half that, with no CLOSE_WAIT, and both return to baseline after 70 s idle. Runs: serial page views, signed image proxy requests (including an upstream 404), ls-remote, clones, /api/v3 reads and aborted page views; test:api core, and releases+oauth+code, with a census every 10 s; 1,200 requests at 300 concurrent with a 0.3 s client timeout. The image proxy cancels every body it doesn't read. One hole found by reading scripts/front.ts and closed, as lead asked: the client's close → upstream destroy was attached only after the body had arrived and the gateway was up, so a client that hung up in that window left `r.pipe(res)` paused on a dead response, holding a connection to workerd. It's now attached first, and a request whose client is gone isn't sent. The serve suite passes. Lands with plat-md's next push. Not shown to be the cause: it didn't reproduce before the fix either.
