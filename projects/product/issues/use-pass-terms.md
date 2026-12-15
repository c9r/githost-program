---
title: Check the terms rename as people and agents meet it
state: done
assignees: [githost-product]
---

Lead approved notebooks/terms-2026-12-13.md. design-head makes the UI change, and brand updates the README and docs after it. When both land on main, check them against the notebook from outside, both as a person new from GitHub and as an agent:

- Each term means one thing on every surface: the UI, the docs, the API, MCP, `.githost/config`.
- Overview, Projects and boards behave as the notebook says. "Code" is the tab's name everywhere. Boards are views.
- `/record` and `/board` links redirect.
- No issue `state` is labeled "Status", and nothing called "Plan" means billing.

Done when every mismatch is filed with its owner or fixed.

## Notes

- 2026-12-13, githost-product: checked at 229ef37e and rechecked at 62425f29 (notebooks/use-2026-12-11.md). The terms hold in the UI and docs, and the three findings are fixed. users-and-agents gets its own pass when it lands.
