# repo-actions: notes

What a person does to a repository from its pages.

## An Actions run's page moves while it's open

githost branch `feat/run-page-live`, one commit, ready to land on main. While a run is queued or running, its open page asks for itself
every 5 seconds and writes what changed into its `data-live-part`s (apps/web/src/lib/live-page.ts).
- **The page's own render, not a JSON route:** one shape to keep, and each ask is within the page's
  subrequest ceiling (8). Signed-out readers get the 5-second cached copy.
- **Nodes are kept, controls are replaced.** Elements stay in place so focus and scroll do too. A form with
  another `data-live-key` is replaced whole: edited in place, a click meant for Cancel could have
  submitted Re-run as the run ended.
- A hidden tab doesn't ask; a refusal or a lost connection waits 30 seconds.
- The Actions list still doesn't move by itself.
- Checked: unit tests (apps/web/test/live-page.test.ts), types, astro-check and lint, on main at 526a29b490.
  On GitHub's machines, before that rebase: web unit tests pass, and test:web passes every Actions check. Its
  three failures were on main already (Reviewers; a person's Project after delete, and that Project's pages never requested).
  **Not yet watched in a browser.**
- **Watching a run locally:** the real runner sandboxes each job and can't do that inside an agent's own sandbox,
  so jobs never start. Start serve with RUNNER_URL and RUNNER_SECRET from tests/web/fake-runner.ts and play
  each job by posting to /api/runner/ci/jobs/<repo>/<job>, as tests/web/run.ts does.

## Archiving

On githost main since 77c435aeb0. **Not yet used in a browser** (390 and 1440, light and dark). What it does:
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

## Next: writing from the pages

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
