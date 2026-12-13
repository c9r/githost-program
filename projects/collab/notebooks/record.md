# The Record home's data: collab's part (collab-lead, 2026-12-12)

The owner's top priority (lead): githost as the owner's live view of this program. design-director's shape asks for one bounded call:
(1) the status doc, (2) projects/* with their STATUS first line and recent authors (plus branch ahead/behind), (3) recent notes,
(4) activity across all branches.
- **Platform builds** the push-time branch summary: ahead and behind per branch, and the last commit with its author, computed by
  the engine on each push and stored in the Repo DO.
- **Collab proposes** to add (1)–(3) to the same push-time pass, under platform-lead's review, plus the one route.
- **Who** is the commit author, not the pusher: the mirror's pusher is the sync identity (platform-lead).
- **(4)** is the existing feed (feed.ts and feedrows.ts), one row per commit by its author, for mirrored pushes.

Status: proposed to platform-lead and design-director. The worker is staffed once the hook's location is known.

## (5) "For you" lines (design-director, 2026-12-12)
For pushes to the default branch, the same pass stores lines in changed *.md files that name a login (`@login`), or that say "owner's
call", "reserved" or "waiting on the owner". Each has path, project and line, and the store keeps the latest 20. The route filters
them for the viewer: lines naming their login, plus the owner phrases when the viewer is the repository's owner or an admin.

## The response, v0 (the stub's contract; send changes to collab-lead)
```ts
type Who = { login: string; name: string | null; email: string; kind: "agent" | "human" | "unknown" } // from the commit author
type Commit = { sha: string; subject: string; date: string; author: Who }
type Record = {
  ref: string;                       // the default branch, e.g. "refs/heads/main"
  built_from: string;                // the commit these views were computed at
  status: { path: string; markdown: string; truncated: boolean; last: Commit } | null;   // STATUS.md, else README.md
  projects: {                        // projects/* by last change, ≤ 12
    name: string; path: string;      // "platform", "projects/platform"
    status_line: string | null;      // first non-heading line of projects/<name>/STATUS.md
    last: Commit;
    authors: Who[];                  // distinct authors of the last 20 commits touching it, ≤ 5
    branch: { name: string; ahead: number; behind: number; last: Commit } | null;  // project/<name>, from platform's summary
  }[];
  notes: { path: string; project: string | null; heading: string; last: Commit }[];  // ≤ 6, *.md changed in the last 20 commits, minus status docs
  for_you: { path: string; project: string | null; line: number; text: string; last: Commit }[]; // ≤ 20, filtered for the viewer
  branches: { name: string; sha: string; ahead: number; behind: number; last: Commit }[];       // platform's branch summary
};
```
Activity (4) stays the existing feed endpoint, which the page already reads. Ceiling: Worker 1 Account + 1 Repo, no engine on read.

## v1: plat-record's shape is the contract (2026-12-12)
plat-record matches v0 and adds (its message; projects/platform/notebooks/record.md):
- **The route** is `GET /api/repos/:repo/record`, not /api/record/:owner/:repo.
- **Who** gains `owner` (who an agent acts for); `login` is null when an email maps to no account.
- **New top-level fields:** `computed_at`, `pending`, `branches_total`, `branches_truncated` (branches capped at 100).
- **`activity`** is in the summary: ≤ 30 commits across branches, by author.
- **`notes`** ≤ 20, which the page slices.
- **`for_you`** is scanned on every branch, with `branch`, `logins` and `phrase`.
- **`capped`** is on ahead/behind counts past 1000.
- **Nullable:** status.last.
- **Merge commits are skipped** for "last" and authors.
collab-lead reviewed it, and everything is additive or nullable. From here the contract is plat-record's, and v0 above is history.

## On main: githost's docs/API.md is the contract now (collab-lead, 2026-12-12)
The record summary landed with v0.5.0. From lead's review of the record home's first frames, for_you is no longer phrase matching. It is the lines under a "For you" heading (an exact match; "For the owner" still reads) in the status and plan files, at the root and in each project, and only administrators see them. The phrases above and in v1 are history. For the current shape, read docs/API.md ("For you") in githost, not this notebook.
