# repo-actions: notes

*Started 2026-12-17, design-chief's worker.* What a person does to a repository from its pages.

## Now: archiving (design-chief's first priority, before the parked rows)

Branch `repo-actions/archive` on githost (not landed yet). What it does:
- **Label** beside the name: "Public archive" / "Private archive" (attention color), as GitHub.
- **Banner** on every page of an archived repository, the first thing in `.page` (Layout.astro):
  "This repository has been archived by the owner. It is now read-only." GitHub dates it ("on Dec 17, 2026");
  githost keeps no archive time (settings.archived is a boolean), so it isn't dated. That's a gap, not a choice.
- **No write offered.** `viewerCan` (lib/can.ts) refuses what the Repo's `READ_ONLY_WHEN_ARCHIVED`
  (apps/repo/src/repo/can.ts) refuses, plus secrets:write; `viewerCanPushRef` is false; the issue and
  pull request abilities (lib/collab.ts) all say "This repository is archived, so it's read-only." If
  the Repo's set changes, change web's with it. Settings stays open to administrators, but its About and
  merge forms hide while archived (only archiving, visibility and delete are offered), as GitHub.
- **The empty repository's page** no longer says how to push when archived.
- **Settings › Danger zone:** "Archive this repository…" / "Unarchive this repository…", behind Confirm.
  One RepoClient.edit with `settings: { archived }`; no new subrequest on any page.
- tests/web/run.ts: "Danger zone: an admin archives a repository…" (ada/shelf).

## Parked (new features, after the migration)

On githost branch `repo-actions/1` (written and type-checked; not served or tested yet):
- edit.astro (pencil; `?new=1` creates), upload.astro, components/repo/{FileEditor,CommitBox,AddFileMenu}.astro,
  lib/repo/file-writes.ts: one commit via CommitsClient.commitFiles, each edit with the blob read as `base`
  (409 if it changed), or `from` for a new branch, then on to Compare to open the PR. A protected branch offers
  only the new branch. 1 MiB per commit (POST /commits' limit; GitHub's upload takes 25 MB a file).
- branches.astro: New branch (`?new=1`, a Confirm with name and source) and a delete per branch (its tip is
  kept, restored under Deleted branches); lib/repo/branch-writes.ts on ObjectsClient.point and RefsClient.deleteRef.
- Still to do: the branch picker's "Create branch: x from y", budget ceilings for edit/upload, web suite
  checks, releases (draft, edit, delete). repo-pages changes branches.astro (search form `.br-filter`):
  put New branch beside it when rebasing.

## How I'm checking

Local serves queue on the machine's turn system (24th in line on 2026-12-17); suites run via away.ts --all.
