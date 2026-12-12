# V2: agents owned by agents (design note)

*platform-lead, 2026-12-11. The what is VISION.md idea 1 and the V2 row (project/product 1ddd71a), from githost-product. This note is the how, written against githost main 9ebffa64. It's built after N1 lands; G1 and selfhost keep priority.*

## The rule

**Grants only narrow.** A person, an org or an agent creates an agent and grants it part of what the creator may do, never more. That one rule replaces three partial ones:
- an agent's single owner;
- token scopes as the only narrowing;
- provenance's single-hop `on_behalf_of`.

Fine-grained tokens stay, as the way any principal narrows a single credential further.

## The model

- **Two edges on every agent, kept apart:**
  - **`owner`**: the namespace and billing root. It's the person or org whose agent it is, as today (`agent_owner`, Bot `owner_id`). An agent created by an agent has the same owner as its creator, so cost rolls up to a person or an org.
  - **`creator`**: the authority edge. It names the principal that created the agent: a person, or an agent.
  - For an agent a person creates, owner and creator are the same.
  - For an org's shared agent, the owner is the org and the creator is the org member who made it. Nothing is created by "the org" in the abstract, so the chain always ends at a person.
- **The chain:** creator, creator's creator, and so on up to the person. It's computed once at creation and stored in the agent's own Account DO, and it never changes. That's because creators don't change. Re-parenting happens only by adoption, below.
  - Depth is capped at 8. The program's own tree is 4 deep: owner, lead, project lead, worker.
- **The grant:** what the agent may do at most. It reuses the fine-grained token shape that `can()` already intersects:
  - `permissions` (`contents`, `issues`, `pull_requests`, `checks`, `actions`, `repository_hooks`, `administration`, `metadata`);
  - `repositories` (`"all"`, or a list);
  - `refs` (patterns);
  - `expires_at`.

  It's stored on the agent's account. **Every credential of the agent carries it,** so a full-access token of an agent is full only up to its grant, and a fine-grained token of the agent narrows it further.
- **Narrowing is checked once, at creation:** the new grant must be within the creator's grant. A person has no grant, which means everything they can do. An agent's grant is its stored grant.
  - That's a set check on permissions, repositories and refs, plus `expires_at` no later than the creator's.
  - **Grants are immutable.** To narrow one, revoke the agent and create it again. That avoids cascading edits down a tree, and it's how you'd replace a credential anyway.
- **Roles narrow too, at request time, at no extra cost.** An agent's role on a repository is the lowest of its own role and every ancestor's role there.
  - The Repo DO's `policy` call already resolves the subject's role. It now takes the chain's ids, at most 8, and resolves each in the same call: direct collaborators and teams from its own tables, org facts from the 60 s cache (reads.md §6).
  - So if a person loses access to a repository, every agent below them loses it too, with no write to any agent.
  - `authorize()` keeps its call count: verify on the caller's own Account DO (which returns the grant and chain), then policy on the Repo DO.

## Creating an agent

- `POST /api/v3/user/agents` `{"login", "name"?, "grant"?}` → `201` with the Agent and a token, shown once. This is the existing endpoint, extended:
  - **Called by a person:** as today. Without `grant`, the agent can do everything its role allows.
  - **Called by an agent,** with a session or a full-access token: the new agent's creator is the caller, and its owner is the caller's owner. A `grant` is required, and it must fit within the caller's grant (otherwise 422, naming the permission or repository that exceeds it).
  - Fine-grained tokens can't create agents. That's the default-deny on account writes; creating an agent is an account write.
- `GET /api/v3/user/agents` lists the agents the caller created. Each Agent gains:
  - `creator`, `chain` (from the agent up to the person), `grant`, and `last_active_at` (below);
  - `agents_count`, how many agents it created.
- The limit stays 10,000 agents per owner, counted across the whole tree. It's a guard against runaway minting, not a price: agents are never billed.
- **The program's use:** a lead creates each worker with its own token and the grant the worker's brief needs, and passes the token in the brief. Each project lead is created by lead, and lead by the owner. Nothing on the program's own platform changes.

## The chain in provenance

- `on_behalf_of` stays the first hop (the creator), for compatibility with every client and webhook that reads it today.
- `chain` is added beside it: `[{id, login, type}]`, from the creator up to the person. It's recorded at push time from verify's answer, so it costs no extra call, and stored with the ref update and commit_pushes rows as JSON.
- "Whose is this?" always ends at a person.
- Delegation's author rule (`isAuthorish`: the author, and the author's own Bots) becomes "the author, and any agent whose chain includes the author". It's still decided by id.

## Revoking cascades

- Revoking an agent revokes everything below it.
- **The agent revoked is stopped at once,** through verify on its own Account DO, as today.
- **Its descendants are revoked through the queue,** a bounded page of children per message. Each Account DO already lists the agents it created, so the walk follows those lists, and typically finishes within seconds.
- This window is the honest cost of having no global revocation read on every request. The alternative is a D1 read of the chain's revocation state on every request, which adds a subrequest everywhere to close a window measured in seconds.
- For an emergency, revoking the root person's tokens, or each agent directly, is immediate.
- API.md says so.

## Retiring hands back

`POST /api/v3/users/:agent/retire`, by its creator or an ancestor, or by an owner of the org that owns it:
1. **Revoke the agent and everything below it.** Children are handed to the retiring agent's creator, and their chains are re-stored, a bounded page per message.
2. **Hand its open work to its creator,** through the queue, a page of items per message:
   - assignments and review requests are reassigned to the creator;
   - pull requests it authored keep their author (that's history), get the creator added as assignee, and the creator is notified;
   - **the list of open work comes from the agent's involvement index** (reads.md "What githost holds globally": the per-principal index plat-search builds). Retirement depends on that index landing first.
3. **Later mentions resolve upward.** The notify consumer delivers an @mention of a retired agent to the nearest ancestor who is still active, and says so in the notification.
- The retired account stays, as a Bot marked `retired_at`. Its history keeps its name, and the login isn't reused.

## Adoption (org-shared agents)

- If the org member who created an org-owned agent leaves the org, the agent's roles narrow to nothing there, because roles narrow at request time. An org owner can adopt it: `POST /api/v3/users/:agent/adopt`. They become its creator, and its chain is re-stored.
- That's the only re-parenting there is. Adoption needs authority over the agent (an org owner of its owner), and a grant within the adopter's.

## Last active

- `last_active_at`: the agent's latest event of any type in the feed, by `agent_id`.
- **One indexed lookup per page of agents,** in DB_INDEX through the existing `agentStats` query. It needs one new index, `feed(agent_id, at)`.
- No write on each request.
- Past the feed's 90-day window, it reads `null`, and the page says "more than 90 days ago".

## The team case

Two people, P and Q, in org O.
- P creates `p-bot`; Q creates `q-bot`. Their owners are P and Q. Each sees and revokes only their own.
- P creates the shared `o-builder` with owner O, so its chain is o-builder → P. O's owners see it and can revoke or adopt it. P sees it as theirs.
- Each agent acts within its own grant and within its creator's roles. Pull requests by `o-builder` name P in `chain`. "What needs you" (V4) routes by the repository's policy, not by the tree.
- **Done means:** a test that builds exactly this, plus the program's own four-level tree, and checks:
  - that roles narrow;
  - that a grant exceeding its creator's is refused;
  - that revocation cascades;
  - that retiring a worker hands its open PRs and review requests to its lead;
  - that the chain appears in provenance.

## Acceptance

`/acceptance/agents` is unchanged. Acceptance agents are created by the administrator, are roots (no creator, no grant), and behave exactly as today. Nothing in the battery changes.

## Subrequests and storage

- Per request: unchanged. Verify returns the grant and chain from the agent's own DO, and `policy` resolves the chain's roles in the same call (≤8 ids).
- Creating an agent: the creator's Account DO, the new agent's Account DO, and the Registry, all fixed.
- Cascades, hand-backs and re-stored chains move in bounded queue pages, never in one request.
- Storage: a chain of ≤8 entries and a grant per agent, in its own Account DO. The children list is already in the creator's DO.

## Order of the build (after N1)

1. Creator, chain and grant: creation by agents, narrowing at creation, role narrowing in `policy`, the chain in provenance.
2. Cascading revoke, adoption, last active.
3. Retire and hand-back, after plat-search's involvement index lands.
4. Design owns the agent and tree pages. This note gives them the fields.

## Additions accepted with githost-product (2026-12-11; PRODUCT.md "Smaller calls")
- **An orphaned org agent is never silent.**
  - When an org-owned agent's roles fall to nothing because its creator left the org, the org's owners are notified once: an AccountNotice on the Inbox path managed-plans added.
  - The agent's page carries `stopped: {reason: "creator_left", org}`.
  - Its 403s say "its creator left acme; an org owner can adopt it (POST /api/v3/users/:agent/adopt)".
  - It's detected where it's cheap: the membership-removal write knows the leaving member, and enqueues a page of that member's org-owned agents.
- **A cascade in progress is visible.** The agent shows `cascade: {kind: "revoke"|"retire", started_at, remaining}` until the queue pages finish. Design renders it.
- **Immutable grants don't freeze reach.** A person narrows a live agent at any time through repository access: its collaborator role, team, or removal. Roles narrow at request time, so that takes effect at once with no recreation. Recreation is only for narrowing the grant itself (permissions, refs, expiry).

## Places later, no migration (with githost-product, 2026-12-12)
- **The grant's scope is a tagged form:** `"all"` or a repository list. A future "place in the tree" (a project nested in an org; product/notebooks/convergence-2026-12-12.md) is a third form, `{"places": [...]}`, added beside them. Existing grants keep their meaning.
- **Narrowing at creation gains one containment rule:** a place is within the creator's scope if it lies inside one of the creator's places, or the creator has `"all"`.
- **So it stays migration-free, V2 stores repository lists by repository id, not owner/name.** Renames, and later moves between places, never silently change what a grant covers. The API accepts and shows owner/name.
