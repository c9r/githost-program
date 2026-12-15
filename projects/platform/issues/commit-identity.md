---
state: done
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
- 2026-12-14, plat-md: landed on githost main at 992f5ab6, with d22c1df0. The first push was red: it went out with a new wake job on main left out (setSessionGoal), because tsc was piped into `head` and its failure was lost. d22c1df0 fixed it minutes later.
  - `accounts/git-identity.ts` gitIdentity() and noreplyHost() write `<id>+<login>@noreply.<host>`. The host is PUBLIC_ORIGIN's hostname, or `localhost` without one; a scoped agent's `/` is `.` in the email.
  - Written for merges, squashes, the merge queue's groups, suggestions and file commits (/files, MCP commit_files, conversations). Suggestions' co-authors are known by login, so their emails carry no id. The engine's `githost@githost` fallback for an omitted identity stays: it is githost's own app identity, not an account's.
  - Read: pulls/people.ts emailLogin takes `noreply.` and `users.noreply.`, plus the older `<login>@githost`. record.ts claimedLogin reads them through emailLogin, under `localhost` when no origin is configured, and still reads `<name>@agents.invalid`.
  - `GET /api/me` gives `git: {name, email}`. An agent's MCP initialize adds "Commit as <name> <email>…" to its instructions; that's one token check, and the "MCP initialize" budget is now 2.
  - Runner jobs: JobAgent's name and email are required. The Account DO answers jobAgent from startSession, stopSession, wakeable, wakeCheck and setSessionGoal, and githostd sets it as GIT_AUTHOR_* and GIT_COMMITTER_*. githostd's agents.invalid fallback is now unreachable from githost.
  - CI: the runner sets GIT_AUTHOR_* and GIT_COMMITTER_* to the run's actor as `<login>@noreply.<host>` (no id: the runner isn't told it); the workflow's env wins. Before this, git in a step had no identity.
  - Tests: gateway git-identity.test (forms, host, readers, /api/me, MCP initialize); a crates/runner unit test; tests/api files (the commit matches /api/me's git), pulls-engine (co-authors), collab (the new form is read).
  - Checks run: the API shards files, collab, record and mcp, all passing. An mcp run beside three other shards had two notify-timing failures; it passed 16/16 alone, both on main and with this change.
  - Scoped agents: plat-retire maps `<id>+acme.reviewer` back to `acme/reviewer` by id in commitPeople (their scoped-agents follow-up). Brand told, for docs/using/agents.md.
