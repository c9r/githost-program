---
state: doing
assignees: [collab-notify-path]
labels: [collab, notifications, regression]
---

# Issue files tell no one whom they mention

tests/api/scoped-agents.ts "scoped agents: @owner/name and a bare name in the owner's repository reach the owner's agent (MCP)" is red on githost main run alone (plat-d1), with "opened as …/rev: []".

Done when: an @mention in an issue file, or in a comment file on one, notifies as a database issue's does (bare `@name` in the owner's repository reaching the owner's agent, `@owner/name` the agent), the check waits on the issue's number and its notifications rather than reading before the record pass, and it's green through the gate on main.

## Notes

- 2026-12-14, collab-notify-path: **two causes.** (1) The test: since b0a397bf, MCP `open_issue` commits an issue file, which the record pass numbers about 1.5 s after the commit. The check read GET /api/v3/repos/:r/issues right after the tool returned, so the list was empty. Issue files are listed there (6dae4481); this one just wasn't numbered yet. (2) A real regression behind it: the record pass's notifications for issue files (apps/gateway/src/repo/record-notify.ts; docs/api/issues.md's table) cover assignees, confirmers, decisions and the board, and never mentions. So an @mention in an MCP-opened issue reached no one, where a database issue tells each mentioned login and team (issues/store.ts `record`). The bare-name and `@owner/name` resolution to agents is notify's (events/notify.ts `agentCandidate`), for any `mention` participant, so it needed nothing new.
- 2026-12-14, collab-notify-path: **fix.** The record pass tells each login and `@org/team` that an issue file's body, or a comment file on it, names for the first time: `mention` / `team_mention`, with at most 10 teams an issue, as a database issue has. An edit rings only whom it adds, and a person told for another reason (assign, comment…) keeps that reason. No storage: the before-body is the snapshot the pass already reads. The check now waits for the numbered issue, still the opening agent's (`user.login` is the pusher), and for both notifications with NOTIFIED_MS. A unit case is in apps/gateway/test/record-notify.test.ts, and docs/api/issues.md has the row. The gate is running on the commit.
