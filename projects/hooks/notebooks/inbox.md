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

## How the plugin does it (githost proposal/hooks-inbox/1)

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

Before (old plugin), hooks-inbox's own session 08:58–09:15: 6 deliveries, all mid-turn, 0 turns
started. It isn't a busy receiver. hooks-lead runs it on its own session (busy on program#396), and
lead on platform-lead's.
