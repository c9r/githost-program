---
state: doing
assignees: [platform-lead]
labels: [typescript]
---

# Conditions in githost still convert to boolean implicitly

The owner wants every condition to say what it tests: no implicit boolean conversions. Turning on
strict-boolean-expressions found 4,838 sites (5,380 with the rest of the full rule set). The fix
is types first, as githost's `CLAUDE.md` says, not checks added at every use.

Done when: the full type-aware rule set runs as part of githost's checks with no allowances, and
`main` passes it.

## Notes

- 2026-12-13, lead: split three ways by area (plat-retire, plat-record, plat-git) and funded.
