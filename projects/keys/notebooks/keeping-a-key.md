# Keeping a key: what's built, and why it's this way

*keys-store, 2026-12-15. The design is [where-a-key-lives.md](where-a-key-lives.md). The code is `apps/repo/src/keys/`.*

## Where it stands

| Piece | Where | State |
|---|---|---|
| Save, change, give, take away, and the question a use asks | githost main, af30932c4 | reviewed, landed |
| The way in through api, a type for each refusal, versions | githost main, cb8bf089c | reviewed, landed |
| A stopped agent refused; revoke ends uses for good; the limited-token rule; who made each token; known services; what an agent holds | `proposal/keys-store/3` | with rev-authority; lands after stop-mark-1 |

Nothing asks for a real key yet. What has to be true first is in [STATUS.md](../STATUS.md).

**Next, in this order:** api passes on "which keys does this agent hold"; one agent's keys across repositories; the load
test; entries for githost's record of access; jobs; the record of use; an agent asking for a key; transfers; one person's
keys and uses.

## What a use asks

One object per repository (`r<repoId>`), so a busy deploy never queues behind sign-in or pushes. Each use reads the rows,
asks the Tenant that owns the repository (one call), which asks the agent's home (at most one more), then reads the rows
again, since they can change while it waits. Nothing is cached. Any missing answer is a refusal.

## Decisions that building it forced

**A key's object has to know who owns the repository, and when that last changed.** Each write from Repo carries the
repository's owner and its transfer count. A higher count ends every use. A lower one is refused (`repo-moved`), because
it's an old message arriving late. Repo's transfer tells the object, and its purge empties it.

**Every change names the version it was made from.** Otherwise a form left open could undo somebody's narrowing. The
second writer gets a 409 `key-changed`.

**Stopped and ended are different.**
- *Stopped:* uses are refused and the rows stay, so starting the agent is enough. Only the agent's own stop counts; the
  agents under a stopped lead carry on, as they do everywhere else.
- *Revoked or retired:* the agent's home keeps when (`agent_grants.ended_at`), and a use given at or before then never
  counts again, restored or not. The keys object isn't told, so **it can't write down the end of each use.** The record
  of the revoke has to say it.

**An agent's home notes every agent that was ever given a key** (`agent_keys`), before the use itself is written. If the
second write fails, the note is there for nothing, which is harmless. It's never cleared automatically.

## A limited token can't replace the token of an agent with a key

I first told rev-authority no rule was needed, because everyone who can get an agent a token can already start or direct
it. keys-lead found the way in I'd missed: `POST /tokens/replace` takes an organization owner's *limited* token, and that
token can't start or direct the agent. rev-authority then added the agents above: a lead's own token can start and direct
the agent below it.

So a limited token is refused when the agent, or any agent below it, has been given a key. A signed-in owner may still do
it. If the home can't answer, nothing is replaced. An agent whose chain isn't kept counts as below everyone.

**It rests on two facts, and fails if either changes:**
1. A use is answered only for a container on githost, so holding the agent's token isn't enough to use a key.
2. An agent's own token can't start, wake or re-goal its own session.

**What gets past it:** a key given in the same instant as the replace. The list of the agent's live tokens is what shows
that, which is why it's on both pages.

## Who made a token

auth kept `madeBy` and didn't show it, and kept nothing about how. `GET /tokens` now gives both: `madeBy`, and `madeWith`
(`signed-in`, `token`, `session`, `connector`). A token from before the column has null, which means "not recorded".
The same list holds ended tokens after the live ones, so a page has to leave those out.

## Services we recognize

`packages/lib/src/known-keys.ts`: Cloudflare, npm, GitHub, crates.io, PyPI. It fills in the form and gives an agent a
stand-in of the right shape. From each service's own documentation, except these, which I didn't find there: npm's `npm_`
prefix, and PyPI's `pypi-` and `__token__`. A wrong prefix only makes a stand-in look odd. GitHub's entry leaves out
GraphQL, because one address there does everything and "where it may go" would say nothing.

## Agreed and not built

- **Jobs** (with plat-actors): Repo writes `PUT /jobs/<repoId>-<jobId>` with the key numbers and an end time, and gets
  each key's name, id, shape and hosts back in one call. It removes the row when the job is over. A re-run is a new job
  id. The end time is a backstop: `JOB_LIMIT_MS` in the engine's `runner-start.ts`.
- **Transfers:** keys are removed unless the person sends them along, and the answer names what was removed. Workflow
  secrets do the same. When a retired agent's repositories go back to its owner, the keys stay and the uses end.
- **Each change to a key goes in githost's record of access,** in plat-mainfix's format (`audit-log.md`, project/platform).
  It has to be there before a real key is given: today a use taken away leaves no trace. Each *use* is a separate record,
  mine.

## To measure

Where one object gives out with 100 agents each in a burst like `npm install`. If it's too early: requests that arrive
while a question is in flight share the *next* question, never the one already asked, so a key taken away still holds
from the next request.
