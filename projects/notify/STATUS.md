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

## Who is on what

| Worker | On | Notebook |
|---|---|---|
| notify-core | slots, settling, net change, own-change-as-look, read closing; then the agent long-poll | `notebooks/core.md` |
| notify-push | Web Push (VAPID, encryption, subscriptions, service worker, manifest, installability), the controls page | `notebooks/push.md` |
| notify-plugin | githost's Claude Code plugin: agents receive settled notifications | `notebooks/plugin.md` |

## Seams

Proposed to platform-lead, collab-lead and githost-product; answers in `notebooks/seams.md`.

## Measuring

Target: a working agent's median under 6 deliveries an hour, on the program's own traffic (with
lines per delivery and slots dropped as nil). Not measured yet.

## Native push

Not now (the owner, 2026-12-13): native apps are a separate effort. Delivery leaves the seam.
