---
state: todo
assignees: [plat-md]
labels: [limits, api]
---

# More listings stop at a cap and don't say there's more

Following listings-cut-without-saying (done), the audit found these:
- `/api/orgs` members, teams, team repos and team members return a bare array (members default
  100, at most 500, clamped by `api/http.ts:76`) with no "more" (`apps/gateway/src/api/orgs.ts:171,218,241,254`).
- `apps/gateway/src/api/v3-accounts.ts:425`: the org members `role` filter runs after a 1001-row
  read, so owners past that are missed and the page looks complete.
- Push-hook runs list the newest 100 with no cursor (`api/v3-pushhooks.ts:11`, `pushhooks/store.ts:112`).
- A runner shows its newest 20 jobs (`runners/runners-routes.ts:146`).
- An agent's `narrowed` list stops at 100 (`accounts/account.ts:858`).
- Conversations: 200 timeline events per comment page, with no cursor (`conversations/read.ts:215`);
  subtree counts read 1000 rows and 32 levels (`:649`); late children stop at 20 (`:688`).
- MCP: search keeps 5 matches per file and 100 in all (`mcp/tools.ts:684`); the project status view
  cuts `changed` to 10 and `doing` to 5 (`:3011`).
- Record: For you 20 (`repo/record.ts:2966`, engine `record.rs:257`), decided 10 (`:3062`),
  activity 30 (`:227`), notes 20, per-project commits 20.
- Branches' `pull` field looks at the 100 most recently updated open pulls, so older ones show
  `pull: null` (`code/routes.ts:468`).
- Head checks summary shows 50 contexts (`pulls/checks.ts:18`); delegated approvals shown 20
  (`pulls/gate.ts:185`). Display only.
- The pull commits list stops at 250 (`pulls/routes.ts:1390`): GitHub documents the same cap.
  Documenting it would make it SAYS.

Done when: each pages or says it was cut (a total, `truncated`, or `incomplete_results`), as the
earlier issue did.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
