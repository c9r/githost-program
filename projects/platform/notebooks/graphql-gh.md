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

State: pushed as `platform/graphql-gh-1` and merged into platform/train-1. **No test, walk or row count has an
answer yet.** The unit suites wait for a turn on this machine; the real-gh walk of repo and pr waits in GitHub's queue, on
the train's commit. The walk also records the new operations into tests/gh/catalog.json, and until that's committed
the `gh` suite is red on this branch by design. `fmt:check` was red on three files and is fixed on the branch: format
before handing a branch over, the gate checks it first.

## Landing 2: pr status and GraphQL search (branch platform/graphql-gh-2, 2026-12-18)

Written, not yet typechecked or run.

`gh pr status` asks, for up to 10 pulls in each of three lists (the branch's, `search(author:)`,
`search(review-requested:)`), what used to be a read a pull, which the planner refuses under a list. The request's
bound was 10: 3 for the caller, 2 to open the repository, so 5 for everything else. What fits:

- **A list answers its pulls' status itself.** `GET /pulls?status=true` (at most 30 a page): the gate's state, what the
  reviews come to, the base's rule, auto-merge, check counts, each reviewer's standing review. All rows in the Repo.
- **A request's searches run together** (`GraphqlData.searches`): one merged-reviews read each, then one
  `GET /pulls?numbers=`, one `GET /issues?numbers=` (only for the kinds asked) and one names batch, however many
  searches. The logins they name resolve in the batch that opens the repositories, at no cost.
- **mergeStateStatus and reviewDecision come with the pull's view.** `mergeStateStatus` was a call of its own
  (the merge box) and `reviewDecision` was always null. The view now carries `standing`, judged with no one's
  bypass, as GitHub's is; pull-scoped blockers alone decide it, so it needs no Tenant call.

That plans at 11, so GRAPHQL_SUBREQUESTS goes 10 to 11: still a constant, with nothing that grows behind it.

Decisions, and what they rest on:
- A search names exactly one `repo:`. gh always does; results across repositories would be a Repo call each.
- A qualifier we can't apply is refused by name, as REST's search does, `sort:` included. If people use
  `--search "sort:..."` much, that's the next thing to add.
- Only a first page counts matches, so a search's cursor carries the total: gh overwrites its total with each page's.
- A list gives check counts, never each check: `gh pr list --json statusCheckRollup` stays refused, and says why.
- reviewDecision is null where the rule requires no review. From memory of GitHub's behavior, not checked.
