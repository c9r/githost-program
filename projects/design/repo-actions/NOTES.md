# repo-actions: notes

What a person does to a repository from its pages. Where each piece stands:

| Piece | On githost main | Used in a browser |
| --- | --- | --- |
| A run's page moves while it's open | 58e6d549ac; a finished run stops asking, 96926d3f5e | Yes, and a live run on githost.ai at four sizes and themes |
| Archiving | 77c435aeb0 | Yes, in the walk |
| Branches: make, delete, restore | 838f2d859e | Yes, as a writer and a reader |
| Edit and create files; upload | 4a6091c89d | Yes |
| Releases: draft, edit, publish, delete; a new file's Preview | 30c0596262 | Yes |
| Wrapping, quieter branch rows, upload names who changed a file, Target as a branch picker | c4e651c9be | Yes, in the walk |
| Larger uploads (githost/githost#286): 25 MiB a file, 100 files | 7052df4400 | Yes, in the walk against a real engine, 1440 and 390, light and dark |

## Using the pages: the walk

`tests/system/repo-walk.ts` on githost branch `walk/next` (never landed) starts its own githost on a GitHub machine, with three
made-up people and the web suite's stand-in runner, and prints a picture of each page as SHOT lines:
`node $CARGO_HOME/../away.ts --keep -- 'node tests/system/repo-walk.ts'`. It always exits 1, since away.ts only
brings back the log of a command that failed.

What it found that the HTML suites had passed:
- **`data-x={false}` in Astro writes `data-x="false"`.** A script asking `hasAttribute` reads that as yes. The
  editor took every page for a refused one, so a draft never came back and leaving always asked. Write `cond ? "" : undefined`.
- On a touch screen an icon button is 34px wide, not 28: three of them ran off a branch's card at 390.
- `data-login` on the header's sign-out form broke the People check, which finds its rows by that attribute. A name in the header is on
  every page.

## A run's page (lib/live-page.ts)

While a run is queued or running, its open page asks for itself every 5 seconds and writes what changed into its `data-live-part`s.
- **The page's own render, not a JSON route:** one shape to keep, within the page's subrequest ceiling (8).
  Signed-out readers get the 5-second cached copy.
- **Nodes are kept, controls are replaced.** Elements stay so focus and scroll do too. A form with another
  `data-live-key` is replaced whole: edited in place, a click meant for Cancel could have submitted Re-run as the run ended.
- A hidden tab doesn't ask; a refusal or a lost connection waits 30 seconds. The Actions list doesn't move by itself.
- It counts every job and names the failed ones first, over all 256 a run may have.

## Archiving

- Label beside the name, as GitHub; banner first on every page. githost keeps no archive time, so it isn't dated: a gap, not a choice.
- `viewerCan` (lib/can.ts) refuses what the Repo's `READ_ONLY_WHEN_ARCHIVED` (apps/repo/src/repo/can.ts) refuses, plus
  secrets:write. If the Repo's set changes, change web's with it. Settings keeps only archiving, visibility and delete.

## Editing a file

- **Nobody's change is overwritten.** The form carries the blob that was opened. `POST /commits/file` (apps/repo/src/commits/commits-save.ts)
  commits when it's still there; otherwise it merges three ways in the engine (`merge3`), and where both changed the
  same lines it writes nothing and answers both, so the editor reopens on both. Two rounds at most.
- **The opened blob comes from a browser,** so the merge reads it only where this repository reaches it (`readable`), checked with a
  fresh grant each round and no await between the two.
- Line endings: the editor works in LF, and the file keeps its own. A mixed file is said to become one kind.
- **What isn't committed is kept in the tab** (lib/edit-draft.ts), for a reload, a followed link or a session that ended, which
  the middleware's kept words can't see. It's the writer's alone: gone once committed or discarded, gone in every tab on
  signing out, and gone when another account opens a page. Only the file editor has it.
- 1 MiB per commit (`MAX_BYTES`, apps/repo/src/commits/commits.ts) from the editor, and the page says so. Upload takes larger
  files by staging each one first (see Larger uploads).
- A new file's tabs and its message follow its name: Preview only for Markdown, and "Create docs/x.md" as the offered message.
- Markdown wraps in the editor; code doesn't (`wrap="off"`), so a long line keeps its shape and scrolls.

## Upload

The form carries the commit its folder was read at, and the post reads each file's blob there as its `base`, so a file changed
since is refused and named, and the next commit replaces it on purpose. With JavaScript the post is a fetch: a refusal that loaded a new
page would lose the chosen files, which no page can put back. A refusal names who changed the file and when, with a link to it,
read from that one path's newest commit (one more subrequest: upload's ceiling is 12).

## Releases

`<field>_was` beside each field, as every edit form here: only what changed is sent, and repo refuses (409) a
field that someone else changed. `neverLatest` is on a release's value so a draft's "latest" box reads back as it was left.
Target is a picker of branches (plus the current target when it isn't one), not free text: a tag made from a mistyped ref
was the likeliest mistake. `shortTarget` compares `refs/heads/x` and `x` as the same. Still to do: attaching files to a release.

## Larger uploads (#286)

On main at 7052df4400. Each file is streamed on its own before the commit, and the commit only names it:
- **The page** sends each file with XMLHttpRequest to `/:owner/:repo/upload/file?ref=` (3 subrequests), showing progress
  on its row, then posts the form with `staged` ids instead of the files. A file over 25 MiB marks its row and holds
  Commit with the reason beside it. Without JavaScript the page keeps 1 MiB in all.
- **RepoService** (`/repos/:id/uploads`, commits-service.ts) asks the Repo to stage it, streams the body through a leak
  scan and `blobPack` into the engine's put with `indexAfter`, then tells the Repo its blob. A token found ends the
  receive and answers 422. Only its account and hash reach the Repo, never its text.
- **Staged = a receive** (packs/20: `receives.staged_by`, `blob`), reserved at the Tenant and expiring in a day through
  `packs/receive-expire`, as a push's. A commit's edit `{staged: id}` is resolved to the caller's own live receives
  only; in the commit's transaction they're taken, their packs inserted, and their bytes settled. A second commit
  naming the same one gets 409 gone.
- **blob-pack.ts:** a one-blob pack with zlib stored blocks, so its length is known first. It was checked against git from 0 to 25 MiB.
- **crates/commit:** an edit may carry `blob: <oid>` instead of content. Only the Repo passes it, from a staged receive.
- **Rows:** the staging routes declare their rows, and `POST /commits`'s ceiling adds 100 staged files' worth (MAX_EDITS
  caps them). Those are estimates from the code, not measured: tests/system/rows.test.ts would measure them if its round reached one.
- Reviewed: the engine's put and the migration by pack-upkeep, crates/commit by wiki-platform.
- It landed past main's own red (access-set's four web checks, project-tools' undeclared ProjectDomain route), both fixed
  on main since.

The walk (`walk/286`, never landed) covers it: too big, 3 + 17 + 12 MiB sent one by one, the API's sha and size against
git's, the raw bytes back, and 6 MiB at 390 dark. A picture taken as a send begins shows 0 of its size, so the row says
`0 B of N` from the start.

## Next

Attach files to a release from its page, on the same per-file staging. The overlap notice is shared with the wiki on
main (4a244d74f7).
