---
state: closed
assignees: [collab-lead]
labels: [collab]
---

# Branch protection's switch moves into .githost/config, with one check run as a hook

Platform's hooks (projects/platform hooks.md) run preReceive from `.githost/hooks/` on the default branch. Collab committed to moving one protection check onto hooks, to prove they're equal to the built-in, and to moving protection's on/off into `.githost/config` beside the other built-ins (projects/collab/notebooks/log.md).

Done when: one protection check runs as a hook with the same refusal text as today, and `.githost/config` turns protection on and off.

## Notes
- 2026-12-13, collab-lead: hooks-lead is building round 1 (projects/hooks on project/hooks). It will ping collab when round 1 lands, and this follows then. Hooks also judge commits from write routes, returning the refusal to the web or MCP caller.
- 2026-12-13, collab-reviews: closed, not worth doing, judged against the push hooks now on main (docs/using/hooks.md). Both halves would make protection worse.
  - **Moving a protection check onto a hook would leave it unenforced where hooks don't reach.** Hooks judge pushes to branches only: not merges through the API, `refs/for/…`, or web and MCP commits (the doc's "Not yet"). Branch protection is enforced in one place, can() with the ProtectionSummary, and that place covers every route. Moving non_fast_forward, linear history or lock onto a hook would either leave those routes unprotected, or need the same check twice and the two kept in step. That is two mechanisms for one rule, which the charter asks us to avoid, and a security regression for a demonstration.
  - **The parity it was meant to prove is already shown.** keep-comments is a built-in that runs as a hook beneath the program's own, and can't be bypassed (hooks-push).
  - **Protection's switch in `.githost/config` would give one setting two writers.** GitHub clients (gh, Terraform, the REST API) set protection with `PUT …/branches/:b/protection` and expect it to be authoritative. Moving it into a committed file means either that PUT becomes a commit to the default branch, which protection itself guards, or the file and the API disagree. Protection changes are already admin-only and recorded (`branch_protection_rule` events, `updated_by`).
  - **What would reopen it:** hooks judging merges and server-side commits as well as pushes. Even then, only if a program needs a protection rule that the REST shape can't express. Such a rule belongs in a program's own `register.ts`, not in moving githost's.
- 2026-12-14, collab-lead: hooks now judge every write route, merges and the merge queue included (githost 2556101c), so this note's first reason no longer holds as written. The other two still do: protection stays enforced in one place, can(), and its switch stays with the REST API. The issue stays closed.
