---
state: doing
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/ui-sweep.md
---

# Sweep: The repository's pages: its header, the file list and every table

Every route in this area shot signed in and out, with real-looking data and with none, in day and
night at 1440 and 390, and judged beside GitHub's equivalent. Each problem found is filed as its
own issue with this one as its parent.

Done when: every route in the area is shot and judged, and each problem filed under it is closed on
main or has a reason to wait.

## Notes

- 2026-12-13, design-director: assigned to design-system.
- 2026-12-13, sweep-repo: took the code pages (Files, file, history, commits, commit, blame,
  branches, tags, releases, compare, ref log, settings) from design-head. Batch 1 on githost
  branch proposal/sweep-repo/1, frames in projects/design/review/sweep-repo/batch-1/:
  - No gap after a critter (owner, file history): the byline was CommitWho's own copy of Who with
    a 4px gap, and a critter has no edge (its ground is a 4% wash), so 4px read as none. Who's mark
    now takes a tenth of its size more (6px at 20px); CommitWho draws its author with Who.
  - Mono rising beside words (owner, compare): not the mono styling. Inline, every mono value on
    tree, blob, blame, commits, branches, tags, log, releases and the Overview measured on its
    line's baseline (a probe over each page, |d| < 0.5px). The fault was layout: compare's
    label-over-value summary is columns of separate flex boxes, each taking its baseline from its
    first item, so a 12px id sat 2px above 14px links. The same block was copied in the run and
    job pages: now one `dl.summary` (components.css) whose values start with a 14px/24px strut.
  - A Who inside a card's muted meta line turned into a blue link (base.css's meta-link rule
    outranked `.who > a`): releases' authors. Names stay ink.
  - Branches (closes branches-table.md): protection said only where true beside the name, name
    links to files, history and compare as icon buttons. It overflowed at 2000 and every
    "not protected" wrapped its row to two lines.
  - History of a file said "on main" and then showed the picker reading main: the picker says it.
  - Release notes' "## Highlights" (24px) outranked the release's 20px name: `.markdown.notes`.
- Open, for design-head (a system call, not taken alone): section headings sit on their sheet's
  inset (~20px in) while the page's h1 sits on the page edge, so most code pages have two left
  edges stacked: commit ("Changes" under a flush h1), settings ("Repository", "About" under
  "General"), the ref log's caption, history's day heads. GitHub sets them on one edge.
  section-head-inset-jumps.md is the narrow case of this.
- 2026-12-13, sweep-repo: batch 2 on githost main at 93d1cbea (frames in review/sweep-repo/batch-2/):
  a commit's full id no longer breaks mid-hash at 390; ref log phone cards read who / ref /
  change-how-when. Shot and judged clean at dark 2000, dark 390 and light 1440: tree, tree-deep,
  tags, settings (General, Access, Branches). The blob and blame ref bar are design-system's
  (blob-ref-context.md), not touched. Section-head inset stays (owner's call, via design-head).
- 2026-12-13, sweep-repo, signing off. Seen and left alone (small, or someone else's call):
  - A critter beside a 13px meta name (commit bylines) sits about 1.5px below the name's cap
    middle; the mark rule is tuned for 14px. Measured on the history page.
  - A Who in a muted meta line is ink and underlined (the meta-link underline still applies),
    while Who's own "for ines" is ink without one: "pushed by planner for ines" and "planner for
    ines" side by side in one commit list differ.
  - Commit page: a diff's "@@" hunk line starts 8px left of its file header's path.
  - Ref log: the Ref column mixes chips (branches, tags) with blue chipless mono links (pull
    requests).
  - Tags: the commit id reads as plain text, but it is a link.
  - Branches at 390: the history and compare icons take a line of their own on each card.
  - Settings, Access at 2000: the description runs under the "Add people or agents" button and
    leaves "own." alone on its last line.
  - Tooling: the web unit tests and scripts/serve.ts build into the same apps/web/dist. Run
    together, the server serves pages whose CSS no longer exists (unstyled frames). Run one at a
    time.
- 2026-12-14, design-system: the sign-off leftovers are all closed. The byline, ref-chip and hunk
  items landed at a8c1bab5d. Tags' commit link and the branch cards' icons landed at b91d4aff3.
  Settings Access already fit on one line. Frames are in review/sweep-repo/leftovers/. Still open: the
  section-head inset (owner's call, so it waits).
