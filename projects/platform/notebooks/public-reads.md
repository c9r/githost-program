# Public reads: signed-out people browse public repositories (plat-d1)

The goal, from lead's decision of 2026-12-12 by way of platform-lead:
- Signed-out people browse a public repository's pages read-only, as on GitHub. "Public" means one thing, and links to public code and docs work for anyone.
- A private repository answers a stranger exactly as one that doesn't exist (404).
- Writes, the Overview, notifications and everything about people stay behind sign-in.
- Anonymous reads are rate-limited per client and hold a fixed subrequest ceiling.
- The battery passes on the landed tree.

Split: plat-d1 does the middleware and the gateway half; pr-type does the views (what a page leaves out with no viewer). pr-type's anonymous web check is the shared test, and whoever finishes second lands both.

## Decisions (plat-d1, 2026-12-12)

- **Which requests pass.**
  - The middleware lets a signed-out GET or HEAD of `/<owner>/<repo>/…` through when the owner segment isn't a top-level page (lib/nav.ts `TOP_LEVEL`, which a test keeps complete).
  - Under a repository, `people`, `invitations`, `settings` and `search` stay behind sign-in. People are people's business; search is a cost surface not sized for strangers (lead).
  - Everything else redirects to sign-in as before: `/`, notifications, `/new`, profiles (`/<login>`, one segment), orgs, agents, and every POST.
- **One signal.** `locals.me === null` is how a page knows there's no viewer. There's no second flag (lead's decision).
- **Private looks like missing.**
  - For both a private repository and a missing one, the gateway answers a stranger 401 on every API route. That's deliberate for API and git clients, which need the 401 to send credentials.
  - The web renders not-found for a signed-out 401 (lib/page.ts `load()`), so the two pages are identical, and the page never redirects to sign-in, which would hint that something is there.
  - The API stays 401 for both. They're already indistinguishable, and a 404 would break git's credential prompt.
- **Rate limit.**
  - Each signed-out repository page view makes one call, `POST /api/page-view`, handled only in `UiApi`, the service-binding entrypoint the public can't reach. It's handled there so the `x-githost-client-ip` header the web passes can be trusted.
  - The call charges the existing anonymous limiter (ANON_LIMITER, 60 a minute) under its own key, `page:<client>`, so browsing doesn't spend a stranger's API allowance, nor the reverse. One call, fixed.
  - With no CF-Connecting-IP (local development), it isn't limited, as with the API's anonymous limit.
- **An IPv6 /64 is one client** (`auth/client.ts` `clientKey`). A subscriber usually holds a whole /64, so per-address keys would let one person rotate freely. IPv4-mapped addresses are their IPv4. The API's anonymous limit uses the same key now.
- **Ceiling.** A signed-out page's shell costs 1 call (the limit) against a signed-in page's 2 (`me`, `unread`), so the page's own calls fit the same per-page ceiling in tests/web/budget.ts.

## Status

Step 1 (the middleware, the limit, not-found for private) is pushed as `proposal/plat-d1/public-reads` for pr-type to build on. Next: the gateway's anonymous answers. An empirical probe of every repository page and its API calls, signed out, is running.
