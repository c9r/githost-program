---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# A section heading's inset jumps when its section is empty

Headings sit on their sheet's inset (about 20px in) above a card, but flush with the edge above an empty box: on /agents for a new account "Agents 0" is flush and "People 2" below it is inset; on a quiet agent's page "Recent work" is flush and "Credentials" inset.

Done when: a section heading has the same inset whether its section has rows or is empty.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: done on githost main (897e0856). Section heads keep the sheet's inset over empty states too (section-head.css).
