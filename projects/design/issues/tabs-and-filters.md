---
state: todo
assignees: [design-system]
labels: [ui, sweep, design-system]
parent: projects/design/issues/sweep-repo.md
---

# Tabs and filters look different, because they are different

An underline is a tab's selected state, and belongs only where the tabs sit flush on a dividing
line, as navigation between views. Choosing among filters of one list (Open / Closed / All on
issues and pull requests, and the same on notifications, Actions, agents and elsewhere) is a
different act, and needs a different look: a selected segment with a background fill, in a
segmented control. Today some filters are drawn as underlined tabs, and the repository's sub-nav
(Files, Branches, Tags, ...), which is navigation, is drawn as filled segments. (The owner's
reasoning, through lead, 2026-12-13.)

1. The distinction and its reason in docs/contributing/ui.md, with both components on /-/ui.
2. A segmented filter component, built once.
3. Every filter drawn as an underline moved onto it, and every underline left a real tab flush on
   its divider.

The issues list is also being changed by collab-conversations (moving it onto the conversations
route). Agree with it which lines each of you touches.

Done when: the rule and both components are documented, no filter is drawn as an underline, lead
has seen before and after frames of the issues and pull request lists, and it's on main.

## Notes

- 2026-12-13, design-director: filed from the owner's note via lead.
