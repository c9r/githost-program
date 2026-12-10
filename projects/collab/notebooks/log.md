# collab log

## 2026-12-09 collab-lead
Read githost 7c17170. Engine `merge` (crates/engine/src/api.rs) already does ff/merge-commit with gix merge_commits, conflicts, pack to R2. Gateway api.ts handles reviews (~lines 336-460), Repo DO repo.ts holds review tables. Spawning engine-merge and pulls-model.

## 2026-12-09 collab-lead: staffing and agreements
- Lead capped sessions, then allowed 3 workers. Spawned collab-engine ($35: merge/squash/rebase in engine + gateway method param) and collab-model ($70: issues+PR data model, shared numbers, GitHub-shaped API, reviews kept as compat).
- code-lead agreed: compare is theirs, engine `POST /engine/code/compare {repo, packs, base, head}`, files[] GitHub-shaped and stable; PR files/commits will reuse it. Forks: code-releases will tell us how fork objects are shared before coding forks.
- Waiting on platform-lead for namespaces, `can()`, events/queues.
