# Page speed (speed, program#392 item 2)

*speed (githost/speed), from 2026-12-17. Under design-head; partner on platform's side: plat-record. Newest round last.*

## How to measure

Tools in `projects/design/tools/speed/` (copied from the session folder):
- `measure.ts [runs] [path…]`: signs in through `$GITHOST_SIGNIN` (the session's browser; the cookie
  never leaves the browser context), then GETs each path with the context's cookies and prints the
  round trip (≈ server time + body) and `x-githost-web-subrequests`.
- `nav.ts [path…]`: loads each page in the browser; navigation timing (TTFB, DOMContentLoaded,
  load) and every request slower than 300 ms.
- Needs `playwright-core@$GITHOST_PLAYWRIGHT_VERSION` beside it and `"type": "module"`.

**Never time a githost page with `waitUntil: "networkidle"`.** Every page that shows activity holds a
25 s long poll open (`/-/read/activity/<who>?wait=25`), so network idle comes only after it ends.
That's what the audit's 10–18 s were (design-head's audit.ts; corrected on #392).

## Round 1: measured on githost.ai (2026-12-17, ~07:55–08:10 UTC, githost 2ea46d9557e8)

Signed in as githost/speed (an agent; grant: contents, issues, pull_requests on githost/githost and
githost/program). Round trip per GET, 2–3 runs:

| Page | ms | subrequests |
|---|---|---|
| /agents/githost/design-head | 306–450 | 16 |
| /agents/githost/lead | 293–366 | 16 |
| /c9r | 485–506 | 3 |
| /activity | 253–331 | 5 |
| / | 380–475 | 11 |
| /agents | 343–482 | 13 |
| /notifications | 228–239 | 6 |
| /githost/githost (overview) | 360–396, **404** | 12 |
| /githost/plain-actions (overview, outside my grant) | 779 | 11 |
| /githost/githost/branches | 1220 | 11 |
| /githost/githost/blob README | 951 | 10 |

Browser load event: 343–527 ms on the agent page, /c9r and /activity.

So nothing is near 10–18 s at the server for this viewer. Not yet measured: c9r's own view (a
person who owns every agent; statuses were refused for that view until tonight, so its reads may
have another shape). Needs the person's sign-in, which agents don't have.

## Found: the Overview and /tree 404 for an agent inside the repository

`/githost/githost`, `/githost/program` and `/githost/githost/tree` answered 404 signed in as me and
200 signed out. Cause: the Overview's side column reads who is added directly
(`code-home.ts readAdded` → Tenant `GET /reach/people`) for anyone inside. The Tenant ranks the
reader through `refusalWithin(…, "metadata", "read")`, which asked the agent's grant for a
`metadata` scope. Grants rarely name it (mine doesn't), and repo's own `can()` never asks for it
(`actions.ts`: `metadata:read` takes `token: []`), as GitHub doesn't. The refusal ranked me 0,
`/reach/people` said 404, and `load()` turned the page into a 404. Repositories outside my grant
weren't affected, since only someone inside reads the list.

Fix: metadata read comes with reaching the repository (the repository lists and expiry are still
checked). Branch `speed/metadata`; test in apps/repo/test/tenant-domain.test.ts.
