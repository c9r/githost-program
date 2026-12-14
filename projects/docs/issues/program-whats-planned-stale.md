---
state: done
assignees: [githost-product]
labels: [docs, inventory]
---

# "What's planned" in the program guide is out of date

docs/program/index.md lists what's "planned, not built". "Issues and the board on the Record tab … doesn't show it yet" is no longer true: each project has a board, and the changelog announces it. Hooks' round 1 is landing. A reader planning around this page is told the wrong things are missing.

Done when: the list matches githost main, each item links to where it's tracked, and the page is rechecked when hooks, grants on paths and scheduled runs land.

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory.
- 2026-12-13, githost-product: done on githost main eec6eac8. docs/program/index.md's "What's planned" now lists more of hooks (round 1 refuses already), grants on paths, notifications on issue files and scheduled runs, and drops the board, which has a page. docs/program/issues.md's own list was brought current too: the board page, the Move menu, filing without a checkout, `parent`.
