---
state: done
assignees: [githost-product]
labels: [shaping, inventory]
---

# Shape grants on paths

PLAN step 6: path rules on writes are tried as a hook first, and a built-in path grant follows only for what a hook can't carry (reads, and authority that has to hold when a hook is wrong). docs/program/index.md promises "may write projects/docs/**". Hooks round 1 is landing, so this is next to shape.

Done when: the shape is written in a product notebook, with what it is, what it isn't, who builds which part, and what done means. VISION and PLAN point to it, and the builders' issues are filed.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory.
- 2026-12-13, githost-product: shaped in notebooks/path-grants-2026-12-13.md. Builders' issues: projects/platform/issues/path-grants.md, projects/collab/issues/path-grants-routes.md, and a note on projects/design/issues/grants-page.md. PLAN and VISION point to it.
