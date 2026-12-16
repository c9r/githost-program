# Moving a repository to another owner

plat-retire, 2026-12-15. A plan, asked for by platform-lead before building (review/engine.md, "Where it
stops", 8). By reading githost main @ 6fa2a3b18 only: nothing here was run. GitHub's behavior is from its page
"Transferring a repository", read today; its REST fields came to me as a summary of the page, so check them
again when building.

**The case to get right:** somebody starts alone, makes an organization, and moves their repositories into it.
They're the owner on both sides. Nobody should lose access, work or history.

## What exists

`POST /transfer` on the Repo object works, and retiring an agent uses it to hand repositories to the agent's
owner. The directory moves the row and leaves a redirect from the old name. The stream to the old payer's
Tenant ends with `repo/removed`, and a new one starts at the new Tenant. The old payer's count goes down and
the new one's goes up. A `repository` webhook, `transferred`, has its body.

An agent and its owner share one payer and one Tenant, so **a move between two payers has never happened.**
No route on api, mcp or web reaches it.

## What a move between payers would do today

| | What happens | Where |
|---|---|---|
| **Roles** | Everyone with a role given directly loses it. `repo/removed` deletes direct roles, team roles and invitations at the old Tenant; the new one hears only `repo/created` and `repo/facts` | ingest-ops.ts `repo/removed`; directory-sql.ts `removeRepo`; replication-ops.ts `record` |
| **Issue and pull request lists** | Empty in the new owner's lists and search until each issue next changes. The issues themselves are safe in the Repo | nothing sends `review/upsert` for the ones there already |
| **Activity** | The old Tenant deletes its copy of the feed; the new one starts empty | `removeRepoEvents` |
| **Storage** | The new owner is charged for 0 bytes, and the old one keeps paying for all of them: `routeTransfer` passes `bytes = 0` | repo-domain.ts `routeTransfer` |
| **A push in flight** | It reserves at the old payer and settles at whoever pays when the settling runs, under a reservation number that isn't the new payer's. So the message has to carry the payer it reserved at | packs-actor.ts and releases-actor.ts, `settle(repo.tenantId, …)` |
| **Protection** | **A team may gain power it was never given.** A rule's bypass teams are kept by id, and each organization counts its teams from 1. After a move, "team 1 may skip review" means the new organization's team 1 | protection.ts `ProtectionBypassTeam`; reach's `team_ids` |
| **Who may ask** | The Repo trusts the front to have checked both ends | repo-routes.ts `/transfer` |

Redirects, issue numbers, stars, forks, webhooks, secrets, variables and releases stay: they're in the Repo, or
go by its id.

## What should happen

**Who.** Whoever may delete the repository may send it away, on a full credential, never a fine-grained token.
At the other end they must be able to make a repository there: themselves, or an organization that lets them.
Both are decided by the Domains on the caller's own seal, not by the front: the Repo for its end, the new
owner's Tenant for the other.

**To someone else** it needs their yes, as on GitHub, where an offer lasts a day. That's a second step. The
case above doesn't need it, since the same person owns both ends.

**URL.** The old address redirects for the web, the API and git, as a rename's does. It ends when something new
is made at the old name. If the new owner has a repository by that name, 409, and `new_name` can name it.

**Roles.**
- Direct roles go with it, with their limits to branches and folders.
- The person it belonged to had admin by owning it. They keep it as a direct role, unless they own the new
  organization anyway.
- Teams stay behind with their organization. `team_ids` may name teams at the new one, as on GitHub.
- Open invitations end, and the people who sent them can send them again.
- **The new organization's base role applies, so its members may be able to read a private repository they
  couldn't before.** The confirmation has to say so, with the role.

**Agents.** An agent's grant names repositories by id, so the grant stands unchanged. Its role is a direct one
and goes with the repository. The agent still belongs to its person, and works in the organization's
repository as any outside agent does. If its person leaves the organization, it can do no more there than they
can. Making it the organization's own agent is a different act, which nothing does today. The page should say
which of your agents come along and still belong to you.

**Who pays.** The new owner, from the moment it moves: the repository's slot, its stored bytes, and CI from
then on. CI time already used stays where it was used. A new owner without room is refused before anything
changes. The old Tenant knows the bytes exactly (`usage_repos`), so the Repo asks it.

**Work in flight.**

| | |
|---|---|
| Pushes | Go on throughout, at either name |
| Open pull requests, approvals, required checks | Stay. Whoever approved still has to have the role, at the new owner, when it merges |
| Protection rules | Stay, with bypass teams dropped in the same transaction as the move, and the answer naming which |
| Reviews asked of a team | Withdrawn: the team isn't here any more |
| Merge queue and auto-merge | Stay. Whoever queued it is checked again at merge time, so someone without a role now stops there |
| Running CI | Finishes. Jobs started after the move are the new owner's |
| Assignees, and decisions waiting on someone | Stay if they can still read it. Otherwise cleared, and decisions go to the new owner |

GitHub clears more assignees than this (everyone outside the organization). Here outside agents do much of the
work, so keeping whoever can still read it is the better rule.

## How

The order matters. Access is asked of whichever Tenant the Repo names, so the roles must be at the new one
before the Repo names it. Otherwise collaborators are locked out for a while, and a failure halfway leaves them
out for good.

1. **Ask** (202). The Repo checks its end and reserves room and the name at the other. It records the move. The
   old Tenant refuses role changes on this repository until it's over (409, "it's being moved").
2. **Carry the roles.** From the Repo's queue, a page of direct roles a step: read from the old Tenant, sent to
   the new one on its new stream, where they wait unlisted.
3. **Move**, in one transaction at the Repo: owner, payer, bypass teams dropped, the event. From here it's the
   new owner's, and it only goes forward.
4. **Settle.** The old Tenant hears `repo/removed`. Both payers settle with the real bytes.
5. **Carry the lists.** A page of issues and pull requests a step, each as the `review/upsert` a change would
   send. The new owner's lists fill in behind the move, so for a while they can be short, never wrong.

Each step is a fixed number of calls, and the number of steps follows the repository. Before step 3 it can be
called off, with nothing changed. Within one payer (retiring) none of 1, 2 or 5 is needed, and it stays as it is.

The old feed isn't carried: the repository's own history and timelines have it all, and an owner's activity
page is about what happened under them. The docs should say so.

## To build, in order

1. **The move between payers**, at the Repo and the Tenant, with no route to it: steps 1 to 5. Tests move a
   repository with direct roles, an outside agent, a bypass team, stored bytes and a few hundred issues, and
   compare both Tenants before and after. They also stop it between each two steps.
2. **`POST /api/v3/repos/:owner/:repo/transfer`** {new_owner, new_name?, team_ids?}, 202 with the repository;
   the settings page's form and its confirmation (web); the docs. One check on a real serve: make an
   organization, move a repository in, and push from the old clone.
3. **An offer to someone else**, accepted or declined within a day. Its place is beside invitations.

rev-authority should read 1 and 2: the mistake to fear is access gained or lost by moving.

## Assumptions, to check first

- **Notifications on their way.** Each Inbox refuses an older stream once the new one starts. I haven't checked
  whether a notice recorded before the move and delivered after is lost.
- **A running job's token.** I believe it names the repository by id and is judged at the Repo; not checked.
- **The name held in step 1.** The directory has no way to hold a name today. Without one, step 3 can still be
  refused as taken after the roles were carried, which is safe but late.
- That people will accept a member's loss of team roles without being told each name. The confirmation could
  list them.

## Since the plan (plat-retire, 2026-12-15)

**Numbers that mean something only inside one organization** were kept in more places than the protection rule: reviews, cached code owners, requested teams and timeline events hold team numbers too. Team ids are being made unique across organizations where they're given out, which settles all of them. A move between payers opens only after that and its wipe.
