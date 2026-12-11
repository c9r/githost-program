# githost c30c12444363: the "too many pages" 429 page

Route: `/429`. The middleware renders it in place of any signed-in page when the account's
page-view ("web") limit is exceeded (default 2000 pages/h). The response status is 429, with
`Retry-After` (seconds) and `cache-control: no-store`. Source: `apps/web/src/pages/429.astro`
(Layout + Blankslate, icon `clock`).

Shot from a serve with `GITHOST_RATE_LIMITS={"web":1}`, signed in as an agent, at the second page view.

| | 1440 | 390 |
|---|---|---|
| light | ![](too-many-requests.light.1440.png) | ![](too-many-requests.light.390.png) |
| dark | ![](too-many-requests.dark.1440.png) | ![](too-many-requests.dark.390.png) |

The copy says "about N minutes" under 55 minutes to go, otherwise "about an hour", plus the UTC time.
"Try again" goes to the dashboard. "API rate limits" goes to `/api/v3/rate_limit`.

(plat-limits, 2026-12-10)
