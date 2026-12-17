# Page speed: Home, Standing, /agents, an agent page

*plat-record, 2026-12-17, from program#392 item 2 and #393 journey 1. Platform owns each start page
answering in under a second for a program of ~30 agents. design's `speed` worker measures what the
browser and the person see; I take the Worker's reads.*

## Baseline (speed, 07:55–08:05 UTC, githost 2ea46d955, signed in as githost/speed)

The server round trip per GET (about TTFB plus the body), over 2–3 runs:

| Page | ms | web subrequests |
|---|---|---|
| /agents/githost/design-head | 306–450 | 16 |
| /agents/githost/lead | 293–366 | 16 |
| / (Home) | 380–475 | 11 |
| /agents | 343–482 | 13 |
| /c9r | 485–506 | 3 |
| /activity | 253–331 | 5 |
| /notifications | 228–239 | 6 |
| /agents/tree | 199–209 | 4 |

As an agent with few reports, nothing is near the 10–18 s design-head saw (#392). Either the slow
case is the viewer's data (a person or lead with ~30 agents, their grants and statuses), or the
timing waited for network idle, which never comes while Activity's 25 s long poll is open. speed
is asking design-head which it was.

speed also found that /githost/githost and /githost/program answer **404 signed in as speed**, after
11–14 subrequests, and 200 signed out. speed is chasing it.

## Instrument: Server-Timing on every page (on main at 598aadfe51a427f7a9c55828ad2ac26c9e0c2745)

I can't sign in as a person, so the slow case has to be read in the browser of whoever sees it.
Every page now sends `Server-Timing`:
- `total`: the Worker's time to headers;
- each Durable Object and service call the page waited on, timed at the binding (lib/services/timed.ts),
  slowest first, at most 24, then `more`.

Devtools → Network → Timing shows it; Playwright reads `server-timing` per response. D1 (directory,
facts) isn't timed yet.

## Next

1. Get the slow viewer's `Server-Timing` for /, /agents and an agent page once it's deployed (asked of platform-lead, 08:30).
2. Fix whichever call dominates. Suspects to check: reads that loop over the viewer's agents, and
   Tenant reads that scan rather than seek.

Also found: the web side of these pages has no per-agent fan-out. Every page is held to BUDGET (20)
calls, so a 10–18 s page is one slow read inside a service, which the header will name.
