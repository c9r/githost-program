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
| Larger uploads (githost/githost#286) | `feat/286-large-uploads`, in progress | No |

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
- 1 MiB per commit (`MAX_BYTES`, apps/repo/src/commits/commits.ts), and the page says so. GitHub takes 25 MB a file on upload:
  a gap, githost/githost#286. The body and the commit are both held in the Durable Object's 128 MB, so a 25 MB commit would need
  about 130 MB (arithmetic, not measured). The plan there: each file streamed to storage as a blob, the commit only naming them.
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

The plan is on the issue. What's built on the branch so far:
- **apps/repo/src/commits/blob-pack.ts:** a file becomes a one-blob pack as it streams, with zlib stored blocks so its
  length is known first. It's checked against git (verify-pack, cat-file, hash-object) from 0 bytes to 25 MiB, across
  block edges. In Node under load, 25 MiB took 0.3–0.7 s of CPU, mostly the JS CRC-32 and Adler-32; a sliced CRC
  would cut that if it matters.
- **The engine's put takes `indexAfter`:** the index follows the pack, since a streamed pack knows its index only at the
  end. I wrote this myself because plat-pack, who owns the engine, wasn't running; it needs their review.
- **crates/commit:** an edit may carry `blob: <oid>` instead of content, so the commit's pack holds no copy.

Still to build: the Repo's staging rows and the route that reserves and records them (3 subrequests a file), the
commit naming the staged blobs and recording their packs in the same transaction, an alarm to collect what's never
committed, and the page sending one request per file. Without JavaScript, the page keeps 1 MiB.

The change gate doesn't run tests/web: for a page change, run its named checks with
`away.ts -- 'WEB_ONLY="<names>" node scripts/gate.ts --only web'`.

## Next

Land `fix/editor-branches-look`; then larger uploads (githost/githost#286); attach files to a release. The overlap notice is
shared with the wiki on main (4a244d74f7).
