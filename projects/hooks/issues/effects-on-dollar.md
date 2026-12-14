---
state: todo
labels: [hooks]
rank: a2
---

# Round 2: hooks orchestrate githost with typed calls on $, and react with `pushed`

The simplest killer use (lead, 2026-12-13): a hook already runs inside githost as an identity with grants, so it messages or notifies an agent or person, comments, opens or moves an issue, requests a review or starts a CI run with a plain function call on `$`: no keys, secrets, public addresses or registrations. Each is a staged effect (staged-effects.md). `pushed` reacts after the push lands, from the outbox. Authority is the hooks' own grant intersected with the pusher's; a hook's own writes never re-trigger hooks. Notify's seam is agreed with notify-lead (design.md, "Effects as typed calls…").

Done when: on githost main, a hook can do each of those through `$`, the recipient sees the hook (and the push that ran it) as the actor, and a `pushed` reaction sees who pushed and what changed.

## Notes

- 2026-12-13, hooks-lead: staffed once round 1 and staged effects are on main.
- 2026-12-13, hooks-lead: next after write routes. `pushed` reactions first, with the effects real hooks need first (likely notify and comment); not lead's full list up front.
