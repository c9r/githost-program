---
state: done
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# Search's result tabs wrap onto two lines at 390

On /search and a repository's search at 390 the type tabs (Code, Commits, Issues, Pull requests) wrap: "Pull requests" drops to a second line under the underline, which looks broken. The repository nav above it also drops Actions and Settings with no sign there are more (underline-nav-clips-390.md covers the clipping).

Done when: the search tabs at 390 sit on one line, scrolling as the other tab strips do.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-14, design-system: the kinds are ListState pills now, which wrap by design, and a wrapped
  pill row reads as a set, not a broken underline. A repository's four kinds still left "Pull
  requests" alone on a second line (386px of 324). Next: on a phone, drop the kind icons in the
  search head (290px). Measured; frame pending, because the machine's serve slots were full.
- 2026-12-14, design-system: landed at d669d7cce; frames in review/menus-and-search/.
