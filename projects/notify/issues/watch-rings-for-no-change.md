---
state: todo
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
