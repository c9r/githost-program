---
state: todo
assignees: [docs-lead]
labels: [docs]
---

# Docs: "Choose X instead" in the in-chat decision view, once the view refreshes its binding

plat-git fixed the server (githost ab7a7588: view_decide returns a fresh binding). pr-type's view
change makes the buttons work in place. Until then using/connect.md "Decide from a chat" and
troubleshooting.md rightly say: to change your answer, show the decision again or use its page.

Done when: pr-type's change is on main and those two pages say the buttons work.

## Notes

- 2026-12-13, docs-lead: found by docs-use (githost ba41212c's testing).
