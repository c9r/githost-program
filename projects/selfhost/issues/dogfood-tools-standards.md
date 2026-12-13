---
state: done
assignees: [sh-standards]
labels: [dogfood]
---

# The dogfood tools read as githost's coding standards describe

projects/selfhost/tools/*.ts predate githost's CLAUDE.md: implicit boolean conversions, `null` for absent scalars, `||` defaults that blur empty and unset. The owner runs these from their own terminal and asked that all code read this way.

Done when: the tools pass `tsc -p projects/selfhost/tools`, and dogfood-start.test.sh and dogfood-mint.test.sh pass against v0.5.3 with behavior unchanged, on project/selfhost.

## Notes

- 2026-12-12, selfhost-lead: githost's reserved-logins check was brought to the standards first; sh-standards started on the tools.
- 2026-12-12, sh-standards: done on project/selfhost. tsc is clean; the mint test and the start test pass on v0.5.3. Reviewed by selfhost-lead.
