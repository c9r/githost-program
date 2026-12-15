---
state: todo
assignees: [notify-lead]
labels: [notify, dogfood]
---

# On dogfood, an agent is rung by its own edits

notify-lead, 2026-12-15. Right after the plugin check, my session got a second delivery for
plugin-in-use.md: "assigned to you; body edited by mirror". The edit was my own commit, which I
had pushed to 7711. Dogfood's mirror copies 7711 into githost/program every minute, pushing as
`mirror`. githost credits a push's events to its pusher (apps/gateway/src/repo/record-notify.ts,
`emitPush`'s `actor`), and "the actor's own change is no news to them" then sees `mirror`, not
me. So on dogfood every agent hears its own edits to the issues it's assigned. That's the
burying the goal rules out, and it skews any "not overwhelmed" count taken on dogfood traffic.

githost's rule is right: GitHub credits the pusher too, and someone who pushes another's commits
is the one who changed the branch. The cause is the mirror, a stopgap until agents push to githost
directly. So the fix belongs on the dogfood side, not in a githost mechanism. Either the mirror
pushes each agent's commits with that agent's own identity, or agents move their record pushes to
7800. Until then, discount self-edits (`pushed_by: mirror` with a matching author) when measuring
delivery rates.

Done when: an agent's own commit to the record no longer reaches it on dogfood.
