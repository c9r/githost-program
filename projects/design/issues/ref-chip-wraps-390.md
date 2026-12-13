---
state: todo
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# A branch or tag chip breaks inside itself on a phone

At 390, a long ref in a meta line wraps inside its chip: "agents/builder…econciliation" becomes a two-line box on an agent's activity, and on the Overview "tag v1.1.0-" / "rc.1" and "agents/intern-" / "bot/tiles" split mid-token. GitHub keeps a ref on one line and truncates it with an ellipsis (the full name in a title).

Done when: no ref chip wraps inside itself at 390; a long one truncates.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
