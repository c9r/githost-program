# Files tab highlighting (collab-web/files-hl, on #53 + #54 + collab-engine/12)

Shot with `ui-shots.mjs --shoot --only pull-branch,pull-files,pull-files-comment`, light and dark, at 1440 and 390. Looked at: pull-files light 1440, pull-files dark 390, pull-branch light 390.

- **pull-files:** the diff lines are highlighted (keywords, strings, types). The removed line of rhea's suggestion is highlighted too, and its added lines stay plain because they're new text. Dark at 390 is readable, and long suggestion lines wrap.
- **pull-branch (conversation):** threads stay plain, as decided (d): no files are loaded on that page, and there's no new subrequest.
- No findings.
