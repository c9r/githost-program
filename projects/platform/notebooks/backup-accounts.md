# Backup's accounts half: an org's people and teams (plat-webhooks, 2026-12-15)

Rows B-26..B-30 in githost tests/parity/backup.ts. Proposed as githost
`proposal/plat-webhooks/backup-accounts-1`, on main 72ce7f684.

## What's served

api serves main's paths over the org's Tenant (apps/api/src/rest/org-people-ops.ts). These are what scripts/backup.ts calls:
- `GET /api/orgs/:org/members`, `/teams` and `/teams/:slug/members`: the org's members and site administrators; 404 for anyone else.
- `POST /api/orgs/:org/teams` and `PUT /api/orgs/:org/teams/:slug/members/:login`: the org's owners and site administrators. A member gets 403, anyone else 404.
- `PUT /api/admin/orgs/:org/members/:login {role}`: site administrators only. The member is added as they were, with no invitation.

## Decisions

- **A site administrator counts as owner, as on main.** The caller's standing comes from the Tenant (membersWhich on their seal, which answers 404 outside). When that falls short, api asks auth once whether they're a site administrator (a person on their own full credential). If so, it calls the Tenant on api's S(api, admin) instead of their seal.
  - The Tenant's member and team routes list that claim in their table: GET members, GET/POST teams, teams/which, GET and PUT team members.
  - tenant-auth's `requireOwnerOrAdmin` and `requireInsideOrAdmin` accept that claim and nothing else.
- **A direct member add is new in the Tenant:** `PUT /reach/members/:id/restore`, opened only by S(api, admin). It writes the member with the role they had and drops any open org invitation for them. It refuses last-owner (409) and anyone but a person (422). The member's home hears it in the request.
- **teams/which now also takes a principal inside the org**, so routes that name a team by slug can resolve it. Before, it was service-only. A stranger gets 404.
- **Pages are at most 100, the Tenant's page**; main's were 500 (B-27 reads "different"). `after` is still a login or slug, resolved to an id: the login in the same directory read as the org, the slug through teams/which.
  - backup.ts stopped at the first page shorter than 500, so against the system it would have kept only the first 100 members.
  - It now pages every org list until an empty page.
- **Slugs are the Tenant's** (lowercase letters, digits, dashes). Main allowed `_`. No data moves from main, so no backup carries one.

## Subrequests

These are beyond the caller's 3, declared in apps/api/src/routes.ts and checked in routes.test against `ROUTE_CALLS`:

| Route | Subrequests |
|---|---|
| GET members | 5 |
| GET teams | 5 |
| GET team members | 6 |
| POST teams | 4 |
| PUT team member | 5 |
| PUT admin member | 3 |

Each one is:
- the org and any login named, in one directory read (1);
- membersWhich (1);
- the site-admin check (1, only for someone outside);
- teams/which (1, only when a slug is named);
- the Tenant's own call (1);
- the page's names (1).

## Left

- plat-d1 builds `PUT /api/repos/:r/teams/:slug` (B-13, team grants) on `teamIdOf` and `standingOf`, exported from this file.
- config/check failed on main (`admin-signin.ts` imports directory/d1). That's plat-d1's fix, not this change.
