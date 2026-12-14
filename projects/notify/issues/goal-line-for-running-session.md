---
title: A running session hears a new goal promptly
state: open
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
