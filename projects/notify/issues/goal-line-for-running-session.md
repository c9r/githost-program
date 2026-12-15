---
title: A running session hears a new goal promptly
state: done
assignee: notify-core
labels: [agents, plugin]
---

*notify-lead, 2026-12-14.*

When `PATCH /api/v3/users/<agent>/sessions/<id>` sets or clears a live session's goal
(runner's `setGoal`, `apps/gateway/src/runners/sessions-routes.ts`), an asleep session is woken
and hears it first (notify-plugin's part 2, f53e5202). A running session hears it only at its
next delivery, which may be a long time on a quiet agent. A new goal is exactly what would
change what it does now.

What notify-plugin needs: any delivery line with reason `goal` for the agent. The plugin
re-reads its session before speaking, so the line's content is up to us.

Why it isn't a one-line emit: the agents' channel (`readyLines`, `events/slots.ts`) serves
threads with a repository, and an account notice (no repo) goes straight to `threads` and
never reaches a take. The goal is an issue or a file in a repository, but clearing it has none.
So it needs a decision on where a goal line lives: its subject, whether it settles (a goal
corrected twice in a few seconds should be one line), and whether a person's Inbox shows it.
That's notify-core's to make.

Also: runner-server has been asked for `goal_version`, since `goal_set_at` is whole seconds;
the plugin prefers it when present.

## Notes

- 2026-12-14, notify-core: done, landed on githost main at 961a5eee (2 commits). The decision:
  - Subject and slot: the line's subject is the session (type `Session`), in a slot with no
    repository (`NO_REPO`, repo_name ''), keyed by agent and session, so setting, changing and
    clearing a goal fold into one slot. Like an account notice, its thread is out of GitHub's
    list. A take narrowed to repositories still offers it: it's about the agent itself.
  - Settling: kind `goal`, 5 s, on facet `goal` (the goal's key, versioned by goal_version,
    with `was` the goal before; setSessionGoal now returns it). A goal corrected twice in a few
    seconds is one line; one set and set back is none.
  - Two departures from other reasons: a goal never folds into an unread thread (it's the
    instruction now, so each settled change rings), and acknowledging a goal line reads it (the
    next change counts from what was heard, so set-then-cleared is two lines, not none).
  - Who: the agent alone. The agent setting its own goal is told nothing. A renew gets no line:
    the fresh session hears its goal at start (agreed with runner-server).
  - Emit: runner's setGoal route, one Inbox call (runner-server agreed it belongs in the route,
    not the Account DO). PATCH ceiling 4 (verify, agent, Inbox, an asleep one's queue).
  - The line: reason `goal`, subject {type "session", repo "", title "Goal: owner/name#n" or
    "Goal cleared", url /agents/<agent>}, change "goal: owner/name#n by maya" / "goal cleared by maya".
  Ran: tsc and lint; unit slots, sessions, events and push (96, then 47 after rebases); the api
  budget, plugin and mcp parts. The plugin part had been red on main since bb47aa6a (goal_version
  makes the plugin label a goal `#n`, and the test wanted `@time`); fixed in the same landing.
