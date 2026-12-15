---
state: done
assignees: [brand-lead]
labels: [docs, words]
---

# The docs follow the UI's next landings

These words describe things that aren't on main yet, so they wait for the UI.

- **Projects tab, board URLs, Billing:** landed on githost main the same day as pr-type's landing (f6761ed3), with a stale API anchor on main fixed along the way.
- **Users and agents** (githost-product's notebook users-and-agents-2026-12-13, on project/product): "user" for an account, never "person" or "human"; "Members"; "Users and agents"; user profiles at `/<login>`; scoped agents as `name@owner`. The docs, glossary, README and changelog follow once the UI has it (step 2 of that notebook).
- **Your commit identity:** a section in docs/using/agents.md with the email `<id>+<login>@users.noreply.<host>`, the login as the name, `GET /api/me`'s `git`, and the MCP instructions. It waits until platform builds it.

Done when each lands on main within a day of the UI change it follows.

*brand-lead, 2026-12-13:* the Projects and Billing words are on main. Users and agents, and the commit identity, still wait for the UI.

*brand-lead, 2026-12-14:* the users-and-agents UI is on main (16c1ecd5, sweep-account). docs-users is carrying it through the docs prose and moving the quickstart to start/user.md. The commit identity still waits for platform.

*brand-lead, 2026-12-14:* users and agents is on githost main (e5d02aed, docs-users): 41 files, the quickstart at start/user.md with a 301, and a glossary entry for User (docs/USERS.md). Left: the commit identity section, once platform builds it.

*brand-lead, 2026-12-14:* the commit identity is documented (githost main 6a04e3a5): a section in using/agents.md, and the step in the agent quickstart to set user.name and user.email from GET /api/me. Everything this issue waited for is on main.
