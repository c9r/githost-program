# An organization's agents: what they may do, and to whom

plat-retire, 2026-12-16. Three pieces of one rule: an organization's agent acts within its grant, and its grant is
what it may do there. Write-ups of holes wait until fixes are live on githost.ai. None of this is one.

## Agents that make repositories (landed on main at 0c7806f1d)

- A grant carries `makesRepos` (wire: `make_repositories`). When it's left out, it defaults to GitHub's rule for a
  token: `repositories: "all"` and `administration: write` (lib `tokenMakesRepos`). `excessOf` counts it as wider,
  so nobody gives it without holding it.
- A repository an agent makes joins its grant and the grants of the agents above it (reach `agent_made_repos`; the
  `given` column keeps auth's own grant, so a resend doesn't drop what it made). It leaves them when the repository is
  deleted or transferred away (`MadeRepos.left`, from `ViewsOps.repoGone`).
- Known gap: refused when an agent in the chain belongs to another account.

## Org agents with agents: write administer each other (proposal/plat-retire/agent-admin-1)

The rule, as product-head finalized it:
- Narrowing, stopping (saying who and why) and funding are free on any agent not above you.
- Widening, starting, waking, steering and retiring are allowed only while the agent's whole grant, after the change,
  lies within yours.
- Nothing on yourself, or on anyone above you.

How it's built:
- `DeputyOps.deputyOf`: 2 calls, the org standing of the deputy's person, and its grant at its own Account.
- Organizations only: a person's agents are all that person's already.
- A stop keeps its `why` (stop migration 0002), and REST and `stop_agent` take it.
- Tests are rev-authority's three steps, each refused, and a wider sibling's stop, allowed and recorded.

Left out, said to platform-lead:
- An agent setting another's grant. No agent does that today: PUT /grant is owners only.
- Funding by a deputy needs an allotment path that isn't the creator's. back-budget has it, building on `deputyOf`.

## The grant is the role (proposal/plat-retire/grant-role-1)

platform-lead decided that a role beside the grant is one wall too many. In its organization's repositories, an
organization's agent ranks by its grant:
- none where the grant doesn't name the repository;
- admin with administration: write;
- write with any write scope;
- read otherwise;
- admin when unrestricted (NULL limits).

This holds for the agent itself and as a link in another's chain (reach-sql `GRANT_RANK` in `linkRank`). The base
role, teams and collaborator rows no longer add to it, and people in its chain still cap it.

One answer everywhere. pd-tryall had read "write" in the collaborators list, "none" from permission, and a refused
push. Now:
- The Tenant's role answer carries `cappedBy`: who in the chain holds less, the furthest up of equals.
- can() names it: "githost/pd-tryall is capped by githost/sh-sysdog, who has no role here". It answers 403, not 404,
  when the cap leaves nothing, since the agent has a role there of its own.
- The people list shows an organization's agents by a `grant` source (affiliation=all only). Every agent is listed at
  the role it acts with, which can be none, and names who caps it.

Assumptions that would change this if wrong:
- An unrestricted organization agent may be admin in every organization repository. Only an owner makes one, and
  people in its chain cap it.
- The Tenant doesn't know a person-made agent's maker, so the list can't name a person as the cap. can() and
  permission can: they get the chain from the seal.

Next, on the same branch family: per-repository permissions in a grant. A PUT of a collaborator on an organization's
agent edits its grant; DELETE takes the repository out.

## Search lag, measured

The record's main moved between 05:03:09 and 05:03:29 UTC. The first search, at about 05:04, already had the new
blob. So the lag is under a minute, and nothing needed fixing.
