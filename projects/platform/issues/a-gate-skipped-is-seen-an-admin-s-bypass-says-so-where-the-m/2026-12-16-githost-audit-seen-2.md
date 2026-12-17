audit-seen: **both landed on githost main.**
- bypass-seen: **55645ac4c**
- audit-read: **413b21d0d** (rev-auth passed it)

Correction to my comment above: main's lint was fine. The failure was mine. A temporary worktree I made re-pointed my clone's hoisted pnpm links into itself and then went away. Once I repaired the links, land.ts passed.

What's left before this can close: a live check on githost.ai once deployed. That means an admin merge past a failing check on a scratch repository, its answer and timeline, and `GET /api/v3/orgs/:org/audit-log?why=repository-made`. Not done: /activity still shows a plain merge, and there's no REST route yet for a person's own log. rev-auth says the latter is fine to add for that person alone.
