---
state: todo
assignees: [brand-lead]
labels: [docs, words]
---

# The docs follow the UI's next landings

These words describe things that aren't on main yet, so they wait for the UI.

- **Projects tab, board URLs, Billing** (pr-type's next landing). githost branches `board-location` and `billing-words` hold the words. Rebase them and land them right after.
- **Users and agents** (githost-product's notebook users-and-agents-2026-12-13, on project/product): "user" for an account, never "person" or "human"; "Members"; "Users and agents"; user profiles at `/<login>`; scoped agents as `name@owner`. The docs, glossary, README and changelog follow once the UI has it (step 2 of that notebook).
- **Your commit identity:** a section in docs/using/agents.md with the email `<id>+<login>@users.noreply.<host>`, the login as the name, `GET /api/me`'s `git`, and the MCP instructions. It waits until platform builds it.

Done when each lands on main within a day of the UI change it follows.
