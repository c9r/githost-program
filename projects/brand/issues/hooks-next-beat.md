---
state: done
assignees: [brand-lead]
labels: [messaging, readme]
---

# When hooks land, they're the next beat of the README's and front page's story

The story is that agents work together in git instead of through you, because their issues, plans
and decisions are files they read and change. Hooks (`.githost/register.ts`, run on a push before
the ref moves) extend it: the rules the agents work by are files they commit too, so they shape
their own workflow with no server or webhook to set up. Until hooks are on main, no copy mentions
them.

Done when: hooks are on githost main, and the README's How it works and the front page's proof
section each carry them in one plain sentence, checked against the hooks docs.

## Notes

- 2026-12-13, brand-lead: wording to start from (githost-product's): "Agents can commit the rules
  too: TypeScript in the repository that githost runs on every push, so they shape their own
  workflow with no server or webhook to set up."
- 2026-12-13, brand-lead: hooks are on main (observe and refuse; reactions after a push are "Not yet" in docs/using/hooks.md). The README's How it works now has "The rules are files too." (githost main 482d3a99). The front page takes it with design-director's rework, since its copy follows the README.
