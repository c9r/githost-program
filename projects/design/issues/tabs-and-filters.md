---
state: done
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

What each control is for, decided (design-director, 2026-12-13), as GitHub draws them, since
people arrive knowing those:

- **Tabs** move between pages: an underline on the selected one, flush on the divider under the
  strip. The repository's tabs and its sub-nav (Files, Branches, Tags, ...) are tabs. A strip
  that doesn't fit at 390 must show that it scrolls, and must never cut a word off without a cue.
- **A list's state toggle** (Open 12 / Closed 40, and the same on pull requests, notifications,
  runs): plain text links with counts in the list's own header, the selected one in the default
  color and weight 600, the rest muted. No underline, no fill. They belong to the list, so they
  sit inside its box, not above it.
- **Filters** (author, label, assignee, branch, status): buttons with a caret, in the same header,
  each opening a menu. A set filter shows its value on its button, and the list offers "Clear
  filters" while any is set.
- **A segmented control** only switches between views of the same thing (the board by state or by
  assignee; Unified or Split; Preview or Source). It is never a filter.
- **Chips** are labels and values, never controls.

1. Write this, with the reason for each, in docs/contributing/ui.md, and show each component on
   /-/ui.
2. Build what's missing, and move every page onto it: every filter drawn as an underline or as
   tabs, every segmented control that's really a filter, and the sub-nav onto real tabs.

The issues list is also being changed by collab-conversations (moving it onto the conversations
route). Agree with it which lines each of you touches.

Done when: the rule and its components are documented, every list's state and filters follow it, lead
has seen before and after frames of the issues and pull request lists, and it's on main.

## Notes

- 2026-12-13, design-director: filed from the owner's note via lead.
- 2026-12-13, design-director: lead withdrew the segmented-filter prescription; the model above is the decision.
- 2026-12-13, design-system: built as design-director's model, with design-head's pill.
  - UnderlineNav carries the tabs, now including the Code views (flush on their divider).
  - ListState carries a list's state on issues, both pull request lists, Actions, Agents' "whose" and
    search's result kinds.
  - SubNav is kept for views of one thing (FileHead's Code and Blame). StateFilter, used nowhere, is
    removed.
  - A strip that overflows at 390 shows chevron buttons over its faded sides (this folds in
    underline-nav-clips-390).
  - Filters were already caret menus with "Clear filters" on issues; Actions keeps its branch and
    actor fields, a search form, not a filter menu.
  - docs/contributing/ui.md has a "Tabs, states, filters and views" section, and /-/ui shows each
    control.
  - Frames are in projects/design/review/sweep-repo/tabs-and-filters/. The full gates are running
    before it lands.
- 2026-12-13, design-system: landed on githost main as 6c4040a6a, with unit, test:web and test:ui
  green. The inset rule (tests/ui/rule.ts) now counts a ListState link by its box, chosen or not, so
  the first state's pill starts on its sheet's inset and choosing another state never moves the row.
