# web's port to the target system

plat-web, from 2026-12-14. The target is system-design.md (it wins). Goal: apps/web reads and writes
only through repo's and auth's typed HTTP clients carrying the caller's seal; sign-in and OAuth URLs
forwarded to auth through a checked route table; the session cookie opaque to web; the image proxy and
KV assets in web; no page looks or behaves differently (design-head reviews, both engines).

## Where web stands today (inventory, 2026-12-14)

- **Transport:** every server-side read and write goes through `src/lib/api.ts` (`call`/`send`/`list`/
  `text`/`raw`) to the gateway's `UiApi` entrypoint as `http://gateway/api<path>`, with the raw session
  as a bearer. About 200 endpoints: legacy `/api/repos/:repo/...`, GitHub-shaped `/api/v3/...`, and
  `/api/*` (me, session, signin, oauth, billing, events, pulls, agents). Nothing in web bypasses api.ts.
  Most of web's lib types are GitHub v3 shapes the gateway's route handlers produce.
- **Browser calls, same origin, through the gateway's public route with the cookie:** ActivityFeed
  (`/api/events`, `/api/agents/:n/activity`), JobLog (`…/actions/jobs/:id`, `…/logs/live`), Transcript
  (sessions poll, transcript), SimilarIssues (`…/conversations?similar=`). Links: raw files, archives,
  tree JSON, job logs, run log zips, all under `/api/...`.
- **Identity:** the middleware reads `__Host-githost_session` / `githost_session`, then `GET /api/me`
  (charged as the page view) and the unread count in parallel. Sign-in by token sets the cookie in
  `pages/signin.astro`; provider sign-in and OAuth are the gateway's (`/signin/:p[/callback]`,
  `/signin/join`, `/signin/claim`, `/oauth/*`, `/.well-known/oauth-*`), which redirect back to web pages.
- **Not web's yet:** `/-/img/` (gateway imageproxy.ts, MAC'd by the engine renderer under
  INTERNAL_SECRET). No KV binding anywhere. `/avatars/<login>` is named in JSON but served by nobody.
- **Reaches into the gateway:** middleware imports `BUDGET`/`Budget` (budget-count), signin.ts re-exports
  `safeNext` (signin/next), two pages import `repo/front-matter` and `repo/decision-text`, api.ts imports
  types from budget-count and conversations/model, test/routes.test.ts reads accounts/names.ts.
- **Middleware:** a per-request subrequest Budget of 16; bookmarks (`githost_bookmark` ↔
  `x-githost-bookmark`); the strangers' page cache (Cache API, `s-maxage=5`); anonymous page-view
  charge by `POST /api/page-view`.

## The plan

Pages and components don't change: `lib/api.ts` keeps its function names and return types, and only
its implementation moves from the gateway's paths to repo's and auth's clients. That keeps the diff out
of what design-head reviews, except where a URL a browser follows has to move (below).

1. **Off the gateway's source.** Copy what web imports from apps/gateway/src into web (or take it from
   `@githost/lib` where plat-record puts it). Independent of every contract.
2. **Image proxy and KV assets.** Port imageproxy.ts into web's `/-/img/`, under web's own
   `IMAGE_PROXY_KEYS` ring, with a 7-day expiry inside the MAC (secrets.md). The engine renderer emits
   upstream URLs; web rewrites rendered HTML's image URLs to MAC'd proxy URLs as it serves. KV `assets`
   for the proxy's cache and avatars. Marker format to agree with plat-pack.
3. **Identity through auth.** The middleware sends the cookie's value to auth's session exchange, which
   answers a seal (and the viewer); web forwards the seal on every repo call and never reads it.
   Sign-in and OAuth URLs forwarded to auth through one route table, with a test that checks every
   entry against auth's published routes.
4. **The clients.** api.ts's functions reimplemented over repo's and auth's clients, area by area
   (repo reads, collab, record, CI, accounts, notifications, billing, search), each with its contract
   fixtures. Page reads (Overview, code home) as one typed repo read each (plat-record's shape).
5. **Browser endpoints.** The router binds only web and git, so `/api/*` on the page host no longer
   reaches the API. Islands and download links move to web's own routes, served through the clients.
6. **Edge cache.** The strangers' cache stays in web, tagged per repository, with web's purge route
   (plat-git's edge-cache plan).
7. **Assembly** on the one-Miniflare serve with repo and auth, then design-head's review page by page.

## Open questions (sent 2026-12-14)

- **Shapes** (platform-lead, plat-fetch, plat-git, plat-actors): repo answers its Domains' own shapes;
  GitHub's belong to api. Web renders GitHub-shaped values today. Recommendation: the pure shaping
  (Domain value → GitHub JSON) lives in one shared package that api and web both import, so there's one
  copy, and web keeps its types.
- **Browser endpoints** (platform-lead, plat-md, design-head): web serves island reads and download
  links under its own paths, which changes some hrefs (nothing rendered).
- **Page reads** (plat-git, plat-record): repo's service scope hosts `GET /ui/v1/overview/...` and
  code home, composing Repo and engine reads in one request.
- **auth's session exchange and sign-in routes** (plat-retire, plat-record): what web calls with the
  cookie, and the list of public sign-in and OAuth URLs web forwards.

## Log

- 2026-12-14: inventory done; plan above. Starting piece 1 and 2, which need no contract.
