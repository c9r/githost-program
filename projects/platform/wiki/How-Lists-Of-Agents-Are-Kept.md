# How lists of agents are kept

An agent's own page reads that agent's object, so it's exact. A list of two hundred agents can't do that: it would
be two hundred calls. So each owner's `TenantDomain` keeps one row per agent, `agent_listing`, and every list reads
that. This page is about the row: what writes it, how far behind it can be, and what goes wrong.

## Who holds what

- **The agent's `AccountDomain`** (auth) holds its sessions, its budget and what it spent.
- **The owner's `TenantDomain`** (repo) holds the row. It's a copy, kept for reading.

The agent tells its owner's Tenant, through its event stream, whenever something on the row changes. The Tenant never
asks: repo doesn't call auth. So a row is only as good as the last thing it was told, and if a row looks wrong, look at
what was told before you look at the query.

The events are `account/run`, `account/spend`, `account/grant`, `account/chain`, `account/model` and the ones for being
made, renamed, revoked, retired and deleted. `apps/repo/src/tenant/ingest/ingest-ops.ts` applies them.

## Why a row's spend is behind the agent's page

Telling every turn's spend would cost writes on every turn of every agent. So three things are told at once: a change of
budget, an agent's first spend, and what it has spent when its session ends. Between those, spend is told at most every
five minutes. Home then adds the team up every five minutes, so Home can be about ten minutes behind.

Don't put a row's figure beside the agent's own as if they were one number. And if you're testing with freshly made
agents, wait ten minutes before you judge the money on Home.

## Every page is one range of one index

Each order has an index of its own: the tree by `path`, changes by `changed_at`, who spoke last by
`said_at` (the whole team, or the agents one agent made), the agents one cause stopped. A page
reads about as many rows as it shows, whether the owner has ten agents or ten thousand. `listing.test.ts` counts the rows,
so a new order without its index fails there.

Two things are easy to miss:

- **A partial index is used only when the query repeats its condition as a literal.** Bind the number as a parameter and
  SQLite can't prove the index applies. With `INDEXED BY`, the query fails rather than scanning, which is what you want.
- **Spend isn't in any index.** It changes most often, so a change of spend writes the row and nothing else.

## Filling a new column for agents that already exist

An agent at rest tells nobody anything. Add a column fed by an event and it stays empty for every quiet agent, perhaps
for weeks. So a migration in `apps/auth/migrations/agents` has each owner ask every agent it made to tell its row again
(`agents-retell-ops.ts`). It asks eight at a time, and one that can't answer is asked again later by itself, so it
doesn't hold up the rest.

If you add an event, add an ask too, and have `POST /session/retell` send it.

**During a deploy, old and new code talk to each other.** An agent on new code can send an event its owner's Tenant, still
on old code, can't read. The Tenant keeps what it refused, counts it as delivered, and nothing sends it again by itself.
An ask that runs after both sides are on new code puts that right. One that runs during the deploy can be refused too, so
an owner waits ten minutes after waking on new code before it asks.

## What stopped agents that nobody chose

Home says "21 agents are out of budget", not 21 separate lines. Each row keeps what stopped its agent as a cause and what
it's about: the one thing that would put it right. Rows with the same two are one incident, and a small table counts them
as rows go in and out, so Home reads the counts and no agents.

- **An agent someone stopped or revoked isn't counted,** even if it's also out of budget. Someone chose that.
- **An agent asleep on a budget it shares isn't counted until something tries to wake it.** Its own object can't see that
  the budget above it ran out until it's refused.

## Things that surprised us

- **Two agents can share a name.** A revoked agent's name can be given to a new one, so the name's index isn't unique. A
  name means the one that isn't revoked, then the newest.
- **A failure while filling the table must not fail the page.** The first page of old agents is filled in as the object
  wakes. When that threw, so did every other read of that owner. Now it's logged and tried again a few minutes later.
- **Retiring deletes the row, not the agent.** Its account and everything it said stay in the Tenant, and one that said
  something moves to a table of its own, `agent_retired`. The list by who spoke last reads both, so a finished agent's
  last words stay among the others'.

## Who sees what on a row

Everyone inside the owner's account can read the list, but not everything on each row.

- **What an agent last said** goes to the agent itself, every agent and person above it, and the owner. For anyone else
  `status` is null and `status_withheld` is true. A page must say which: "hasn't said anything" and "you can't read this"
  are different.
- **What it's on** (`goal`) follows the repository it's in, when that's one of the owner's own: whoever reads the
  repository sees it. A goal in words, or in another owner's repository, goes to those who read what the agent says.
  Otherwise `goal_withheld` is true.
