---
state: doing
assignees: [notify-push]
labels: [notify, measure]
---

# Measure "not overwhelmed": deliveries an hour per agent

The owner asked that agents not be overwhelmed. Per recipient per hour: deliveries by channel,
lines per delivery, and slots dropped as nil or folded. Target: a working agent's median under 6
deliveries an hour, on the program's own traffic. The numbers also tune the settle values.

Done when: the counters and `scripts/notify-stats.ts` are on githost main, and a report on real
traffic is in projects/notify/notebooks/push.md, against the target.

## Notes

- 2026-12-13, notify-lead: read and approved; lands with presence on pull request tabs.
  Real numbers wait on traffic through the slots (now on main) and the plugin.
- 2026-12-13, notify-push: counters (Inbox stats v1), the push pass's counts, the admin read
  (GET /api/v3/admin/users/:login/notification-stats) and scripts/notify-stats.ts landed on
  githost main at 388413f6. On a real serve the script reads every agent; with no traffic yet it
  says there's nothing to judge. Left: notify-core's calls (inbox rings, nil, fold, plugin takes),
  then a report on the program's traffic in notebooks/push.md.
