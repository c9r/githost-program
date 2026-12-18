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

## GraphQL notes so far (from gh 2.107.0's source)

- `gh label list`: `labels(first, after, query, orderBy)` with gh's default order CREATED_AT ASC. The schema has no
  `query:` and the resolver refuses any order but NAME ASC, so the command fails on both. The label picker
  (`pickLabels`) already searches by name with a total.
- `gh repo list`: `repositoryOwner(login:)` / `repositoryOwner: viewer` → `repositories(first, after, privacy:
  RepositoryPrivacy, isFork, ownerAffiliations: OWNER, orderBy: PUSHED_AT DESC)`, nodes with nameWithOwner,
  description, isPrivate, isFork, isArchived, createdAt, pushedAt, visibility.
