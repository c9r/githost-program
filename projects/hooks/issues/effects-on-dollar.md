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

## Progress (hooks-push, 2026-12-14)

Landed on githost main at 3bd49941: `pushed` reactions with `$.notify` and `$.comment` (pull requests and database issues), seeing who pushed and what changed. The hook (`register.ts[hook]`, on the pusher's push) is the actor. Each effect applies once per push, and a hook's notice wakes as its pusher would. Details are in notebooks/pushed.md "Built".

Still to come for "Done when": comments on issue files (the next effect, and the first commit a hook makes, so it brings the by_hook loop check), opening or moving an issue, requesting a review and starting a CI run. All of them need the hooks' own grant in `.githost/config` intersected with the pusher's; for now a reaction acts with the pusher's authority.

Landed on githost main at a7070479: `$.comment({issue: n})` on issue files. The comments are queued with the push and committed by `Repo.pushedFiles` as `register.ts[hook]`, with the pusher's authority (authorizeAs, contents:write and paths, protected refs refused, ≤ 3 per push). Each is recorded as a run if refused. The commit's ref update carries by_hook, so it sets off no reaction (asserted in tests/api/pushhooks.ts). Also landed: `e.pulls` and the gateway-measured `duration_ms`. Remaining: opening or moving an issue, requesting a review, starting a CI run, and the hooks' own grant.
