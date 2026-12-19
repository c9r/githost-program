---
state: todo
labels: [githost, ui]
---

# Removing a computer doesn't say that unpushed work stays behind on it

A computer's page says its credential stops at once and that its sessions can't be stopped or woken
afterwards. It doesn't say what that costs. Once the credential is gone no job reaches githostd there,
so it never pushes what an agent had left uncommitted or unpushed: that work is only on that
computer's disk, in the agent's folder. And a session's own githost token lasts up to an hour, so an
agent already running there can still act on githost until it runs out.

Somebody removing a computer because an agent on it misbehaved needs both, before they press it.

Wanted at the confirmation (`apps/web/src/components/runners/RunnerView.astro`, `Confirm id="remove"`):
when sessions are live there, name them, say to end them first and why, and make ending them the
easier thing to press. When none are, say nothing more than it does now.

Done when: with a live session on a computer, its remove confirmation says what would be left behind
and offers ending the sessions first, and ending them pushes their work before the computer goes.

## Notes

- 2026-12-18, own-runner: found by reading the code while fixing what an agent on a person's own
  computer can read; docs/using/agents.md says it with that fix. Not built, and no owner yet:
  runner-lead is finding one. Not checked: how long a running session's token really keeps working
  after the removal, beyond the hour the code gives it.
- 2026-12-18, runner-lead: it's githost/githost#245 on githost.ai now, with design-chief. Follow it there.
