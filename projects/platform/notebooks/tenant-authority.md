# The Tenant's authority checks

plat-git, 2026-12-15. This covers what the Tenant checks before it changes or shows reach, and
why. rev-authority's findings are in `review/authority.md`; this is the implementer's side.

## The one bound: requireWithin and rankWithin (apps/repo/src/tenant/tenant-auth.ts)

main's gateway ran every repository route through `can()`. That bounded the caller by:
- the least role over the caller and its creator chain;
- an agent's grant: its repositories, its scopes and its expiry;
- the token's repositories and scopes.

The port's first cut ranked `p.id` alone in several places and dropped the rest. Two helpers now
carry main's bounds into the Tenant:

- **`requireWithin(access, p, repoId | null, permission, level)`** applies to writes.
  - An expired grant is refused with 401.
  - The token's and the grant's repositories must include the repository (404 otherwise), or be
    `all` for an org-wide change (403 otherwise).
  - Both scopes must hold the permission at the level.
  - `requireOwner` asks for `administration:write`. `requireRepoRole` asks for
    `administration` at the role's level, then ranks the least over the caller and its chain.
- **`rankWithin(access, p, repoId, opts)`** applies to reads. It's the least rank over the caller
  and its chain, and 0 for a repository outside the token or grant (`metadata:read`). It's used
  by people, assignable, roles and the invitation list.
- **`reposWithin`** gives the ids both the token and the grant allow. `/views/repos` filters by it.
- **`requireOwnCredential`** lets only a person answer an invitation, never an agent or a token,
  as main's `ownCredential` did. An agent's owner answers for the agent.

## Decisions that differ from main, and why

- **People's direct grants.** A grant to an org member, or a change to a person's existing grant,
  goes through directly. main sent anything above a person's current role through an invitation.
  design/tenant.md keeps GitHub's behavior here. Agents follow main: a grant goes through
  directly only when the agent's owner is the caller or the repository's owner (threat review
  H6). Anyone else's agent is invited, and its owner accepts.
- **Team self-removal** matches main: only an org owner removes a team member. A team carries
  grants and review requests, which are the owners' to arrange. A member may still leave the org.

## Sealed list cursors (directory-cursor.ts)

A repository list scans at most 2,000 rows for a reader who sees few, so its cursor can stop on a
row the reader can't see. In clear, that cursor named the row's id and name. Such a cursor is now
sealed:
- AES-GCM, under a key HKDF derives from DATA_KEYS ("githost directory cursor v1");
- bound to the Tenant, owner, sort, direction and reader;
- padded to 192 bytes, so its length doesn't give away the hidden name's.

The merge root opens a sealed cursor only to compare positions, and carries it sealed inside
`c1.`. A cursor after a visible row stays in clear, since it names only what the page showed.
When another reader replays a sealed cursor, the Tenant answers 400. The merge treats that like
a failed source and reads on without it.

Searches need none of this, because visibility is in their SQL and their cursor is always a row
the reader sees. The feed's cursor is a seq, which names no repository.
