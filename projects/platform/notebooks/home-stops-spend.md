# Home: what stopped, by cause, and spend

*agents-routes, 2026-12-17. A proposal: nothing here is built. The purpose is projects/product/home.md (project/product);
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
| claude-limit | the Claude login | **open**: the session has its runner and the runner's owner, not which login |
| machine-lost, claude-login, disk-full | the runner | Session.runner |
| no-machine, machine-minutes, never-taken | the owner | yes |
| fetch-failed | the repository | **open**: only the runner's text names it; the agent until it's typed |
| waiting-for-answer (new) | the agent itself | **open**: that it rests on a person's answer alone, and since when |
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
- The first `own` heard is a baseline and counts as nothing spent, so past spend never shows as today's. Until a row has
  seven days, the answer says since when.
- **All of it is an estimate today.** githost bills nobody for model spend (auth's budget.ts: notional USD at list
  prices). So `basis` is "estimate" throughout, and a second amount comes with the first thing that's billed.

## What the page gets

Both are for the signed-in person: their own agents and those of organizations they own, one Tenant call each, at most
4. Each owner answers or fails by itself. An owner that failed or was past the fourth is in `left_out`, and the totals
say they're without it. If all fail, the read fails; it never answers zero.

`GET /api/v3/user/home/stops`

    { "as_of": ISO, "incidents_count": 2, "agents_count": 41,
      "incidents": [ {                       // at most 20, most agents first
        "owner": "acme", "cause": "budget",  // ending.ts's keys
        "about": { "type": "agent", "name": "acme/shop-lead", "url": ... } | null,
        "since": ISO, "until": ISO | null,   // until: when it carries on by itself
        "next": { "act": "fund" | "restart" | "go-on" | "none", "by_itself": false },
        "agents_count": 40, "agents_url": ... } ],
      "left_out": [ { "owner": "big-org", "reason": "unread" | "past-the-fourth" } ] }

`GET /api/v3/user/home/spend?time_zone=America/New_York`

    { "as_of": ISO, "since": ISO, "basis": "estimate",
      "today_usd": 31.2, "days": [ { "date": "2026-12-17", "usd": 31.2 } ],   // the reader's days, at most 8
      "left_usd": 68.8 | null, "runs_out_at": ISO | null, "unlimited_agents_count": 3,
      "leads": [ { "agent": {...}, "today_usd": ..., "days": [...], "left_usd": ... } ],   // at most 20
      "left_out": [...] }

Who's on an incident isn't in the first read: "what the agents are already doing about it" is an issue or a pull request
that links the cause, which no record joins yet.

## Assumed, not checked

- That a runner on someone's own machine can't tell githost which Claude login it uses.
- The rows read and written. MECHANISMS.md's budgets are the target: ≤ 25 and ≤ 200 read; ≤ 4 and ≤ 1 written.
