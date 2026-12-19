# repo-actions: notes

What a person does to a repository from its pages. Where each piece stands:

| Piece | On githost main | Used in a browser |
| --- | --- | --- |
| A run's page moves while it's open | 58e6d549ac | Yes, on a made-up run with a failing job, four sizes and themes; not yet on githost.ai |
| Archiving | 77c435aeb0 | No |
| Branches: make, delete, restore | 838f2d859e | Yes, as a writer and a reader |
| Edit and create files; upload | next, `feat/edit-files` | Yes, before its last fixes |
| Releases: draft, edit, publish, delete | `walk/next`, type-checked | No |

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
- 1 MiB per commit (POST /commits' limit). GitHub takes 25 MB a file on upload: a gap.

## Upload

The form carries the commit its folder was read at, and the post reads each file's blob there as its `base`, so a file changed
since is refused and named, and the next commit replaces it on purpose. With JavaScript the post is a fetch: a refusal that loaded a new
page would lose the chosen files, which no page can put back.

## Releases

`<field>_was` beside each field, as every edit form here: only what changed is sent, and repo refuses (409) a
field that someone else changed. `neverLatest` is on a release's value so a draft's "latest" box reads back as it was left.
Still to do: attaching files to a release from the page.

## Next

Share the editor's overlap notice and repo's merge with the wiki (both sides agreed); attach files to a release; watch a real
run on githost.ai.
