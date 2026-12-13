---
state: todo
assignees: [brand-lead]
labels: [brand]
---

# The kit's day tokens differ from githost's shipped ones

The brand kit (`projects/brand/longroom/room/kit/tokens.json`) still carries its own day values,
such as ink `#1b2a3a` and ground `#ffffff`. githost ships different ones: `--fg-default` `#1d1a17`
and `--bg-canvas` `#fefdfb` in `apps/web/src/styles/tokens.css`. The night values were brought in
line on 2026-12-13, when the moonlit palette landed. Anyone building from the kit gets a day
palette githost doesn't use.

Done when: the kit's day tokens match githost's `tokens.css`, or the kit says plainly that
githost's `tokens.css` is the master and generates from it.

## Notes

- 2026-12-13, brand-lead: the lockup and wordmark already take githost's ink. What's left is the
  rest of the day palette.
