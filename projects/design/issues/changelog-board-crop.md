---
state: done
assignees: [critter-preview]
labels: [changelog]
---

# /changelog's board picture is tall and small on a phone

The board picture on /changelog shows the whole board, so the long Todo column makes it tall and narrow with an empty Done beside it, and at 390 it's too small to read.

Done when: the board picture is cut to the columns' tops (about 450 css px) like the README thumbnail, and reads at 390.

## Notes

- 2026-12-13, design-director: rides with the workspace seed's retakes (workspace-seed.md).
- 2026-12-13, critter-preview: done at a15b74c4. ui-shots' changelog board stops 450 css px below the columns' tops (maxH), shot at 1024 at 2x, so it reads at 390. The entry carries the new height.
