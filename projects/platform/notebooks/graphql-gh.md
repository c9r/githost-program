# graphql-gh: gh's commands against githost

Goal: `gh repo list`, `gh release list/view`, `gh label list`, `gh pr view`, `gh pr status`, `gh search --owner`
and `gh repo create/edit` for an org or an agent's owner succeed against a running githost, walked with real gh,
within MECHANISMS.md's budgets, and parity-audit's rows say so.

## Order (2026-12-18)

parity.md's owner table: of these, only search's `user:`/`org:` (gh `--owner`) is **lost** (the old search parsed
them). Everything else is **new**: neither path ever had it (repo list, release list, label list, pr view, pr status,
GraphQL `search`, create/edit for an org or agent's owner). Lost first.

## Search `user:`/`org:` (branch platform/graphql-gh-1, githost)

`gh search issues X --owner geo` sends REST `/search/issues?q=X user:geo`, refused with "can't apply user:geo".
Repository search already narrowed by owner (the directory's search). Issue search reads each Tenant's reviews,
so the narrowing goes there:

- `Reviews.Narrow.ownerId`, carried on every hop as the `ownerId` query parameter (reviews-narrow.ts), applied in
  the Tenant as `EXISTS (SELECT 1 FROM repos o WHERE o.repo_id = v.repo_id AND o.owner_id = ?)`: the Tenant's
  `repos` table already has `owner_id` (indexed, `repos_owner`), and reviews already join it for visibility.
  One more predicate on a read that was already one call a source; no subrequest added.
- search-query.ts reads `user:` and `org:` into `owner` (one key: a second, different owner is ignored and said so).
  REST and web both resolve it with the logins they already batch (`@me` is the caller), so no extra call either.
  A login nobody has matches nothing, as author: does.
- Web's search parses the same syntax, so it gets the narrowing too (before, it refused user: as unapplied).

Tests written (tenant-domain, rest search, web issue-query); not yet run: the install was queued behind the
machine's turns. Next: run them, walk `gh search issues --owner` on a seeded serve:system, then GraphQL.

## What gh 2.107 sends, and what the schema lacked (2026-12-18)

Captured with a recording proxy in front of real gh (it answers gh's introspection from githost's schema, so
the next query gets captured too), then validated against the schema with githost's own rules:

- passes already: `pr view` (default view), `repo create`'s mutation, `label list` (once `query:` exists).
- lacked: `repositoryOwner { repositories }` (repo list), `Repository.releases` / `release(tagName:)` (release
  list / view), `PullRequest.files` (`pr view --json files`), and for `pr status`: `PullRequest.baseRef`, `Query.search`.
- `gh search issues/prs --owner` is REST (`q=( foo ) type:issue user:geo`), after a SearchType introspection.
- `gh repo create geo/x` resolves the owner over REST (`GET /users/geo` → node_id), then `createRepository(ownerId:)`.
- `gh repo edit` (non-interactive) is REST PATCH alone.

## Landing 1 (branch platform/graphql-gh-1)

- search `user:`/`org:` (above).
- `labels(query:, orderBy:)`: the Repo's `GET /labels` takes `sort=created|name&direction=` (keyset on label_id, its
  primary key, or name, indexed); `query:` is the label picker (≤100, with the total; one call). gh's default is
  CREATED_AT ASC, which the old resolver refused.
- `repositoryOwner(login:)` and `RepositoryOwner.repositories`: the owner's Tenant `GET /directory/repos` (1 call),
  which already orders by pushed/created/updated/name and scans at most MAX_SCAN rows with a sealed cursor; it now
  takes `privacy=` and `fork=` as filters inside that same bounded scan. totalCount is the owner's kept count (a
  narrowed list read whole counts itself). OWNER affiliation only: other affiliations are other owners' lists. An
  agent owns none.
- `Repository.releases` (newest first; the Repo's order, so other orders are refused), `release(tagName:)`,
  `latestRelease`, each one Repo call; `Release.isLatest` free in a list (the list says which), one call alone.
- `PullRequest.files`: rest's `listPullFiles` (one engine diff call, pages of 100, at most 3,000).
- `createRepository(ownerId:)`: the caller's own or an agent's owner's account as before; an organization through
  rest `createOwnedRepo` (one directory row, then the org's Tenant decides at the slot, as POST /orgs/:org/repos);
  another person's account is refused. Source cost 4 → 5.

Every new field is one source of a fixed cost, so each request stays a fixed number of subrequests.

## Next: pr status and GraphQL search

`pr status` asks, for up to 10 pulls in each of three lists (the branch's, `search(author:@me)`,
`search(review-requested:@me)`), mergeStateStatus, autoMergeRequest, head checks' counts, reviewDecision and
latestReviews. Each is a per-pull read today, and the planner refuses per-object reads under a list. It needs one
batched Repo read for the listed pulls, and `Query.search(type: ISSUE)` over one `repo:` (the planner already opens
it). Same search serves `gh issue list --search` and `gh pr list --search`.
