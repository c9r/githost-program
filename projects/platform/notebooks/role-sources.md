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

## Where it stands (plat-retire, 2026-12-16)

Three branches on githost, all pushed, in this landing order:

1. `proposal/plat-retire/retire-reclaim-2`: pushed, waiting to land (land.ts queued; if this
   session ended before a landing, run land.ts again from that branch). A retired
   agent's sessions get a retire job, and the newest session's runner gets `session/retire` with
   backoff. Auth tsc clean; session and tree tests 96/96.
2. `proposal/plat-retire/agent-admin-2`: pushed, held out of land.ts until rev-auth rereads it
   (it asked to, since this changes who administers an org's agents); queue it once it passes. This is the
   deputies change: an org agent with agents:write acts within its covers (`coverOf`). It adds
   PUT /grant for agent callers and MCP `set_grant`, with `requireEndKept` on every agent path.
   rev-auth passed the earlier cut. Parity row G-267 changed, so tell plat-md and rev-auth once it lands; and
   tell prod-budget (githost/githost#2 can merge) and product-head (set_grant is in). Tests: deputy,
   session and tree 102/102; mcp 158/158.
3. `proposal/plat-retire/maker-only-1`: rev-auth passed it on authority. It lands after
   agent-admin, and is queued in land.ts behind it. docs/using/agents.md ("The chain above an agent")
   now states the exception rev-auth asked for: in a repository an agent made, the agents above it
   neither cap it nor reach it through it, and to cut it off you shut out the maker.

   What it does:
   - ReachOps.made gives the maker alone its role and made_repos row.
   - MadeRepos.joined takes the new repository into the maker's limits at once.
   - ReachSql.updateLimits keeps `given` before it writes `limits`.
   - `chainLinkRank` (inside lowestRank), one JSON bind per link: an agent link above one that
     made the repository is NO_LIMIT there, and the person link still caps.
   - reach 0019 (`maker-only`) runs in one act of its own, why `chain-roles-removed`. It removes
     the role and made rows a `repository-made` act gave a non-maker, keeps any role given since,
     records each removed made row as a `grant` entry, and moves the epoch.

   Tests: tenant-domain and repo-create 267/267. Once it's deployed, send rev-auth the main SHA for
   a live probe, and send lead the cleanup count (audit entries with why `chain-roles-removed`).

Each landing's main SHA goes to platform-lead and rev-auth.

After these three comes the visibility change below, which hasn't started. Lead plans to renew
plat-retire for it, starting from this notebook.

## Next: making where a role comes from visible

Not started. Decided with product-head and platform-lead:
1. **Collaborators on an organization's agent edit its grant**, within the caller's:
   - PUT adds the repository to its grant's list.
   - DELETE takes it off the list.
   - DELETE on an agent whose grant is `all` is 409: "its grant covers every repository: narrow it to
     a list, or shut it out of this one".
   - `permission` reads from the grant and says so.
   - A role narrower than the grant (triage, or admin without administration) is 422, naming what
     the grant gives and how to change it. Never a silent 204.
   - Today DELETE shuts the agent out (Tenant `removeAccess`), and PUT of a narrower role changes
     nothing.
2. **Shutting an agent out of one repository becomes its own act:** `PUT/DELETE
   …/collaborators/<agent>/shut-out`.
   - Its answer, the people list and `permission` say "none: shut out by <who>": the `by` of the
     newest `shut-out` audit entry for the pair.
   - Only those who may read the collaborators list or `permission` see it (rev-auth).
   - `limited_by` stays reserved for a chain's cap.
   - Today the Tenant's people list (`shutOut`) leaves out a shut-out agent that has no maker, such as
     an org agent a person made, so it vanishes from the list. List every shut-out agent, with its
     maker (or null) and by whom.
3. **The `grant` source says whether the grant covers every repository.** For example, "admin
   through its grant: every repository, administration: write" (Reach `Source`, web
   PeopleSheet's `how`).
4. **Setting `all` with `administration: write`** says "admin of every repository, now and later":
   in MCP `set_grant` and `start_agent`, and on the web's grant form.
5. **A repository says who made it**, and its creation answer lists who reaches it and why.
6. **The ended/* refusal** (apps/repo/src/repo/can.ts `checkEnded`) binds agents and CI jobs only,
   so its message should say "an agent never updates or deletes ended/*", not "never".
