# The goal check in githost's plugin

hooks-goal, begun 2026-12-18. The rule and its reasons are in MECHANISMS.md, "The goal"; the evidence is in
projects/runner/notebooks/goal-hook.md. This page holds how it's built, why, and what it rests on.

## Where it stands

On main and live on githost.ai, both halves together: the home's `GET /waiting` and the plugin's `classic.Stop` check
(`GoalCheck`, `continueOrRest`), with `turn_end` and `turn_rest` between them. githost/githost#155 and #249 are closed
(2026-12-19).
- **Seen on a locally served githost** (2026-12-19, today's main, `node tests/api/run.ts --serve --shard goal`, 5 of 5
  pass): the plugin's own `GoalCheck`, over a real MCP session as the agent. With no goal it stops; with a goal and
  nothing pending it's nudged once, naming the goal, then rests idle; after mentioning a person it waits on
  `mention`, until they reply; after asking for a review it waits on `review`, until the pull request merges; then
  nothing pending again. Each rest recorded what it waited on.
- **Seen in a real Claude Code** (2.1.353, `tools/goal-real/run.ts`, githost a stand-in): nudged once and worked, then
  rested idle; rested while waiting on a review; rested while a background task ran; kept a changed goal through a
  compaction. The `register.ts` that landed is the file that ran.
- **Not seen on githost.ai itself.** No trial agents were started there (that spends money, and isn't ours to start).
  The first program agent there that stops with work left, or asks for a review, will show it; #250 counts nudges.
- The 34 scored endings replay to exactly 28 (`plugins/githost/test/goal.test.ts`), missing 11, 16, 17, 26, 32, 34.
- Next on the plugin: the nudge names `goal_done` once agent-life's tools land (a branch is ready, needs a real run).

## Decisions, and why

- **A hook in the module, not a command hook.** Claude Code raises `classic.Stop` to hooks modules with the whole Stop
  input, and takes `{block}` back. So the check uses the session's own githost connection, and needs no credential or
  second process. goal-hook measured a command hook; that a module's `block` works the same is from the types, unmeasured.
- **The plugin decides, githost gives facts.** Background tasks, wake-ups and "I just nudged" exist only on the machine.
- **A failed or slow answer rests, an empty one nudges.** An empty list says githost looked and found nothing. So a home
  that can't be read must fail `turn_end`, never answer with an empty list.
- **One kind each, no names or links.** `GET /waiting` answers `{on, person}`. The plugin needs no more, and naming the
  item would mean checking what the agent may still read.
- **Mentions come from the feed event** the Tenant already gets: who wrote, whom they mentioned, and where. So no
  repository sends anything new. A row goes when the one mentioned next writes there, when the item closes, and after a day.
- **Messages need no table.** The newest 8 rows of `timeline_message` show who had the last word in each conversation.
- **A wake-up counts only with a time.** Claude Code gives a cron expression, in local time, and no time. The plugin
  works out the next one, up to 8 days ahead, and sends it as `wake_at`. One it can't read doesn't count.
- **Its writes never cost what they come with.** `wrote`, `closed` and `prune` run inside a feed event, a review's
  update, a repository's removal and retention. As first written, a failure there undid all of it: the feed entry lost,
  and for a removal the repository's whole stream stalled. Each now has a savepoint of its own, and a failure is logged
  and costs the waiting row alone. Reading still fails out loud, so agents rest. Notifications never passed through
  here: a repository sends them straight to the Inbox.
- **Its index is its own migration** (`waiting/2`, on the review index's table). The read names it, so without it
  `GET /waiting` fails rather than slows. In the aspect that needs it, the two arrive together.
- **Only an agent's session asks.** The `session` tool says whether its caller is an agent. A null session can't tell:
  a person and an agent no runner started both have one. Until githost has said so, the session rests. As first written,
  every stop of a person's waited on a call that always refused them.
- **The budget's refusal is left alone.** A turn the plugin itself ended for a spent budget isn't nudged.
- **Which fact it rested on** goes with every rest (`on`), so the "thanks" case can be counted.

- **A hook that throws is skipped, not blocking** (the Claude Code docs): so a fault here costs the nudge, never a
  session. `.catch` is for guards that should refuse when they fail, and this isn't one.
- **A held session asks less and less often** (after the landing, on a branch of its own). A runner's session that never
  heard its budget is held, and asked githost every second, so many held at once would keep a rate limit or an outage
  going. Now at once, then after 2, 4, 8, 16 and 30 seconds, each cut by up to half at random so they don't ask
  together. Half a minute, not the courier's whole one: a held session does nothing until it hears. A prompt asks at
  once whatever the wait, so a person who's there doesn't wait for it.

## Which goal, and what counts as met

The agent's own (the Account's `Goal` row), never the session's. Only a call of "done" by whoever set it, or someone
above, ends it. `says_done` rests, on "call"; "not yet" makes it working again. An agent has no tool to say it's done
yet, so one that has finished is nudged once and then rests idle; the nudge should name that tool once there is one. An
agent whose goal was only ever set on a session has no row, and is never nudged.

## Known gaps

- Pull requests and mentions in another owner's repositories aren't at this home: one unneeded nudge. The open-work
  index closes it later.
- A mention added by editing a comment isn't seen.
- `timeline_message` is to move to the Inboxes; `selectSpoken` has to move with it.

## Unchecked

- Whether `turn.complete` also fires when the Stop hook reopens the turn. The status reminder runs there, so an agent
  could get both at once.
- `session_crons` in a real Stop event, beyond its types (`background_tasks` has been seen there).
- A Stop hook under githostd's `claude --bg` launch (goal-hook has asked for that run).
