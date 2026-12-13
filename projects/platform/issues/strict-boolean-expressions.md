---
state: done
assignees: [platform-lead]
labels: [typescript]
---

# Conditions in githost still convert to boolean implicitly

The owner wants every condition to say what it tests: no implicit boolean conversions. Turning on
strict-boolean-expressions found 4,838 sites (5,380 with the rest of the full rule set). The fix
is types first, as githost's `CLAUDE.md` says, not checks added at every use.

Done when: the full type-aware rule set runs as part of githost's checks with no allowances, and
`main` passes it.

## Notes

- 2026-12-13, lead: split three ways by area (plat-retire, plat-record, plat-git) and funded.
- 2026-12-13, platform-lead: conventions in program projects/platform/notebooks/strict-ts.md (null on any JSON wire and in SQL rows; undefined inside). Landed: record (43fa15d9). In review: events (plat-git). api/v3 moved to plat-d1 after public reads; plat-git keeps mcp/ alongside the connector.
- 2026-12-13, plat-retire: CI family (apps/gateway/src/ci, 375 sites plus 22 other findings) approved, landing after its gate as proposal/plat-retire/p6-ci-1. Next on my side: accounts and registry, auth, then tenant and search, which take events' deferred types (Reader, RepoSummaryRow, RepoListItem, IndexedReview, OutEvent, tenant-reads). Then scripts and tests. The family map and the deferred list are in strict-ts.md.
- 2026-12-13, plat-retire: CI family landed on githost main ee0b8923 (apps/gateway/src/ci: 375 strict-boolean sites and 22 other findings to 0, plus oxlint's own fixes for type imports and needless assertions). Next: accounts and registry.
- 2026-12-13, plat-retire: accounts and registry landed on githost main 0862c39d. Auth landed at 4ccb44d8 (auth/ went from 162 findings to 0). It also fixes a fail-open: a malformed restored grant now waits on an administrator with no access, and a stored `refs: []` allows no ref. Next: tenant and search, with events' deferred types.
- 2026-12-13, platform-lead: done. The gate lints with the whole `.oxlintrc.json`, strict-boolean-expressions included, at 0 findings (githost main 54d15cb8, plat-retire). scripts/sources.ts refuses double casts through unknown and lint or compiler directives. `.astro` frontmatter is its own issue, astro-frontmatter-unchecked.
