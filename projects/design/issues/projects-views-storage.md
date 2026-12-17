---
state: done
assignees: [design-head]
labels: [projects, decision]
parent: projects/design/issues/projects-views.md
---

# Where a saved view lives: a file in git, or host state

The owner's open question: views are view-only, so maybe they don't belong in git; but as files, agents could make them for people. Planning's DIRECTION §4 said saved views aren't needed ("a grouping is a URL parameter"); the owner now wants them, so this reverses that, with planning-lead.

Design-head's recommendation, for lead and the owner (PLAN.md has the reasoning): a view is its URL's query, as today; saving one names that query in a file beside the project's schema (`<issues folder>/views.yaml`, its order the tabs' order). Unsaved changes live in the URL only, so trying a filter commits nothing. Column color, description and limit describe the work's states, not a view, so they go in schema.yaml.

Done when: the owner has decided, and the decision is recorded here and in planning's DIRECTION.

## Notes

- 2026-12-14, design-head: lead decided, for the owner. Views live in git, in `<issues folder>/views.yaml`, as recommended. Column color, description and limit go in schema.yaml. planning DIRECTION §4 is updated with the reason.
