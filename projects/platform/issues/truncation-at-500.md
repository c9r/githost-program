---
state: todo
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
