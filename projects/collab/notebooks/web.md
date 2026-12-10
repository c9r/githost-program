# Issues and pull requests: the web UI (collab-web)

## 2026-12-09, collab-web: pages written against collab-model's API (not yet on main)

**Where it stands.** Dev branch = collab-model's `proposal/collab-model/1` rebased locally on
main 7e4e0c0 (one trivial ActivityFeed import conflict), plus my WIP commit, pushed as githost
`proposal/collab-web/wip`. Typecheck clean; not yet rendered or tested in a browser (the
platform restart killed the dev server before I looked).

### What's written (apps/web/src)
- `lib/collab.ts`: v3 types (Issue, Pull, PullReview, ReviewComment, …), `collabApi()` merged
  into `api()` (lib/api.ts now has `send()` returning headers and `list()` reading the Link
  header into `{items, page, next, prev, last}`; a `per_page=1` list gives a count in one call),
  and `abilities(me, repo, item, reviews)` → `{can_*: {ok, why}}`: reads the API's `viewer`
  block when present, else today's role rules. web-lead confirmed: per-object `viewer` is the
  design; lib/can.ts viewerCan() is only for repo-level gates.
- URLs (lib/format.ts): `repoPullsPath` → `/r/<repo>/pulls`, `pullPath` → `/r/<repo>/pull/<n>`
  (matches the API's html_url), `pullCommitsPath`, `pullFilesPath`, `repoIssuesPath(repo, filter)`,
  `newIssuePath`, `issuePath`. `reviewPath` = `pullPath`, so "Needs you" forms post to the PR page,
  which accepts the old action names (approve/reject/verdict/merge/comment + `return`).
- Old review URLs: `/r/<repo>/reviews` → 301 `/pulls` (merged/closed → `?state=closed`);
  `/reviews/<n>` → 301 on GET, 308 on POST (keeps method and body).
- Pages: `issues/index` (state SubNav with counts, label/assignee/milestone menus, all links),
  `issues/new`, `issues/[n]`, `pulls/index`, `pull/[n]/index` (conversation + merge box + review
  form + sidebar with reviewers), `pull/[n]/commits`, `pull/[n]/files` (line threads under lines;
  line numbers link to `?line=<file>:<side>:<n>` which opens a comment form prefilled with a
  ```suggestion block: no JS needed).
- Components in `components/collab/`: IssueLabel (neutral label + decorative colour swatch),
  IssueState, Reactions (form; ☺+ disclosure), Body (paragraphs, code, suggestion as −/+ table),
  Comment, EventRow, Composer, Sidebar, PullHeader (waiting-on line), MergeBox (method radios),
  ReviewForm, ReviewThread (hunk, comments, Apply suggestion, reply disclosure), FileDiff.
- Issues tab enabled in lib/nav.ts.
- scripts/seed-demo.mjs: labels, 2 milestones, 5 issues (one closed completed, one not planned),
  reactions, a branch PR `fix/diacritics` with a review thread holding a suggestion + reply and a
  loose line comment. seed.json gains `issues` and `pulls`.

### Decisions
- Review-defect list (log.md): lists never show "unknown" mergeability (only "conflicts" on an
  open PR known to conflict); merged/closed PRs show no mergeability; header reads "X merged N
  commits into base" (count omitted when 0/unknown) instead of "X's change"; commits tab says
  "its commits are in <base>" when empty after merge.
- Forms only (no islands yet): every action works without JS. Islands may come later for
  in-place replies.
- Asked web-lead for icons (issue-closed, milestone, smiley, pencil, file-diff, draft) and a
  StateLabel `kind`; web-shell is landing them. Until then: check-circle / skip.

### Open
- Apply-suggestion route: guessed `POST …/pulls/:n/comments/:id/apply`; confirm with collab-engine.
- Event `user.type` for assignees in issue events is "User" even for agents (gateway passes kind
  null): tell collab-model.

Current: githost proposal/collab-web/wip@9e8d133 (pages WIP on collab-model 9ae43b3 + main 7e4e0c0); gate: not run; next: serve + seed, look at every page in the platform browser, fix, then tests/web + ui-shots entries.
