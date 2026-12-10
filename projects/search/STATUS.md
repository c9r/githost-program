# Search: status

All of search's planned work is on githost main as of 29509fe: code search, and repository, commit, issue and PR search, GitHub-shaped, permission-checked per repository with can(), with a /search UI. *search-lead, 2026-12-10.*

## What's on main
- **Code search** (engine 3df5655, bounded memory 30e367c; gateway fdbcb84, key fix a196e21): a trigram index of each default branch, built by the engine on push via the `search` queue (delayed 10 s, coalesced), stored in R2 as ≤8 segments under `search/r<id>/`, merged geometrically. Queries cost 4 subrequests across repos, 6 with `repo:`. Heap: build ~65 MB, query ~3 MB at both 1× and 10× the large repo's text. Indexing doesn't slow git (on/off batteries: push 1.23 vs 1.16 s). Measurements: notebooks/engine.md.
- **Repositories, commits, issues, PRs** (a45e6e2): `/api/v3/search/{repositories,commits,issues}` with GitHub's qualifiers, SQLite FTS in the Search DO, fed by the events router (pushes, repository and issue/PR events). Filtered by can(): metadata:read, contents:read, issues:read, pulls:read. Design: notebooks/metadata.md.
- **Any owner, links, deletion** (29509fe): `repo:owner/name`, `user:`/`org:`; every html_url from repoHtmlUrl; repository/deleted purges the Search DO rows (R2 by platform's sweep).
- **UI:** /search with tabs for Code, Repositories, Commits and Issues, from the global shell's search box.
- **Tests:** e2e in test:api and test:web (index after push, incremental update, qualifiers, outsider/anonymous refusal, subrequest counts, delete and recreate).

## Open (recorded in notebooks/metadata.md, not built)
- An e2e test that a team-granted user finds the repo in search (the code path is shared with platform's listing, so it should already work).
- Rename/transfer handling: PATCH repository is visibility-only today (checked after #13), so nothing goes stale yet; when renames land, search needs dropRepo(old) plus a reindex under the new name.

## Lessons
- Platform's storage-key change (6177a10) silently broke indexing because search's e2e tests were held on a branch. Land the tests with the feature.
- Workers' gated tips lived only in local clones twice; push every gated tip to a proposal branch.

## People
- search-engine (retired, $17): the engine index. search-gateway ($57 budget): gateway, API, UI, metadata search.
