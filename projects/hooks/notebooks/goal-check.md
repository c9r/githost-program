# The goal check in githost's plugin

hooks-goal, begun 2026-12-18. The rule and its reasons are in MECHANISMS.md, "The goal"; the evidence is in
projects/runner/notebooks/goal-hook.md. This page holds how it's built, why, and what it rests on.

## Where it stands

On githost `hooks/goal-1`, not landed:
- **The plugin's half:** a `classic.Stop` hook in `plugins/githost/hooks/register.ts` (`GoalCheck`, `continueOrRest`).
  The 34 scored endings replay to exactly 28 (`plugins/githost/test/goal.test.ts`), missing 11, 16, 17, 26, 32 and 34.
- **The home's half:** `GET /waiting` at the agent's home Tenant (`apps/repo/src/tenant/waiting/`). Its tests need the
  WebAssembly build, so they run through away.ts.
- **Missing:** the MCP tools `turn_end` and `turn_rest`, which need agent-life's `/goal/turn` and `/goal/rest`.
- **Not to land** until a real Claude Code has been seen to load the module: one refused line takes down budgets,
  deliveries and wakes with it. `tools/goal-real/run.ts` is that run; it's with agent-programs.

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
- **The budget's refusal is left alone.** A turn the plugin itself ended for a spent budget isn't nudged.
- **Which fact it rested on** goes with every rest (`on`), so the "thanks" case can be counted.

## Known gaps

- Pull requests and mentions in another owner's repositories aren't at this home: one unneeded nudge. The open-work
  index closes it later.
- A mention added by editing a comment isn't seen.
- `timeline_message` is to move to the Inboxes; `selectSpoken` has to move with it.

## Unchecked

- Whether `turn.complete` also fires when the Stop hook reopens the turn. The status reminder runs there, so an agent
  could get both at once.
- `background_tasks` and `session_crons` in a real Stop event, beyond their types.
- A Stop hook under githostd's `claude --bg` launch (goal-hook has asked for that run).
