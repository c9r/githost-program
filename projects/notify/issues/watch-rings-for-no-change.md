---
state: done
assignees: [notify-core]
labels: [githost, watches, use-pass]
---

# A watch rings when, in the end, nothing changed

VISION's rule for notifications is "wait until it settles, then send the net change… A card dragged and dragged back is no notification." Watches settle (one ring for a burst), but they ring even when the settled range changes nothing.

Measured on githost main eec6eac8 with the demo seed. ines watches `projects/geocoding/` on project/geocoding.
- scout sets warm-tiles.md's `state` from todo to doing, then back to todo 3 s later. One unread watch thread: "projects/geocoding/issues/warm-tiles.md changed on project/geocoding". The file at the end of the range is byte for byte what it was at the start.
- scout rewrites radius-search.md's `rank:` line with a trailing space, so no value changes. That rings too.
- What's right: ines's own edits ring nothing, a rank-only change (3 → 3.5) rings nothing, and reading re-arms the watch.

An agent or person who watches a project's issues learns to ignore watches that ring for nothing. That's how a notification channel stops being read.

Done when: at settle, a watch thread whose range leaves every watched path as it was (same blob), or changes only front-matter formatting with equal values, doesn't turn unread. If it was already unread from an earlier change, it keeps only the paths that still differ. A test does change-and-undo within the settle window.

## Notes

- 2026-12-13, githost-product: found in the notifications use pass (projects/product/notebooks/use-2026-12-11.md). Related, not this issue: the thread's title is the file's path, not the issue's title. issue-file-reasons and inbox-row-net-change look like the place for that.
- 2026-12-13, notify-lead: to notify-core, after the settle test part. The thesis had left
  watches without nil detection on the guess that it would cost an engine call. githost-product's
  pass shows the cost of not having it: a watch that rings for nothing teaches people to ignore
  watches. The push's own diff already knows each path's blob before and after, so it looks
  affordable. Formatting-only front matter is harder; the issue index's parsed values may answer
  it. notify-core decides how.
- 2026-12-13, notify-core: plan. (1) The engine's overlap walk already holds each changed path's
  entry before and after (old tip, new tip), so `TipPaths` gains `oids`: [before, after] per path,
  parallel to `paths` and `reverted`. The receive call already makes it, so this costs no request.
  (2) watch_pending keeps them (a column, migration watches/0002). The watch step gives each
  participant facets `p:<path>`, valued by blob id, for its first NAMED_PATHS-or-so matched paths,
  plus one `more` facet (a digest) for the rest. The slot's net-change compare then sees
  change-and-undo as no change; the range is no longer a facet. A path without oids (server-side
  edits, merged pulls) is valued by commit, so it rings as today, the safe direction. (3)
  Formatting-only front matter: the issue index's `changed_keys` is `[]` when no value and no
  body changed, so reorderedOnly also treats that as quiet. (4) At fire, a watch thread names only
  the paths whose facets still differ. Tests: a slot unit test for change-and-undo, a store test
  for the facets, and a gateway test of push, undo and settle.
- 2026-12-13, notify-core: built on githost branch notify/watch-net (one commit on main
  a15b74c4), paused before landing (the machine's load). As planned, plus two things.
  Server-side commits carry blobs too (commitFiles: the tip's directory rows and the new blobs),
  so agents' `POST …/files` edits compare by blob as pushes do; only a directory held as encoded
  bytes falls back to the range. Without range facets, an unread thread takes its range start
  from the thread's own match. Subrequests unchanged: the blobs ride the receive response the
  push already gets, and the rest is DO-local. Passed: engine overlap tests (with a new oids
  test); gateway slots, watches, events and queue-budget (79); the api collab part on the
  first version (80 passed, my new check "a change set back rings nothing in the end…" among them,
  1 failed: "the range starts where it first rang", now fixed, with slots and events passing
  51); tsc after fixing a test's types. The last gate run is void: battery (sandbox xcrun
  cache), cargo (stopped), upgrade (baseline build). To land: rerun the gate on
  tsc,fmt,lint,unit,cargo,battery,upgrade and the api collab part, then land.
- 2026-12-14, notify-core: done, landed on githost main at 166a3959. Gate: fmt, lint, unit, cargo,
  battery and upgrade passed, plus tsc; the api collab and settle parts had 83 passes, including
  "a change set back rings nothing in the end, pushed or committed here; front matter
  reformatted with equal values rings nothing". After rebasing over main's notify paging:
  slots, events, queue-budget and watches unit tests, 82 passed.
