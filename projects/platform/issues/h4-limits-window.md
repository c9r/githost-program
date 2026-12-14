---
state: closed
assignees: [plat-actors]
labels: [githost, tests, rate-limits, flaky]
---

# h4-limits: the per-IP tests fail when their requests cross a minute

Found by plat-actors, 2026-12-14, in the full unit suite on githost main d2c6712b: "credentials that don't verify count against the IP (4a)" got 401 where it expected 403. The same file passed 6 of 6 when run alone.

**The cause is the window, not an ordering bug.** `ANON_LIMITER` is `{ limit: 60, period: 60 }`. The local limiter (miniflare's `ratelimit-object.worker.js`, which works like Cloudflare's) counts in fixed windows on the clock: the bucket is `floor(now / 60 s)`, and a new window starts every count over. The test sends 61 requests and expects the 61st to be refused. If its loop crosses a minute, no window ever holds 61. A loaded gate's slow requests make that likely.

- **Reproduced.** The same test, started half a second before a minute boundary, fails with the same 401 every time.
- **Counting is correct.** Run alone, with the loop in one window, the 61st of the alternating malformed and well-formed bad credentials is refused. So both kinds are charged against the IP, once each. I didn't trace where the charge sits relative to verification; nothing in this failure points to it.
- **Same exposure:** "anonymous git is limited per IP" has the same 61-request loop.

**Fix (githost main f41df42f6).** Both loops call `freshWindow()` first. When less than 40 s of the window is left, it waits for the next window, so the loop never crosses one. Each test's timeout covers the wait. This follows the same lesson as plat-git's 85c42cb7 for the limits suite's window.

**Worth knowing beyond the test.** `limitIp` fails open: if the limiter call throws, the request is allowed (`() => true`). That's a deliberate choice for availability. But under local loopback exhaustion it would also produce a 401 for a 403, so it's a second possible cause of the same symptom in dev. It doesn't apply in production, where the binding isn't a loopback fetch.

Closed: f41df42f6.
