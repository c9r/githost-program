---
state: done
assignees: [plat-retire]
labels: [security, scale]
---

# A role granted through a team past the 500th is silently denied; several listings stop at 500

`policyFor` loads a repository's team grants with `LIMIT 500` (`apps/gateway/src/repo/access.ts:211`, githost main 54d15cb8). A person whose only grant comes through a team past the 500th is denied, with no error anywhere. That's an authorization answer that depends on row order.

These stop at 500 with no paging and no sign that more exist:
- a repository's collaborators and team grants (`repo/access.ts:232,243`);
- an org's teams (`accounts/account.ts:3062`);
- a team's members (`account.ts:3145`);
- an account's memberships (`account.ts:3172`).

Done when:
- Authorization looks up the caller's own teams' grants with an indexed query: no cap, and no load of every grant.
- Each listing pages, with a cursor or `Link` headers as GitHub does, or refuses the 501st grant at write time with a clear error.
- A test with 501 teams shows the 501st team's grant works.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 6).
- Widened by platform-lead: sweep the gateway for any other cap that silently drops rows a decision depends on.
- Closed by plat-retire, 2026-12-13: githost main cbf7a22c.
  - **Authorization.** `policyFor` reads no team grants. `Repo.access()` and `subjectHere` read the grants of the teams the owner's view names (the caller's and its chain's) by team id. That's `teamGrants`, over a new index, Repo DO migration access/3. Every path that pairs a policy with an owner view goes through one of the two: `authorizeAll`, `authorizeAs`, `narrow`, search, `handBack`, and v3's `roleOfLogin`, which now makes one `access` call. The other `policy()` callers have no memberships: jobs, CI's internal reads, a parent's visibility, and `writesHere`.
  - **Listings page from SQL.** By `page`, or `after` with a Link `next`:
    - an org's teams;
    - a team's members;
    - `/user/orgs` and `/user/memberships/orgs`;
    - a repository's teams;
    - direct collaborators, aligned with the Tenant's people cursor.

    Assignee, reviewer, team and membership checks are point lookups.
  - **What the sweep checked**, cap by cap (file and line on the old main):

    | Cap | Feeds | Verdict |
    |---|---|---|
    | `repo/access.ts` policyFor `LIMIT 500` | `can()` | fixed: indexed lookup |
    | `pulls/protection.ts` listRules and pruneRules `LIMIT 200`, protectionSummary `slice(0, 100)` | push checks, merge gate | fixed: rules read by key; `PUT …/protected` and `POST /api/repos` refuse past 100 patterns with 422 |
    | `pulls/gate.ts` latest verdicts `LIMIT 100` | approvals, and the "changes requested" block, which failed open | fixed: no limit; 422 for a new reviewer past 100 |
    | `pulls/owners.ts` `LIMIT 100`; `pulls/store.ts` `teams.slice(0, 100)` | CODEOWNERS team approvals | fixed: no limit, bounded by the reviewer cap |
    | `pulls/store.ts` trackBranch `LIMIT 100` | each tracked pull request's new head | fixed: 422 past 100 open pull requests from one branch |
    | `repo/decisions.ts` withdraw and settle, `LIMIT 10` per holder | open review decisions | fixed: the limit is the write cap, 50 |
    | v3-orgs `findTeam`, v3-invitations membership, issues' `collaborators()` | team, membership and assignee checks | fixed: point lookups |
    | agent chains `slice(0, 8)`, delegation `MAX_CHAIN`, `MAX_GRANT_REPOS`, held invitations `LIMIT 100`, `MAX_AUTHORIZE_REPOS` | chain caps, grants, invitations | safe: each refused at write or throws |
    | `membershipOf` (ownerView) | teams | safe: no limit |
    | Tenant `readersOf`, `roles()` `slice(0, 64)` | notifications, display | not decisions |
  - **Tests.**
    - team-grants.test.ts: a member of only the 501st team writes. Every listing pages through 501 rows by `page` and by `after`.
    - decision-caps.test.ts: one test per sweep fix.

    Each fails on the old code.
  - **The gate**: fmt, paths, lint, tsc, unit, api/1, api/2, web, battery, upgrade, gh and serve passed. After rebasing over main's issue-index change: fmt, paths, lint, tsc and unit again.
  - **Behavior changes**, in CHANGELOG and docs/api:
    - The listings link `next`, `prev` and `first`, not `last`.
    - `GET /user/memberships/orgs` lists pending invitations first, 100 a page.
    - A repository's teams are matched by team id, so a stale grant isn't listed.
  - **Left as is:** `GET /orgs/:org/members?role=admin` filters admins from the first 1,001 members. It's a listing, not a decision.
