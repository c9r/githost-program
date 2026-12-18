---
state: doing
assignees: [runner-lead, githostd-edge]
labels: [v8a]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Renew an agent in a fresh session

An agent is its identity, grants, goal, reports and record; a session is one conversation it has.
Renewing ends the live session (keeping its work) and starts a fresh one from the record, which
is worth having for its own sake: a compacted session believes its own summary, a renewed one
knows what it lacks and reads the record. Product (2026-12-14): an action on the agent's page
beside Stop, open to its supervisor and its person, recorded with who and why, in the agent's
history; the ended session says "renewed by X". Optionally ask the old session to bring its record
current first, then renew on its answer or a timeout. The old transcript stays linked, not loaded.
The protocol carries "start fresh" beside "wake".

Done when: a supervisor renews an agent on a local runner, the new session starts from the record
with the same identity, goal and grants, and the record shows who renewed it and why.

## Notes

- 2026-12-13, runner-lead: filed from product's decision.
- 2026-12-18, runner-lead: built, and not closed yet.
  - **Works:** renewing from the agent's page and over MCP. The new session gets the same goal, the old one ends with its
    work kept, and it says who renewed it. parity-record walked both on a served githost with a scripted runner
    (research/parity/accounts.md on audit/parity), and githostd-edge's walk renewed one with githostd itself and a fake
    harness.
  - **Left:** if the runner never answers, the old session stays `stopping` and nothing brings it back. githostd-edge has
    the fix on `runner/renewal-unanswered`. It lands with or after `runner/owed-answers`, because alone it would let a lost
    answer stop the new session.
  - **Left:** the record says who renewed it, not why. The form's "First words" go to the fresh session, so they aren't
    a reason someone reading the history can rely on.
  - **Not built:** asking the old session to bring its record up to date first. It was optional; a supervisor can ask with
    a message before renewing.
