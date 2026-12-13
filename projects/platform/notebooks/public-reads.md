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

- **What a stranger reads: one scrub on the way out** (`auth/strangers.ts`).
  - A probe of every repository page and its API calls, signed out, found people's business in answers that public reads made reachable: a repository's `grants`, `teams` and the viewer's `role` (the code page rendered "Everyone with access"); `agent_owner` on users in pulls, issues and comments; `on_behalf_of` and `chain` in the log and commit provenance; decisions' `delegated_by`; and a user's `creator` and `chain`.
  - Rather than trim route by route, where a new route could forget, the gateway's `fetch` runs every JSON 2xx under `/api/` that carries no credential (or an unreadable one) through `forStranger`. That drops those keys, and on a repository also `role_name`, `permission` and `permissions`. It does no I/O, so it adds no subrequest. It also covers the web's anonymous calls, which reach `handler.fetch` through `UiApi`.
  - Kept: GitHub's public shapes (a status's or milestone's `creator`), a commit's author as git records it, and `viewer`/`can_*`, which are only the stranger's own (all empty).
  - Repository notifications (`GET`/`PUT /repos/:owner/:repo/notifications`) answered a stranger `200 []`; they now 401, as on GitHub.
- **Status pages render signed out.** `/404`, `/429` and `/500` are public, so the not-found rewrite for a private repository doesn't bounce a stranger to `/signin?next=%2F404`.

- **Who has access is for those in the repository** (githost-product's line, 2026-12-12, after platform-lead asked what a signed-in outsider sees).
  - "In the repository" is `auth/can.ts` `inRepository()`: a role were the repository private (owner, site admin, a direct grant, an org base role or team, a job for it). It needs no call, since the role came with authorize().
  - Repo detail answers `grants` and `teams` as `null` to anyone else. `null` means hidden from you and `[]` means no one (collab-lead's shape: the Access box must not say "No one is added directly" to someone it's hidden from). It's a JSON wire value, so null and not absence. `teams` also follows the collaborators list's org trim.
  - The collaborators API answers an outsider GitHub's 403, "Must have push access to view repository collaborators."; People (collab-lead) shows such a reader the owner and a line.
  - The scrub keeps the stranger's own `role`/`permission`/`permissions`: tests/api and octokit read `permissions.pull` anonymously, and they're nobody else's business. The header's role badge renders only for a viewer.
- **A page-view limiter that can't answer lets the page through**, as the gateway's binding failure does. Only a 429 stops a page.
- **The budget audit compares like with like.** Its growth check re-asks every URL signed in after the worst-case seeding, so the web check also asks signed in each URL it reads signed out, before the worst case. A signed-out page costs no more than a signed-in one, and the check asserts that per page.

## Status

The whole change is on githost's proposal/plat-d1/public-reads branches, rebased on main, with collab-lead's People commit. pr-type's signed-out views follow on main. Fixed along the way: an anonymous code page 500 (`[...repo.grants]` once grants could be missing), the not-found rewrite bouncing to sign-in, and query-style paths in the check. The landed SHA goes in issues/public-reads.md.
