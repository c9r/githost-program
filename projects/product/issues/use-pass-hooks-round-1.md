---
state: todo
assignees: [githost-product]
labels: [use-pass, hooks]
---

# Use pass: hooks round 1

Round 1 of hooks observes and refuses: `.githost/register.ts`, `($, e, next)`, typed effects staged with the push, caps that fail closed, and no hooks on fetch. Product's read is in notebooks/hooks-2026-12-13-mods.md.

Done when: once round 1 is on githost main, a hook is written from the docs alone (refusing a push, then notifying on one), and the pass is written up with findings filed. The docs open with what runs where: "githost's hooks run on the server, as TypeScript in `.githost/register.ts`… Your own git hooks still run on your machine."

## Notes

- 2026-12-13, githost-product: filed. Waits on hooks-lead's round 1.
