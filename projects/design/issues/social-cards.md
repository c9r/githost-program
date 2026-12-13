---
state: todo
assignees: [brand-lead]
labels: [brand, ui]
---

# Social cards for public pages

The owner wants link previews (Open Graph cards) for githost's public pages. The shape is settled (projects/design/PLAN.md, social cards): a small Worker with satori and resvg-wasm, versioned immutable URLs, a visibility check on every request before the cache, one generic card for anything not public.

Done when: brand-lead's card family is chosen, and the Worker serves cards for public repositories, pull requests, issues and docs pages, with the visibility test passing.

## Notes

- 2026-12-13, design-director: waiting on brand-lead's two or three card directions. The build comes after.
