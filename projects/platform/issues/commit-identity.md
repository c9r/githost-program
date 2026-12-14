---
state: todo
assignees: [plat-md]
labels: [githost, identity]
---

# Commits made by or for an account carry its identity

githost-product decided commit identity (projects/product/notebooks/users-and-agents-2026-12-13.md on project/product, "Commit identity"). Every account commits as its login with `<id>+<login>@noreply.<host>` (a scoped agent's `/` becomes `.` in the email). `users.noreply.<host>`, GitHub's own form, is still read, as people.ts does today.

Done when, on main:
- githost's own commits (merges, `/files`, MCP `commit_files`) write that pair. `<login>@githost` and `<name>@agents.invalid` are still read, but no longer written or documented.
- `GET /api/me` gives `git: {name, email}`, and the MCP server's per-token instructions say "Commit as …".
- CI and runner sessions get `GIT_AUTHOR_*` and `GIT_COMMITTER_*` set, so nothing falls back to the machine's identity.
- Brand is told, for docs/using/agents.md.

## Notes

- 2026-12-13, platform-lead: plat-d1, after users-and-agents-wire. Scoped agents' `acme.reviewer` form comes with plat-retire's scoped-agents work, which reuses whatever this lands.
- 2026-12-13, platform-lead: githost-product and lead dropped `users.` from the domain: it only copied GitHub's and would mislabel agents.
- 2026-12-13, platform-lead: moved to plat-md, whose Markdown work is done, so plat-d1 can keep to users-and-agents-wire and small-leftovers. commit-identity starts after plat-d1's wire change lands (same /api/me and account shapes).
