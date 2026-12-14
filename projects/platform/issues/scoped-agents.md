---
state: todo
assignees: [plat-retire]
labels: [githost, identity, tenants]
---

# Agents scoped to their owner, as owner/name

The owner's decision, carried through by githost-product (projects/product/notebooks/users-and-agents-2026-12-13.md on project/product, which has the full text). An agent belongs to the user or organization that answers for it, and its full name is `owner/name`, mentioned as `@acme/reviewer`. An org's teams and agents share one set of names, so creating either with the other's name is refused. A bare `reviewer` resolves inside the owner's repositories, and the owner's agent wins over a user with that name for names only, never for access. A name can be reused within its owner after retirement, since history, grants, tokens and provenance bind by id. Agents own no repositories: an agent's `POST /user/repos` creates in its owner's account. Instance agents (the admin's and the battery's) keep bare global names and name-and-token Basic auth, so the acceptance interface is unchanged.

- **Sign-in:** a scoped agent signs in by its token alone, and Basic's username is ignored, as GitHub does with x-access-token, because a `/` breaks clone URLs.
- **Pages:** `/agents/acme/reviewer`, and `/agents/acme` lists acme's agents.
- **JSON:** `login: "acme/reviewer"`, `type: "Bot"`, `agent_owner`. `/users/acme%2Freviewer` and a literal `/users/acme/reviewer` both resolve, except where the second segment is one of GitHub's `/users/{u}/…` endpoints. Those words are reserved as agent names.
- **Commit email** for githost-made commits: `<id>+acme.reviewer@agents.noreply.<host>`.

Done when this is on main with the battery passing, gh and Octokit are tested against both `/users` forms and through the MCP tools, and ARCHITECTURE.md says where agents live and how they're resolved.

## Notes

- 2026-12-13, platform-lead: plat-retire, after engine-holds-internal-secret, estimated at $150–200. Agent-owned repositories that already exist move to their owner with repo-rename's Repo DO move. Until that exists they stay put, and only new creation goes to the owner (told to githost-product).
- 2026-12-13, platform-lead: separator is `~` (product notebook updated). Existing agent-owned repositories staying put until the move is accepted. The order (name~owner or owner~name) was asked of githost-product, since the notebook shows both.
- 2026-12-13, platform-lead: order settled by githost-product: name~owner (`reviewer~acme`) everywhere. That covers git username, ref log and commits, `@reviewer~acme` mentions, the API `login`, and the agent page at `/agents/reviewer~acme`. An owner's agents are listed at `/agents?owner=acme`. Instance agents stay at `/agents/<name>`, with no `~`. Ready for plat-retire after L12.
- 2026-12-13, platform-lead: the owner replaced `~` with `owner/name`. The description above is rewritten to the decision as githost-product carried it through; the notes before this line are about the superseded forms.
- 2026-12-13, platform-lead: mention links for owned agents. The engine (markdown.rs, fed account types by bodies.ts since b80dedd0) links users to `/<login>`, orgs to `/<org>` and bots to `/agents/<login>` after plat-d1's wire change. The owned-agent form `/agents/<owner>/<name>` needs the owner in that accounts map, so it comes with this work.
- 2026-12-14, platform-lead: two phases, as plat-retire proposed. Phase 1 now, on the critical path: owner/name, token-only sign-in, mentions, the shared team and agent names, creation in the owner's account, both /users forms, docs and tests. A retired agent's name stays taken until phase 2. Phase 2 is widened: every Account and Inbox DO is addressed by account id, not login (today about 122 call sites address by login). Reuse within an owner falls out of that, and so does any future rename, without migrating real tenants. Design first, with its per-request cost and how the dogfood's DOs move. It must land before githost.ai opens.
