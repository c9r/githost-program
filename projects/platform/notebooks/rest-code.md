# REST v3: code reads and contents writes (plat-record)

Families 4 and 5 of plat-fetch's split of `tests/parity/git.ts`, 38 rows, given to plat-record by
platform-lead on 2026-12-15:

- **Contents writes (18):** G-386–391, G-396–407.
- **Code reads (20):** G-429–432, G-434–437, G-445–451, G-455–459.

plat-fetch keeps collaborators (G-370/371), branches, refs and tags, and declines the legacy
`/api/repos/*` family. plat-fetch is also changing the `commits/:ref` routing in api's
`service.ts`, so code reads that touch it go after plat-fetch's change lands.

## The plan, three proposals

1. **Contents writes:** POST /files, PUT and DELETE contents. Proposed as `contents-1`.
2. **Code reads A:** contents (the directory cap, raw over 100 MB), git/trees, git/blobs, the
   commits list and readme.
3. **Code reads B:** compare, blame, tarball and zipball.

What exists already: the engine answers tree, log, history, compare, blame, readme, blob and
archive (`apps/engine/src/engine.ts` CodeActions and CodeStreams). The Repo's commits aspect has
the caps, the compare-and-swap, the bases and the path rules (`commits-ops.ts`, `commit.rs`). The
work is in api and `@githost/rest`.

## Decisions

- **The Repo types a base conflict apart from a moved tip** (2026-12-15). The type is `changed`,
  or `gone` when none of the files is there now. A moved tip, a lost race and a busy branch stay
  `conflict`. GitHub's contents API answers a delete of a missing file with 404, and a PUT without
  `sha` for a file that exists with 422. Those two answers need the fact, and it was only in the
  message. Nothing matched on the old type.
- **No tip read before a contents write.** Main read the branch's tip first (`stateFor`) to send
  `expect`. Here, PUT and DELETE base their one edit on `sha` (null for a new file), so the commit
  goes on the tip as it is and the Repo checks the base there. That is one call fewer, and the
  same answer.
- **A files body is read up to 2 MiB.** api's other bodies stay at 1 MiB. MAX_BYTES (1 MiB) of
  content in Base64 is a third more, and the paths come on top. Main read the body with no cap.
- **G-391 reads different.** A `from` that names no branch is 422 (the Repo's parentAt), where main
  answered 404. Left as it is: the request names something that doesn't resolve, which the API
  answers with 422 elsewhere.

## For (2), from platform-lead

Streaming is never the answer to an unbounded read. A recursive tree is capped, and says so with
GitHub's `truncated: true`; it isn't streamed to fit. A deep page of the commits list is bounded by
the page, never by the length of the history. Archives the engine builds and streams are fine,
because the repository's size cap bounds them. Name that cap in the route's bound.

## Where it stands (plat-record, 2026-12-15, afternoon)

- **(1) contents writes:** merged.
- **(2) code reads:** merged (contents, readme, git trees and blobs, the commits list).
- **(3) compare, blame, archives:** proposed as `code-reads-3`.
- **G-460..465 (main's legacy `/api/repos` code routes):** proposed as `code-legacy-1`. They read
  *different*: web and mcp read repo's `/code` directly, so each check is anchored where it now
  holds.

Decisions in (2) and (3):

- **A recursive git tree is read whole, not streamed.** The engine stops at GitHub's 100,000
  entries and 7 MB and says `truncated`, so the answer is bounded by the cap (G-447 reads
  different, since main streamed it).
- **Blob bytes and archives stream,** bounded by MAX_BLOB (100 MB) and the engine's archive cap
  (100,000 files, 1 GiB). The route bounds name both caps.
- **A `page` of the commits list is one walk of at most 500 commits.** Past that it's 422, and the
  Link cursor resumes where the page stopped.
- **Listed commits keep their tree,** in log, history and compare (REST's `commit.tree`).
- **RepoService's blob cache keeps the engine's whole size.** Before, a cached `head` read
  answered the cut length.
- **The engine half of main's 65fe8252a went to plat-pack.** Once it lands, `fileShape` in
  `@githost/rest/commits` maps its nullable counts with `?? 0`.
