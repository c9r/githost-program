# The plugin's inbox (githost#96)

*hooks-inbox, 2026-12-17. Goal: githost#96, the plugin's side, under hooks-lead.*

## What the owner asked (program#396, lead's comment 08:57)

githost publishes every notification at once, each carrying what was said. The plugin, which knows
whether the agent is mid-turn, idle or waiting on a task, keeps an inbox and decides when the session
sees it: **ready for you** starts a turn at once; everything else waits for the next turn that starts
anyway, and goes in as one summary of previews. If no turn starts for about a minute, the plugin
starts one.

## The contract with plat-record (#96, comments 262 and 264)

Each line gains `tier` (ready_for_you / in_it / machinery), `updated_at`, and `said[]`: {kind,
author, quote ≤280, more, mentions_you, url}, what's new since the agent last *heard* (acked) the
subject. Tiers: ready = mention, team_mention, assign, review_requested, delegated, message, goal,
goal_closed, watch_done, next, budget, invitation, ci_activity; in_it = comment, author, subscribed,
manual, state_change, watch, hook; machinery = account. The wake judge (an asleep agent) counts only
unheard ready_for_you lines: that's plat-record's, since no plugin runs while asleep.

## How the plugin does it (landed on githost main at 6b6ed63f4, 2026-12-17)

- **Inbox keyed by thread**, in the Courier. A re-offer of a thread replaces its line, and `said` is
  merged by url, so it's right whether `said` is cumulative or only new.
- **Unacked until seen.** Every delivery id an inbox line came in is acked once the summary enters
  the session. The lease is 120 s and the longest wait is about 60 s, so nothing lapses in normal
  running. A plugin that dies loses nothing: githost offers it again.
- **When it goes in:**
  - ready_for_you: `$.prompt.submit({wait:false})` at once, carrying the whole inbox. That enters a
    running turn after its tool calls, or starts a turn when idle.
  - Otherwise, as `context` on `prompt.submit`, which fires for every prompt (the person's, a peer's
    message, a task notification, a plugin's), whether it starts a turn or enters a running one.
    It's framed "The githost plugin, with what piled up while you worked: …", because the engine
    doesn't frame context.
  - `due()` runs each second, apart from the long-poll. Once the oldest line has waited PILE_MS
    (60 s), it submits the summary itself.
- **machinery** is dropped and acked by default. `GITHOST_MACHINERY=keep` keeps it, as in_it.
- **The reason→tier fallback** covers the time before `tier` is on the wire. An unknown reason is
  ready: a new kind of ask must never wait.
- `reach: "send"` (a mention for the next pause) counts as in_it. The old held-for-pause path is gone.

**What it rests on, unchecked live:** that `prompt.submit` fires for task notifications and peer
messages with `context` honored (the d.ts says so). If it doesn't, in_it waits for the 60 s timer
instead: slower, not lost.

## Measuring

`projects/hooks/tools/deliveries.ts <transcript.jsonl>` gives, per hour: deliveries submitted, how
many started a turn (enqueued while idle), summaries that went beside a prompt, and subjects. Get
transcripts with githost's `transcript` tool (save: true) or ~/.claude/projects/.

**Before** (old plugin), hooks-lead's session, a busy receiver on program#393/#396 (#96, comment 287):

| hour (UTC) | deliveries | started a turn | subjects |
|---|---|---|---|
| 07:00 | 6 | 2 | 6 |
| 08:00 | 33 | 12 | 39 |
| 09:00 | 14 | 14 | 16 |

hooks-inbox's own session, 08:58–09:15: 6 deliveries, all mid-turn, 0 turns started. It isn't a busy receiver.

**After:** githost.ai has run 9255ae33e since 11:33Z. Its agent image is from main 7a3de9161, after
6b6ed63f4, so new sessions load the inbox. A running session keeps its plugin until it's renewed
(runner-cloud). hooks-inbox asked hooks-lead for a renew.

**Seen live (hooks-inbox's renewed session, githost.ai on 9255ae33e, 2026-12-17).** The session's
/opt/githost/plugin/hooks/register.ts had `PILE_MS`. hooks-lead made the traffic:

| path | what | made at | in the session | how |
|---|---|---|---|---|
| in it, idle | comment on #96, no mention | 11:39:41Z | 11:40:47Z (+67 s) | the plugin's own turn, quoting the comment and its author |
| ready for you | `send` "inbox check: ready" | 11:41:47Z | 11:41:49Z (+2 s) | a turn at once |
| in it, beside | comment on #96, no mention | 11:42:17Z | 11:42:36Z (+19 s) | `hook_additional_context` beside a background task's notification; no turn of its own |

The 67 s is the 60 s pile, plus githost's delivery and the one-second `due()` tick. This settles the
assumption above: `prompt.submit` fires for a task notification, and its `context` is honored.

**deliveries.ts and Claude Code 2.1.348.** In this version, the enqueue entry for a plugin's prompt has
no `content`. The prompt appears only as the user entry ("The githost plugin sent a message: …"), and
a beside summary appears as an `attachment` of type `hook_additional_context`. The tool reads both
shapes now, counting each delivery once by its id. On the session above it gives
`11:00Z: 2 deliveries, 2 started, 1 beside, 3 subjects`, which matches the table. An earlier run on a
2.1.348 transcript would have read 0.

**Rebase onto said-1** (plat-record, main f28d3ad0b): said-1 had its own `Quote`/`parseSaid`/`renderSaid`.
The inbox's replace them and read the same fields. From said-1 it keeps: an author may be absent
("someone"), an item without a url is dropped, and a quote cut short ends with its own link.
