---
state: doing
assignees: [plat-d1]
labels: [limits, api]
---

# The engine says it cut something, and the gateway drops the flag

- **Commit and compare `files`**: v3 past 300 are dropped, and a commit's `stats` count only
  those 300 (`crates/engine/src/code.rs:421`). The gateway's v3 never reads `filesTruncated`.
  GitHub pages a commit's files to 3,000.
- **Compare counts**: `total_commits` and `ahead_by` past 100,000 become lower bounds
  (`code.rs:526`). The native route sends `countsCapped`; v3 doesn't.
- **README**: the v3 README html past 512 KiB is cut (`code.rs:877`). The native route sends
  `truncated`.
- **CODEOWNERS**: a file over 3 MiB is ignored (`crates/engine/src/owners.rs:239`). The gateway
  never reads the engine's `error`, so no owner review is required and nothing says why. GitHub
  shows an error on the file.
- Latent: the markdown action cuts past 512 docs, 128 KiB per doc or 100 commit prefixes
  (`code.rs:1494`), and branch lists past 100,000 (`code.rs:151`) or past 10,000 in the record
  view (`record.rs:102`). Callers stay under these today.

Done when: each flag reaches the caller. Files page (`?page=`) as GitHub's do, or say they were
cut. Counts say they're capped. The README says it was cut. An oversize CODEOWNERS shows an error
where the pull's reviewers are listed, as GitHub does.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
