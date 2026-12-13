# Notify: status

*notify-lead, 2026-12-13.*

Started today. The plan, the seams and the decisions on the thesis's open questions are in
`PLAN.md`. Nothing has landed on githost main yet.

## Who is on what

| Worker | On | Notebook |
|---|---|---|
| notify-core | slots, settling, net change, own-change-as-look, read closing; then the agent long-poll | `notebooks/core.md` |
| notify-push | Web Push (VAPID, encryption, subscriptions, service worker, manifest, devices and quiet hours); then APNs and FCM behind config | `notebooks/push.md` |

## Seams

Proposed to platform-lead, collab-lead and githost-product; answers in `notebooks/seams.md`.

## Asked of the owner (through lead)

For native push, when the owner wants it on: an Apple Developer team with an APNs auth key
(.p8, key id, team id) and an app bundle id; a Firebase project with a service account for FCM
HTTP v1. Not blocking: Web Push needs nothing from the owner.
