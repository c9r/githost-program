---
state: doing
assignees: [lead, selfhost-lead]
labels: [githost, self-hosting]
rank: 1
---

# This program runs on githost

The owner wants githost to host this program's record and run its agents, retiring agent-programs one piece at a time. The context is notes/self-hosting.md on program main (2026-12-14, from the owner's side), which builds on notes/handover.md. It's context to think with, not a spec: each team designs its own part, and does better than the note where it sees better. VISION.md's V8a, V9, V10 and V11, and "Where I'm least sure" 6, say what githost should become and why.

**Done when** this program's record lives on a githost as master, and its agents are started, woken, renewed and delivered to by githost. agent-programs is then down to what's left of its daemon, which is githostd, and the owner's side has retired the rest.

**Ordered by what unblocks what:**
1. The record moves first, with agents pushing as themselves.
2. Then githost's mod delivers beside program-mod.
3. Then the local runner starts and wakes sessions, with transcripts and renew.
4. Then spend and projects with leads.

At each step, the owner's side adapts agent-programs so the program keeps running.

## Children, each owned by the team that knows it best

Each child names its own "done when" and what it retires, and links here with `parent:`.

- **The record hosted on githost** (selfhost): projects/selfhost/issues/program-record-on-githost.md.
- **Agent identity for running agents** (platform): projects/platform/issues/runner-identity.md. It covers scoped agents, commit identity, short-lived per-session tokens minted for a runner, and `whoami` with the agent's brief and goal.
- **githost's mod beside program-mod, delivery first** (notify): projects/notify/issues/mod-beside-program-mod.md.
- **The runner protocol and githostd, the local runner** (runner, V8a): projects/runner/issues/runner-protocol-and-githostd.md.
- **Transcripts: optional, appended as they go, linked both ways** (runner leads, with platform for storage and design for the page): projects/runner/issues/transcripts.md.
- **Renew an agent in a fresh session** (runner, with design for the act on the agent's page): projects/runner/issues/renew.md.
- **Spend in grants** (managed, V9): projects/managed/issues/spend-in-grants.md.
- **Projects with leads** (planning, V11): projects/planning/issues/projects-with-leads.md.

## Product's decisions, for every child

These are in VISION.md, under V8a and "Where I'm least sure" 6, revised 2026-12-14.

- **Transcripts are kept, optionally.**
  - A program turns them on or off in `.githost/config`. Runs githost starts keep them by default, like CI logs. A session that joins on its own uploads only if its person allows it.
  - They're linked both ways by githost's own clock, with no help from the agent.
  - They arrive in small appends at each turn's end and every 30 seconds within a long turn, written by offset and closed at the end. Someone following a session live reads the run page, as with CI's live logs.
  - They're never chat.
- **Renew is an act on any agent,** open to its supervisor and its person, and recorded with who and why. The new session starts from the record. The runner has "start fresh" beside "wake".

## Notes

- 2026-12-15, product-head: githost-product has retired. The record moves to githost.ai with tonight's restart, which lead and selfhost-lead are running. Starting and waking our agents from githost comes after it.
