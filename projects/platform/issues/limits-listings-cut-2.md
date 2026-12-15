---
state: done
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
- 2026-12-14, plat-md: done (the API and MCP rows; the web rows are design's), landed on githost
  main as 669721c8. Each row:
  - `/api/orgs` members, teams, team repos, team members: **pages.** Each reads one more than the
    page and answers `Link: <…?after=&limit=>; rel="next"` when there are more (api/orgs.ts
    pageOf; docs/api/accounts.md).
  - v3 org members `role=`: **fixed.** The role filters in the read (Account.members `role`), so
    owners past the first 1001 members are found; a page past 1000 is still refused with 422 saying
    so. Test: test/listing-caps-2.test.ts, 1200 members with the owners last.
  - Push-hook runs (100): **pages.** `?before=<run id>` and `Link: rel="next"`; a repository keeps
    10,000 (docs/using/hooks.md). Test: 250 runs paged whole.
  - Runner jobs (20): **says.** `jobs_truncated` (docs/api/runners.md).
  - Agent `narrowed` (100): **says.** `narrowed_truncated` on GET /api/v3/users/:agent.
  - Conversations: timeline events (200 a page span) say `events_truncated` (the rest on
    …/issues/:n/events); a subtree count says `incomplete` at 1000 issues (32 levels kept: a tree
    that deep is past any plan's, and a parent cycle stops there); late children say `late_more`.
  - MCP `search`: says `matches_truncated` when a file or the result had more matching lines. MCP
    `show_project`: `changed_more` and `doing_more` count what the view leaves out (docs/api/mcp.md).
  - Record: a project page says `activity_more` (the root's activity is the engine's window of
    recent commits, kept); `issues.for_you_more`; `decisions.decided_more` (docs/api/record.md).
    Kept, with why: the engine's own windows (For you 50/20 a file, notes 20, per-project commits
    20) are summaries of files and history a reader opens whole; record-caps owns them.
  - Branches' `pull`: **fixed.** The branch list asks for the open pull requests of the page's own
    branches (PullQuery `heads`), however old, and only same-repository ones. Test: a pull 150th by
    update is still found on its branch.
  - Head checks (50 contexts): **says** `truncated` (docs/api/pulls.md). Delegated approvals shown
    (20, no review rule): kept, display only; with a rule, the gate counts them all.
  - Pull commits (250): already documented as GitHub documents it (docs/api/pulls.md): kept.
  The v3 members change met main's exact total (6a8eaffd) on rebase: 97164734 reads up to 1001
  of the role, so the total stays exact.
