---
state: done
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# The inline revoke confirm is framed in blue under its red head

Settings › Agents with ?confirm=revoke: the inline "Revoke rhea-scout?" panel has a red danger head inside a blue rounded border, which reads as a focus ring, and its rounded corners sit on the list card's edges so it looks pasted on. GitHub frames a danger confirm in red, flush with its list.

Done when: an inline danger confirm is framed as danger and sits flush in its list.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-14, design-system: the blue frame was the focus ring of the confirm, which is focused on load. Like a flash, it now draws none; its head is square when flush. Landed at acc5b9f9a. Frames are in review/confirm/.
