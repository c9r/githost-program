# Home: what stopped, by cause, and spend

*agents-routes, 2026-12-18. On githost main at ce17401d4a. The purpose is projects/product/home.md (project/product);
the design is MECHANISMS.md "Home", reads 1 and 2 (project/architecture).*

## Where it lives: the owner's Tenant

MECHANISMS.md puts both totals beside the agents' listing rows. Landing 2 moves those rows from the owner's Account to
its Tenant, so both start in the Tenant, after landing 2. In the Account first, they'd have to be moved, with their
data, right after.

## What stopped

auth decides the cause (session/ending.ts) and puts it on the agent's `account/run` fact, where it changes:
`stopped: {cause, about: {kind, id}, since, until} | null`. Null while it works, rests with nothing against it, or was
stopped by someone's choice. The Tenant keeps it on the agent's row and moves one `agent_incident` row up or down
by one in the same transaction; at zero the incident goes.

The key is the cause and what would put it right:

| Cause | `about` | What auth has today |
|---|---|---|
| budget | the agent whose budget ran out; where it spent its own, whoever funds it | the creator |
| claude-limit | the Claude login | no session names its login: the owner for githost's containers, the person it answers to under Remote Control, the runner for someone's own machine |
| machine-lost, claude-login, disk-full | the runner | Session.runner |
| no-machine, machine-minutes, never-taken | the owner | yes |
| fetch-failed | the repository | the agent, until agent-life's run carries `about` |
| waiting-for-answer (new) | the agent itself | agent-life's, with the run transitions: not built |
| role-unread, memory-failed, turn-failed, wake-refused, start-failed, ended | the agent itself | yes |

**Resting on an answer** becomes an incident after an hour. The agent's own Account times it on its queue, then records
the fact and tells its supervisor once. The Tenant only keeps what it's told.

**What happens next** comes from the cause (ending.ts `next`): githost starts them again, with when if it's known; or
the one act that would, which is adding to the budget or restarting.

**One change from MECHANISMS.md:** the reset time isn't in a usage limit's key. Two agents on one login can report resets
seconds apart, which would split one limit in two. The row keeps the latest reset it heard.

## Spend

- **`spent` can't be added up the chain.** An agent with a budget has in its `spent` what agents below charged to it, so adding `spent` at each level counts that money twice. `account/spend` gains `own`: a running total of
  what the agent itself spent, kept beside `spent` in auth.
- The Tenant takes `own` minus what it last heard, and every 5 minutes one step adds the changes to the quarter hours of
  each agent, those above it, and the owner's whole team: once per row, however many below it spent.
- **So today's spend can be about ten minutes behind:** an agent tells its spend at most every 5 minutes, and the step runs on
  the next 5th minute of the clock. What's left of the budgets moves with the telling, up to 5 minutes sooner.
- `own` starts at zero when auth begins keeping it, so past spend never shows as today's, and a new agent's first spend counts. Until a row has
  seven days, the answer says since when.
- **All of it is an estimate today.** githost bills nobody for model spend (auth's budget.ts: notional USD at list
  prices). So `basis` is "estimate" throughout, and a second amount comes with the first thing that's billed.

## What agents had before Home came

- **Budgets** are added up from the rows as the table is made, or the team's money left would be missing until each agent spent.
- **Agents already stopped** say why only as it changes, so the owner asks each of its agents once more (`agents/retell`).
- **Each change to another aspect's table is an aspect of its own** (`session-stopped`, `ledger-own`, `listing-incident`,
  `listing-spend`), starting at 1, so no number depends on which branch lands first.

## Walked

On a GitHub machine, from fda2bceae0's state through the listing to Home. An agent that had overspent and slept before
Home came was one incident at the first read, named with its agent. Funding it cleared the incident at once. The $4 it then
spent showed 512 s later, led by that agent, and what's left was its own row's. An earlier walk gave up after 330 s:
the telling and the step are each up to 5 minutes, so a walk of spend waits for both.

A budget above an agent counts as holding it from the first wake it refuses: a message, the end of a Claude limit, or a
time the agent asked to be woken at.

## What the page gets

Both are for the signed-in person: their own agents and those of organizations they own, one Tenant call each, at most
4. Each owner answers or fails by itself. An owner that failed or was past the fourth is in `left_out`, and the totals
say they're without it. If all fail, the read fails; it never answers zero.

`GET /api/v3/user/home/stops`

    { "as_of": ISO, "incidents_count": 2, "agents_count": 41,
      "incidents": [ {                       // at most 20, most agents first
        "owner": "acme", "cause": "budget",  // ending.ts's keys
        "about": { "type": "Bot" | "User" | "machine", "login": "acme/shop-lead" | null, "id", "html_url" },
        "since": ISO, "until": ISO | null,   // until: when it carries on by itself
        "next": { "act": "fund" | "restart" | "wait", "by_itself": false },
        "agents_count": 40, "agents_url": ... } ],
      "left_out": [ { "owner": "big-org", "reason": "unread" | "past-the-last" } ] }

`GET /api/v3/user/home/spend?time_zone=America/New_York`

    { "as_of": ISO, "since": ISO, "basis": "estimate",
      "today_usd": 31.2, "days": [ { "date": "2026-12-17", "usd": 31.2 } ],   // the reader's days, at most 8
      "left_usd": 68.8 | null, "runs_out_at": ISO | null, "unlimited_agents_count": 3,
      "leads": [ { "agent": {...}, "today_usd": ..., "days": [...], "left_usd": ... } ],   // at most 15 an owner, 20 in all
      "filling": [owner], "left_out": [...] }          // filling: an owner whose counts are still short

Who's on an incident isn't in the first read: "what the agents are already doing about it" is an issue or a pull request
that links the cause, which no record joins yet.

## Assumed, not checked

- That a runner on someone's own machine can't tell githost which Claude login it uses.

## Rows

Measured in listing.test.ts with 100 agents and nine days of spend, at githost 1f06890cd0, and what each is held to:

| what | measured | budget |
|---|---|---|
| the stops read | 42 read | 45 |
| the spend read | 204 read, with 16 leads | 200, so 15 leads |
| an agent into a stop | 8 read, 5 written | 10 read, 5 written |
| an agent out of a stop | 9 read, 4 written | 10 read, 5 written |
| the five-minute step, per agent that spent | 4.05 written | 3 written |

The step's fourth write was an index that found the leads. They're now a list on the team's own row, rewritten with
it, and the test holds the step to 3.1 (the rest is the team's row, shared by everyone). It passes at 73a1a23556.
