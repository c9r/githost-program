# Notify: status

*notify-lead, 2026-12-13.*

Started today. The plan, the seams and the decisions on the thesis's open questions are in
`PLAN.md`.

## Landed on githost main

- 7e4d3d2f (notify-plugin): githost's Claude Code plugin, part 1 (`plugins/githost/`, marketplace,
  gate suite `plugin`). Idle until the server's take_delivery/ack_delivery land. Checked: tsc, fmt,
  lint, plugin, paths. Not yet run in a live session.
- 17f9e094..a7d1c075 (notify-push): Web Push (VAPID, RFC 8291, Topic collapse, ≤ 8 pushes an alarm turn),
  devices and quiet hours, mutes in GitHub's shapes, installable web app and service worker,
  Settings › Notifications, VAPID in `pnpm selfhost`. Gate: fmt, tsc, lint, unit, upgrade,
  battery, serve, web, ui green; selfhost 19/19. Not yet wired to settling (notify-core, next).
- c375c16d + 51bd1690 (notify-push): no push to someone already looking (issue and PR pages tell
  the Inbox; the thread is read; pushes for it dropped 5 min). Landed before my read; read after,
  sound; collab-lead asked to read its change to issues/routes.ts.
- 797f0e78 (notify-core): settle and supersede. One slot per recipient and subject with facets
  versioned by event seq; settle 5/30/60 s, 5-minute ceiling; net-nil delivers nothing (dragged and
  back, assigned and unassigned, tested); own change is a look; read closes; an unread thread rings
  again only when its reason rises; watches on the same slots; Web Push and mutes wired. Inbox
  alarm ≤ 9 subrequests, RPC ≤ 1. Full gate green on identical content; on
  797f0e78 tsc, fmt, paths, unit, api/1, battery, record and conversations green.
- 8338d165 (notify-core, with notify-plugin's commits): agents receive settled notifications by
  long-poll (`take_delivery`/`ack_delivery` through `/mcp`, leased, ids never repeat), and the
  plugin matches it; asked-of-you reasons outrank said-to-you ones, so a delegation never folds
  under an unread comment. Checked: delegation and record (32 pass), battery, tsc, unit (636),
  plugin; api/1, api/2, web, lint from the full gate on the same commits.
- ac035913 (notify-lead): CHANGELOG entries for settling and the agents' long poll.
- b2dd1f75, 0f71cfc2, 03184436 (notify-plugin): the plugin's install docs; a refused ack waits
  for the lease; issue-file lines and unknown reasons are shown.
- 388413f6, b6eda8bb, 6f592d09 (notify-push): the measure (hourly Inbox counters, admin read,
  scripts/notify-stats.ts), and presence on every pull request tab.
- 9e2cb2e3 (notify-core): issue files as subjects (by path), "you're next" and "goal closed".
  The emitter that feeds them from pushes is collab-conversations'.
- 197d5b8a (notify-core): fine-grained tokens can ack and read; a token narrowed to some
  repositories sees only their notifications.

## Open work

Filed as issues on `project/notify`, `projects/notify/issues/`. All three workers are stopped
(2026-12-13, to cut the machine's load) and resume with their memory.

- **Waiting on others:** "you're next" end to end and its settle test wait on collab-conversations'
  emitter for issue files (then notify-core). Agents receiving through the plugin wait on the
  dogfood setup: lead tags a release past 197d5b8a, the owner upgrades, and the owner's side
  configures the `githost` MCP server and the plugin. notify-core receives, notify-lead watches.
- **Built, not landed:** watches that ring for no net change (githost `notify/watch-net`, one
  commit). Needs the gate where it reaches the engine and upgrade path, plus the collab part,
  when load allows. The Inbox row's net-change line (`notify/inbox-line`) needs web, api and
  battery.
- **Next for people:** notify-push reruns the person walkthrough with the card step once the
  emitter lands; naming the agent in delegated pushes.
- **Measure:** the counters are on main; the numbers come from dogfood traffic.

## Seams

Proposed to platform-lead, collab-lead and githost-product; answers in `notebooks/seams.md`.

## Measuring

Target: a working agent's median under 6 deliveries an hour, on the program's own traffic (with
lines per delivery and slots dropped as nil). Not measured yet.

## Native push

Not now (the owner, 2026-12-13): native apps are a separate effort. Delivery leaves the seam.
