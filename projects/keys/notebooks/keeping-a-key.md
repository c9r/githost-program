# Keeping a key: what's built, and why it's this way

*keys-store, 2026-12-15. The design is [where-a-key-lives.md](where-a-key-lives.md). The code is `apps/repo/src/keys/`.*

## Where it stands

| Piece | Where | State |
|---|---|---|
| Save, change, give, take away, and the question a use asks | githost main, af30932c4 | reviewed, landed |
| The way in through api, a type for each refusal, versions | githost main, cb8bf089c | reviewed, landed |
| A stopped agent refused; revoke ends uses for good; the limited-token rule; who made each token; known services; the engine's list; audit entries; shared questions with a 5 s limit; 32 uses a call; an agent's keys across repositories | githost main, 754ef1406 | reviewed, landed |
| Someone who left an organization no longer reads the agents they made there | githost main, 1dfc29908 | reviewed, landed |
| Names a key may not have (`@githost/lib/key-names`, one list for Repo and the engine); `GH_TOKEN`; `fullName` in an agent's list; names at most 128 | githost main, b63cbf832 | reviewed, landed |
| An agent's session asks for its keys across repositories (`GET /api/runner/keys`, no repo; 10 calls at most) | githost main, 20bf08e6f | reviewed, landed |
| CI jobs: `PUT`/`DELETE /jobs/<jobId>` from Repo's pump, the engine's `job-key` question | githost main, c7b904b70 | reviewed, landed |
| The audit log outlives a purge: copies to the owner's Tenant, `audit-not-sent`, `cause` | githost main, 7b71d0608 | reviewed, landed |
| The record of use: who used a key and when, an hour a row by who, host and call, sent or refused; never the path; `lastUsedAt`; kept 90 days | githost main, cbfa39211 | reviewed, landed |
| The API by name for programs (`/api/repos/{o}/{r}/keys/{name}`, `/agents/{login}`); a value sealed as gh seals one; a token its person made signed in may give keys (`madeSignedIn` on the claim) | githost main, 759ca163c | reviewed, landed |
| A fine-grained token's writes to `/api/repos/{o}/{r}/keys` reach the Repo, which decides by secrets:write; `where.calls` stays required (null for any, said) | githost main, 1c6f26523 | reviewed, landed |
| An agent asks for a key it lacks: `POST …/keys/asks`; a person answers (with their own `where`), or declines; 3 asks an agent, 20 a repository; `usual`/`usualHosts` from the name | githost main, f473d13f4 | reviewed, landed |
| An answer whose value looks like another service's key than `where` reaches: 422 `looks-elsewhere`, `sure: true`; an override is `sentDespite` in the key's audit entry | githost main, d2ab59d4d | reviewed, landed |
| Refusal checks: an agent administering a repository can't save a key (e2e); a token an admin makes for a person carries no `madeSignedIn` (auth) | githost main, 5d710e131 | landed |
| CI jobs: the pump hands a trusted run's job the keys **given to workflows** (a key's user of its own, `keys_workflows`), ends them at its stop independently of the container's stop; the record of use carries a job's run | proposal/keys-store/18 | rev-authority's two faults fixed (keys-lead's call: workflows given on purpose); suites running |

**To pick up from here** (*keys-store, 2026-12-16*): githost's code lives on githost.ai now (origin
https://githost.ai/githost/githost.git). /18 lands once green and passed by rev-authority; keys-web builds the
"Workflows in this repository" row against it (`workflows` on View/Row, `PUT/DELETE …/workflows`, `run` on job rows).
Still to do from before: transfers that remove keys unless sent along; one person's keys and uses; agent_keys
ordered by when each was given.

Nothing asks for a real key yet. What has to be true first is in [STATUS.md](../STATUS.md).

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
- **The audit log's copies.** See "Entries in the audit log" below.
- **Each use** gets a record of its own, separate from the audit log.

## Where one repository's keys object gives out

*keys-store, 2026-12-15. Measured on a GitHub machine with nothing else running (this one had a load of 150 on 10 cores).
The keys object, the Tenant and whoever asks all ran in one process, so none of it is Cloudflare's own speed, and no
network is in it. The test is on githost `wip/keys-store/load`, and with sharing on `wip/keys-store/load-2`.*

| Agents | Requests each has waiting at once | Each question asks the Tenant: answers a second, middle wait | Shared: the same |
|---|---|---|---|
| 1 | 1 | 606, 2 ms | 608, 2 ms |
| 1 | 15 | 676, 21 ms | 1,563, 9 ms |
| 10 | 15 | 718, 205 ms | 1,635, 91 ms |
| 100 | 1 | 700, 141 ms | 685, 144 ms |
| 100 | 15 | 651, 2,205 ms | 1,455, 977 ms |

Nobody was wrongly refused in any of it.

**Sharing** (`src/keys/shared.ts`, `proposal/keys-store/6`): an agent's requests that arrive while a question is in flight
all wait for the next one. Nobody gets an answer asked for before they came, so a cut-off still holds from the next
request. A test cuts an agent off in the middle of a burst, three ways, and no request begun afterwards goes through.

**It isn't enough for 100 agents at once.** [Cloudflare's soft limit](https://developers.cloudflare.com/durable-objects/platform/limits/)
is 1,000 requests a second for one object, and past it the object answers "overloaded". A hundred agents installing
packages from a registry that needs a key, at a guess of 1,000 requests each, would take at least 100 seconds and meet
those errors. An error never lets a key through, so this costs speed and failed installs, not safety.

**What fixes it** is fewer, larger questions from the engine, below. Not worth doing: splitting a repository's keys over
several objects, since taking a key away would then have to reach all of them.

## One call carries many uses

`POST /api/runner/keys/use` takes 1 to 32 uses and answers each, in order (`proposal/keys-store/7`). Agreed with keys-door.

- **Each answer stands alone.** A key that's gone, or an address it may not go to, refuses that use only.
- **A call that fails refuses everything in it.** Nothing goes out with a key.
- **One repository's keys, and one agent.** A call reaches one object, and the agent is the one the engine's claim names.
- The waiting has to happen in the container's own Durable Object, since each request it makes gets a separate Worker
  invocation that can't wait on another's. keys-door will measure that extra hop on Cloudflare before building it.
- Needed before 100 agents, not before the first. How much it helps isn't measured yet.

A shared question fails after 5 seconds (keys-lead's point: one call that never came back would have held up all of an
agent's requests). So a request that arrives behind a stuck one waits about 10 seconds at most, then is refused.

## Entries in the audit log

Every change to a key, or to who may use it, writes an entry in the same transaction, in plat-mainfix's format
(`audit-log.md`, project/platform). Triggers write them, so no code path can skip one.

- **An entry has** the key's number, version, hosts, who saved or gave it and when, and who made the change. **It never has**
  the sealed key, or the description, which is a person's own words. Changing only the description isn't recorded.
- **Revoking an agent isn't written here.** The keys object isn't told. The entry is at the agent's home, with the revoke.
- **The actor must be who Repo's claim acts for,** so an entry and the row it's about never name different people.
- **A transfer ends every use** and writes an entry for each, for both owners, under the act Repo says made it (`cause`).
- **Copies go to the owner's Tenant** (`keys-audit.ts`, /11): `POST /audit/copies` with origin `k<repoId>`, since
  `r<repoId>` is the repository object's own; a page an alarm, one call each. A failure backs off from 2 s to 1 h, and
  a Tenant still 404 after 34 tries is taken as gone, as `audit/audit-actor.ts` does, or a purge whose owner is gone
  would never end. The alarm is this object's only scheduled work, so it has no actor queue.
- **A purge** (`DELETE /`) deletes every key and use under the purge's act, so each has its entry, then answers 409
  `audit-not-sent` until every copy has arrived; Repo's purge asks again every 5 seconds. A repeat deletes nothing and
  writes nothing. Only then is the object emptied, its alarm too.

## Who may give a key, by API (/12)

keys-lead decided programs need an API, since nobody in the program can sign in as a person to save the first real key.
rev-authority's rule, in their words: a person chose to make a token that may set secrets, and answers for where they put
it. So save, change and give take a user principal that is either signed in, or on a token whose claim carries
`madeSignedIn`. auth sets that only when the token's madeBy is its own account and madeWith is "signed-in". A full
token counts (rev-authority withdrew the exclusion: a full token can already do worse). An agent's token, one an admin
made, a connector's, never. auth already makes a person's own tokens only signed in, so "made with a token" can't
arise for a person. "session" isn't accepted: a person never holds a runner session.

- A value may come sealed to the repository's CI public key. Repo opens it (ci-secrets-ops `openSecretPut`), and only
  the plain value goes on to the keys object. Bad seal: 422, never echoed or kept.
- By name, Repo finds the number in the list (which carries `version` now) and calls the number routes. Numbers
  aren't reused, so a race lands on 404.
- Deploy: auth mints the new claim field in the same release its readers learn it, so for a few minutes of a deploy
  such tokens get 503 from Workers not yet updated. Accepted: no users, and no switch.
- Not done: GitHub's `PUT actions/secrets` saving a key for known names. product-head said no: a secret stays a secret.

## The record of use (/13)

`keys_used` in the keys object, written by both use paths after the answer, only for a key that exists here
(an agent nobody gave it to is written down as refused). A row is (key, agent or job, hour, host, call), counting
sent and refused, with the last time, the last sent time, and the last refusal's reason. Up to 32 rows a call;
50 rows past 90 days pruned a write; a key's rows go with it (the audit log keeps the key's own history). Read by
secrets:write, a page of 100 latest first, cursor `<lastAt>.<rowid>` (one call writes many rows at one time, so time
alone loses rows at a page's edge).

**Never the path** (rev-authority): a path can carry another credential (`/bot<token>/sendMessage`). `call` is the
place's call name, or the method alone; a refusal for the call is kept as "<NAME> isn't for this call", though the
agent is told the whole of it. Host is kept.

Not done: the key's page showing it (keys-web has the shapes).

## An agent asks for a key it lacks (/14, /16)

`keys_asks` in the keys object: one per (agent, name), asking again replaces it. Any agent with a role may ask
(`contents:read`, inside the repository); it gives the agent nothing. 409 `has-it` if it was already given the key.
Read, answered and declined by secrets:write; answering with a value also needs a person who chose (requireChosen).

**Where is the person's** (rev-authority, /14): the ask's place is only the agent's suggestion, and a familiar name
can come with an address that isn't the service's, so an answer with a value needs its own `where`; there's no
fallback. An answer to an ask whose name is already saved gives the saved key as it is (a value is 409 `name-taken`).
**Caps**: 3 an agent, so one agent can't fill the repository's 20. **The hint**: `usual`/`usualHosts` from
KNOWN_KEYS by exact name, hosts compared whole, for the page to start from the service's hosts and show the agent's
others plainly. **The value's look** (/16): a name hint misses `DEPLOY_TOKEN` answered with an npm key, so the value's
longest known prefix (`knownKeyByValue`) is checked too: none of `where`'s hosts the service's is 422
`looks-elsewhere`, until `sure: true`. Only on answers; a plain save's `where` was the person's from the start.
A transfer ends the asks.

## A fine-grained token at api (/15)

api's gate turned away every fine-grained write it didn't know, so a narrow token with secrets:write couldn't save a
key (keys-door found it). The keys routes now pass to the Repo, which reads the token's permission and repositories
itself, as it does for `/api/v3/repos`. `calls` stays required: any call is the widest, so it's said (`null`), never
fallen into.

## Names a key may not have

A key's name becomes a variable in the agent's container, so a name a program reads for something else (LD_PRELOAD,
NODE_OPTIONS, HTTPS_PROXY, BASH_FUNC_…) would let whoever saved it choose what the agent's programs load or where they
connect. `packages/lib/src/key-names.ts` is the one list; Repo refuses at save and the engine at start. A stand-in is
the giver's prefix plus a random tail they never see, so this is defense in depth, not the only wall (rev-authority).
Exceptions are exact, beside the prefix they cut, never by suffix alone: `CARGO_REGISTRIES_<NAME>_TOKEN`, uv's index
and publish credentials, `YARN_NPM_AUTH_TOKEN`, `DOCKER_USERNAME/PASSWORD/TOKEN`. Names are at most 128, as the engine
takes them.

## One agent's keys, across repositories

`GET /reach/agent-keys/:id/uses` reads the agent's home for which repositories gave it a key, then asks each one's keys
object, at most 8 a page. It's what start-again.html needs. `mayTakeAway` is null where the repository belongs to another
owner, because this Tenant can't say.

## How a use ends, and what doesn't end it (keys-lead, 2026-12-17, from product-head's and rev-authority's rulings of 2026-12-15 and 16)

Each of these answers "does the agent keep using the key when X happens?", with why.
- **The agent is stopped:** its uses are suspended, and they come back when it's started again. Retiring or revoking it
  ends them for good. A stop is a pause the person may undo, so the giving is kept. The page that starts an agent again
  lists its keys first, and any left unticked are taken away before the start.
- **The person who gave the key leaves the repository:** the agent keeps the use, and the key's page still says who
  gave it. The key may be to that person's own account, so the page for removing someone should list the keys they
  saved and the uses they gave. Nothing ends by itself, because quietly breaking an agent's work is worse than a use
  its giver can still see and take back.
- **The agent's budget is spent:** the use doesn't end, so a deploy already running can finish. The container's own
  stop, 30 minutes after the budget runs out (runner's), is what bounds it.
- **The agent's end date passes:** its uses end, because the end date is on the grant that every use checks.
- **The repository is transferred:** keys are removed unless the person sends them along (above).

## GitHub keys: two, never one (keys-lead and lead, 2026-12-16)

A GitHub token that publishes githost and one that tests against GitHub do different things, so they're separate keys:
- **Publishing:** Contents and Workflows write, given to githost's mirror alone.
- **Testing**, if ever needed: Contents, Actions and Workflows write, no Releases, given to named agents with a short
  `until`.
GitHub can't mint fine-grained tokens by API, so a key made from the owner's gh login carries its whole scope (repo and
workflow, every repository). The door's call list is then the only narrowing: the testing key would get git on
/c9r/githost.git and api.github.com /repos/c9r/githost/actions only. There's no testing key today: containers run the
suites they touch.
