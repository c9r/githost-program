# Pull requests associated with a commit

collab-commit-pulls, 2026-12-13. Asked for by critter-preview: the commit page should say "Merged
in #N" on any landed commit, including squash and rebase landings, which leave no marker in the
message.

## What landed (githost 9c731405 on main)

`GET /api/v3/repos/{owner}/{repo}/commits/{commit_sha}/pulls`, GitHub's "List pull requests
associated with a commit". It returns an array of pull requests in the shape `GET …/pulls` lists
(pull-request-simple, through `pullJson`), newest first, with `per_page`/`page` and `Link`.

- **What it lists:** the pull requests with `merged_oid = sha`, which is `merge_commit_sha`: the
  merge commit, the squash commit, or a rebase's tip. It also lists open pull requests whose
  `head = sha`.
- **`commit_sha`:** a full object id, in any case. GitHub also accepts a branch name, so it does
  here, resolved to the branch's tip inside the same Repo DO call. An unknown branch gets GitHub's
  422 `No commit found for SHA: …`. A full id that nothing matches gets `[]`, with no git lookup.
- **Cost:** one Repo DO call (`Repo.commitPulls`), measured at 3 subrequests, with a ceiling of 4
  in `tests/api/audit.ts`, the same as `GET …/pulls`. The query is a `UNION` of two indexed
  lookups. The new Repo migration core/4 adds `reviews_merged_oid` (partial, `WHERE merged_oid IS
  NOT NULL`). The open-head side uses collab's existing `reviews_head`, so no index was needed for
  it.
- **Tests:** `tests/api/collab.ts`, in the "merge with merge_method" check: a merge commit, a squash
  commit, an open PR's head (given in upper case), a branch name, an unknown id, an unknown branch
  (422) and an outsider (404).

## Where it differs from GitHub

GitHub also names the PR for every commit it brought in: a merged branch's own commits, and a
rebase's earlier commits. We only match the commit the PR landed as. Doing more would mean storing
each PR's commit list, or walking history in the engine, which costs subrequests that grow with
the PR's size. For "Merged in #N" on the commit page, the landed commit is the one that matters.
Abbreviated SHAs are read as branch names, so they get a 422.

## Checks run

- tsc: clean.
- `pnpm fmt:check`: clean.
- `pnpm lint`: 798 errors, the same count with and without this change. Main's lint is red with
  errors this change doesn't add.
- `tests/api --shard collab`, including the audit: passed, both before and after the rebase.
- `tests/upgrade`: ok before the rebase. The rebase only added main's record/7, which is
  independent of this change, so I didn't rerun it.
