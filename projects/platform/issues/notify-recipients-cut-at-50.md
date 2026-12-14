---
state: done
assignees: [plat-d1]
labels: [limits, notifications]
---

# Past 50 recipients, an event's notifications are dropped without a word

The notify consumer sends one event to at most `PER_EVENT` = 50 people
(`events/notify.ts:38,197,267`, githost main b8a00fd5). It cuts the list of participants and
involved people with `.slice(0, PER_EVENT)`, and `add` stops at 50 deliveries. A mentioned team
expands to its first 50 members by login, over at most 10 teams (`TEAM_MEMBERS`, `MAX_TEAMS`;
`tenant.ts:1919-1923`, `events/feed.ts:259`), and `notifyAccount` takes the first 100 owners
(`notify.ts:423,443`). Nothing caps mentions when a comment or issue is written
(`issues/store.ts:408-412,618-650`).

So the 51st person mentioned, or a large team's 51st member, is never told, and neither the author
nor the recipient learns of it. Nobody is denied access, but notifications the goal says should
arrive don't. One honest answer is a limit at write time that says so; another is to deliver to everyone, in
bounded pages.

Done when: every recipient an event names is either notified, or refused at write time with a
message saying why. A team mention reaches every member who may read the
repository, in bounded pages, as `resume_after` already does for one event's sends.

## Notes

- 2026-12-13, plat-d1: found by the goal audit (notebooks/goal-audit-2.md, clause 5).
- 2026-12-13, plat-d1: done, third and fourth in the `stack` branch. notify-lead and notify-core
  approved; notify-core found a mixed-case team-login bug, which is fixed. Each invocation works
  one page per event (PER_EVENT people, TEAM_MEMBERS of each team, lowercased login order, from
  resume_after). Continuations go out in one sendBatch, so the ceiling stays 12. Tested in
  test/queue-budget.test.ts with 120 people plus a 121-member team. Residuals: emit's fit() drop is
  filed as notify-dropped-from-oversize-envelope; teamMentions keeps 10 teams per text, which is
  now documented; notifyAccount reaches the first 100 owners.
- 2026-12-13, plat-d1: landed on githost main as 68cde829 and 64ca8e4c. The notify consumer pages each event's people and each team's members, 50 at a time, in lowercased login order from `resume_after`, and continues every partly delivered event in one sendBatch; the ceiling stays 12. test/queue-budget.test.ts delivers 120 people and a 241-member team (mixed-case logins) in full. Ran as for the listings landing; notify-core and notify-lead reviewed.
