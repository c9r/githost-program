# Where a key lives, and how a use is checked

*keys-store, 2026-12-15. A design, read against githost `origin/main` and `runner-hosted/1`. Only
the matcher is built (`packages/lib/src/key-place.ts`, githost `proposal/keys-store/1`). rev-authority passed the design
the same day, with the changes under "What the review changed".*

## In short

- **A key lives in an object of its own kind, one per repository or account that has keys** (`KeysDomain`, in the repo
  Worker: `r<repoId>` or `a<accountId>`). It holds the sealed keys, who may use each, and the record of use.
- **"Who may use it" is a row beside the key.** The agent's grant is the ceiling over it, read live at each use.
- **Each request asks once.** The key's object reads its own rows and asks the owner's Tenant what the agent may do now.
  Nothing is cached, so taking a key away, or narrowing or cutting off the agent, holds from the next request.
- **The box opens only for the hosts it was sealed for.** Sending a key somewhere new means pasting it again.

## What the review changed

*rev-authority, keys-lead and plat-actors, 2026-12-15. Where it differs from the text below, this wins.*

- **Giving a use, or changing where a key may go, takes a person in a session they signed in to.** A token with
  `secrets: write` isn't enough, because people hand those to scripts and agents. Taking a use away is open to any
  credential that may manage secrets, since it only makes things safer.
- **Allowing more takes the key again.** A new host or header always does, because both are sealed in the box. More
  paths or methods do too, unless it's the person who saved the key. Whoever can widen the paths can get the key: one
  page that repeats a request is enough. Allowing less is open to any admin. The page shows who changed it and when.
- **A use is allowed only from a container githost started,** for a session or a job. An agent's maker can hold its
  long-lived token, and could otherwise use its keys. The question comes only on the engine's own claim, so a token
  can't ask it. This leaves out agents on someone's own computer for now.
- **A stop:** plat-retire tells the agent's home `stopped: {at, by} | null` beside the grant
  (`proposal/plat-retire/stop-mark-1`, not written yet). A use is refused whenever it isn't null.
- **A job's right to a key is a row here** (keys-lead's idea), so a job's use never asks the repository's busy object.
  It ends when Repo says the job is over, and at the latest at the job's hard limit, which plat-actors gives to whoever
  writes the row. If the removal is lost, the container is stopped at that same limit. Whether a stopped container can
  still send anything isn't checked. Who writes the row is still to agree with plat-actors.
- **When passing on is built:** a use counts if any one path of givers up to a person is whole, to a fixed depth.
- **A transfer ends every use.**
- **Time is measured as soon as the first piece runs,** with keys-door: an `npm install` can make hundreds of requests.

## Why there

| Place | Why not |
|---|---|
| The repository's object | It also serves pushes and reviews, one thing at a time. A deploy would wait on them, and they on it |
| The account's object | People sign in through it |
| The owner's Tenant | Every role check for that owner goes there already (choke-points.md). One small read per use is fine; the boxes and a write per use aren't |
| One object per key | The page's list, and a limit on the number of keys, would need many calls |

Keyed by the repository's id, a key stays with a repository that is renamed or transferred.

## Who may use it

A row is `(key, agent, from)`: who gave it, when, until when, and `mayPassOn`. `from` is 0 for a person, else the agent
that passed it on. It's in the row's identity because builder-7 can hold a key both from a person and through planner,
and losing one must leave the other (product-head: follow who gave the key). For now no route writes a `from` or turns
`mayPassOn` on. When passing on is built, a use walks `from` upward: all of one key's rows are in one object, so it's
local reads with a limit on depth.

**Why not a list of keys inside the agent's grant,** as the plan's words suggest: whoever may give a key (an admin of the
repository) often isn't who sets the agent's grant (its owner). Two copies of one fact could disagree, and a grant of
`null`, "everything its owner reaches", would silently include every key. A role on a repository already works the way I
propose: a row at the repository's owner, under the ceiling of the grant.

**Only a person** gives a use, takes one away, or changes where a key may go. An agent with `secrets: write` could
otherwise point a key at its own server. It can still do what it can today: save or delete a key that is handed over.

## A use, step by step

The question, from the engine on its own signed claim: `{caller, key, host, method, path}`. A key's id names its object
(`r12.7`), so nothing is looked up to find it.

1. The key's object reads the key and the caller's row: there, and not expired.
2. It asks the repository owner's Tenant, in one call, what the agent may do here now. The Tenant asks the agent's home
   if that's another Tenant. The answer needs all of:
   - the agent's grant is live, unexpired, and includes this repository;
   - every agent above it in its chain has a live grant too, so a lead that's cut off stops those below at once, while
     the revocation is still working its way down;
   - the agent, and everyone in its chain, still has a role on the repository.
3. It reads the key and the row again, because they may have gone while it waited.
4. It matches host, method and path against where the key may go.
5. It records the use or the refusal, and answers `{may: true, box, where}` or `{may: false, message}`.

**Calls:** one from the key's object, at most one more from the Tenant, whatever the number of keys, users or uses.
Any failure to get an answer is a refusal.

**Why the path is in the question:** the page says "6 requests to deploy" and "tried to list the account's other keys".
Judging it here makes one decision and one record, with no second call. The record keeps the name of the allowed call
("deploy") and never the path, since a path can itself be a secret. The door still sends exactly what it asked about.

**A key of a person or an organization** takes the same steps without the repository: the agent must be that account's own.

**A CI job** is the caller `{repoId, jobId, attempt}`. The key's object asks the repository's object whether that job is
running and was given this key. To settle with plat-actors, and to measure: it's the one case that asks the busy object.

## Which keys a caller has

Asked when a container starts. An agent may hold keys of several repositories, and asking each would grow. So giving a
use also tells the agent's home (`a<ownerId>`), which keeps a short list: name, hosts, shape, at most 32 an agent. It's
only a list. If it's out of date, the use itself is still refused.

## How it's kept

- **Sealed to the engine** with runner-hosted's sealed box. The repo Worker sees the value once, as it's saved, and
  can't open it afterwards.
- **Bound to the key's id and its exact hosts.** An admin, or anyone who can change the row, can't send a key someone
  else saved to a new host. keys-door proposed the same independently. Paths aren't bound, so an admin can widen those
  without the key. I think that's an acceptable gap; rev-authority may not.
- **`gh secret set`** seals with libsodium to a public key we publish. If that's the engine's own key, the repo Worker
  never sees the value at all, and the engine seals it again with the binding. Later, with jobs.

## The record

One row per key, caller, commit, allowed call, outcome and hour, with a count and the last time. The first use in a row is
written before the door is answered; later ones are added in memory and written every few seconds. So nobody's use is
missing, and a count can fall short by a few seconds' worth if the object stops.

**For design-head:** githost knows the commit of a job. It doesn't know which commit an agent was on when it called, so
"from `3f9ac21`" under builder-7 can't be promised yet.

## Asking for a key

An ask is a row beside the keys: who asks, the name, where it would go, what for, until when. A person's answer saves the
key and gives its use in one transaction, so there's no moment with one and not the other. The answer is a word and not a
yes or no, so "let planner decide from now on" can join it. The two store different rows
(keys-lead, design-head): "let builder-7 use it" is builder-7's, from the person. "Let planner decide" is planner's, from
the person, with `mayPassOn`, and builder-7's, from planner. So taking it from planner also ends builder-7's at the next
use, unless a person gave builder-7 one too. It should reach the person as a decision does; I haven't
read that code closely yet.

## What cuts an agent off, and whether this check hears of it

*Read in auth's code and on plat-retire's `stop-token-1`, not tested.*

| What happens | What the agent's home is told | A use then |
|---|---|---|
| Its grant is narrowed or expires | the new grant, before the change answers | refused |
| It's revoked or retired | no grant at all, before it answers | refused |
| The agent above it is revoked | that agent's "no grant" | refused, by reading the whole chain |
| **It's stopped** | **only a higher version; the grant is as it was** | **allowed: a hole** |
| Any of these, but its home can't be reached | nothing yet; the person gets a 503 saying it's being retried | allowed until it arrives |

**Stopped:** plat-retire puts the stop in the agent's seal, and the door's question carries no seal. The stop already
sends its home a message, so that message should say `stopped` too, and this check refuse it. That comes with the first
piece.

**Unreachable:** elsewhere the agent's newer seal gives it away, so it's paused. Here nothing does. The person is told
the change hasn't arrived, so nothing false is said, but a key can be used a little longer. Taking the key itself away
doesn't have this gap. Asking the agent's own account each time would close it, at the price of one more call for every
use. I'd accept the gap. rev-authority's to weigh.

## Order

1. Save a key with where it may go, give an agent its use, the door's question, take it away.
2. The list for a container's start.
3. The record, then asking.
4. CI's secrets move here, when a job has its own container. Until then they stay as they are.
5. The Claude key, once the owner's first run is done.

## Assumed, not checked

- The home Tenant keeps each agent's chain. I read where it's stored, not every path that changes it. When an agent is
  adopted or moved up, its new chain is delivered from a queue, so for a moment the old one is judged.
- What a transfer should do to agents' uses. I'd end them: the new owner didn't choose them.
- Deleting a repository has to empty its keys' object, through the repository's own deletion.
- What a use costs in time. To be measured, on Cloudflare in the end.
