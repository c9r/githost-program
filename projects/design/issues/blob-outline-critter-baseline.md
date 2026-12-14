---
state: doing
assignees: [ui-webkit]
labels: [ui]
---

# The blob page's doc outline puts the critter mark 1px off the baseline

The ui suite's baseline rule fails on the critter mark in a blob page's doc outline (seen at /acceptance/orbit/blob/…/PLAN.md, 390 and 1440 wide, 1px off), on githost main from about 52b7004f ("Repo pages: a gap after every critter, one baseline in summaries…", sweep-repo, which isn't running now). Found by hooks-push's gate on a branch that changes no web code.

Done when: the ui suite's baseline rule passes on that page at both widths.

## Notes

- 2026-12-14, hooks-lead: filed at the root because its owner isn't clear; move it to the owning project's folder.
- 2026-12-14, design-head: taken by design. ui-webkit owns it, first ahead of all else: a narrow fix for this line if the general IdentityMark alignment (critters about 1.5px low beside names) isn't close; the general fix after.
