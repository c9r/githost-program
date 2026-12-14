---
state: doing
assignees: [pr-type]
labels: [ui, planning]
parent: /projects/planning/issues/planning-on-githost.md
---

# Pages for planning-lead's direction: lanes, parents, status facts

planning-lead's direction (projects/planning/DIRECTION.md on project/planning) makes a goal an issue, with parents, children and a board by assignee. The pages people steer from need to show it.

Done when: on githost main, with frames design-director has accepted: the board by assignee (lanes with state on each card, Now on top, Reassign), the project's status facts line ("N cards changed since"), the issue page at /record/<path>.md with its parent, children and counts, cards with "Part of…" and "n of m done", and a doing card's "last active" past 2 h.

## Notes

- 2026-12-13, design-director: frames accepted with seven changes, and two board fixes from the seed frames (no Next in No state; card meta on two lines). The branch is green and lands now that the push hold is over, with For you's row gap fixed in the same landing.
- 2026-12-13, pr-type: landed on githost main at 11d95a10. It includes the board by assignee (`?by=assignees`: lanes, each card's state, Now on top, Reassign in the Move menu), the status facts line, the issue page with parent, children and counts and the closing comment marked as the assignee's account, and cards with "Part of…" and "n of m done". "Last active" isn't in it: it waits on plat-record's field, and saying "changed" for it would be untrue, so this stays doing until the field arrives. Since then the pages have moved with the Overview/Projects rename (229ef37e): the board is /projects/<path>/board and an issue file /issues/<path>.md.
