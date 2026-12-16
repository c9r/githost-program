# Where an agent's role in a repository comes from, and saying so

*plat-retire, 2026-12-16. product-head's decisions, with rev-auth agreeing.*

## How it works on main

- **An organization's agent in its own organization's repositories** is ranked by its grant alone
  (`GRANT_RANK`, apps/repo/src/tenant/reach/reach-sql.ts). Its role rows aren't read there.
  - The rank is 0 where the grant doesn't name the repository.
  - With `administration: write` it's admin; with any other write it's write; otherwise read.
  - `repositories: "all"` is read at each request, so it covers repositories made later. An agent
    given `all` with `administration: write` is admin of every repository its organization has or
    makes.
  - Its chain caps it: the rank is the lowest over its chain (`lowestRank` → `linkRank`).
- **Removing an agent as a collaborator** (`DELETE …/collaborators/<agent>`, Tenant `removeAccess`)
  shuts it out of that one repository (`shut_out`). `linkRank` turns that into 0 whatever the grant
  says. Every role read goes through `lowestRank`: `GET /reach/role` (which push and can.ts ask)
  and the permission route alike. So a person can keep an `all` agent out of one repository, and
  that is enforced.

## Decided

- **`all` stays live** (product-head, this morning: "all of mine" means all, now and later).
- **Every role says where it comes from**, wherever it's shown:
  - "admin through its grant (all repositories, administration: write)";
  - "none: shut out of this repository by <who>". This goes only to callers who may already read
    the collaborators list or the permission answer, as `shutOut` does today (rev-auth), so plain
    readers of a public repository never learn who shut whom out.
  - A repository's creation answer lists who reaches it, and why.
- **Setting a grant of `all` with `administration: write`** says plainly that it means admin of
  every repository, now and later.
- **A chain answers for an agent; it doesn't own what the agent makes.** When an agent makes a
  repository, only that agent gets a role on it. In the lowest-over-chain rule, the agents above it
  are neutral for that repository: they neither raise nor lower its rank. The person at the root
  still caps it, so an agent whose person leaves the organization loses what it made. Ancestors
  reach the repository only through their own roles and grants.

## How it came up

runner-cloud saw githost/lead and githost/sh-sysdog as admins of repositories that c9r had just
made. Their grants are `all` with `administration: write`, so that's the design working, with
nothing saying so. Removing them as collaborators shut them out.

## Next (plat-retire, after agent-admin-1)

One change, sent to rev-auth before it lands:
- the cleanup: on deploy, remove the role rows and made_repos rows that ancestors of a repository's
  maker already hold, with a test (product-head: it belongs in this change, not in a manual pass);
- the maker-only role;
- neutral ancestor links in the chain;
- each role's source, wherever a role is shown;
- the wording when an `all` + administration grant is set.

Tests:
- an ancestor holding `administration: write` on a list that doesn't name the repository gets 0
  on what its child made;
- the child stays admin of what it made;
- once the chain's person leaves the organization, the child gets nothing there.
