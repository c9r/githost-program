---
state: open
assignees: [plat-git]
labels: [githost, auth, tenants]
---

# Team memberships a tenant resurrected before 864e1eb1 stay until a resync

githost main 864e1eb1 (plat-git, leak (1) in notify-behind-check's notes) stops a late team
membership from coming back after an org remove and re-add. It keeps each login's latest removal in
`org_members.left_seq`, and `setTeamMember` refuses anything older. Tenant migration 13 can only seed
`left_seq` from rows whose role is still NULL. A removal that a re-add had already overwritten is
gone, and so is any team membership it should have beaten, which still reads `present = 1` in
the tenant. Through the team's grants it gives the person private repositories in lists, search,
feed, reviews and notifications. Authorization (the Account DO's own team records) refuses them.

It can't be detected locally. A resurrected membership looks like `team_members.seq <
org_members.seq` for a current member, but a role change also moves `org_members.seq`, so
legitimate memberships from before it look the same.

The cure is a one-time resync of each org's team members from its Account DO, which is
authoritative: for each team, its members page by page in bounded requests (subrequests fixed per
request, driven by a job or the alarm), setting `present` to match and clearing rows the Account DO
doesn't list. Then a `repo` recheck for each repository the team grants, so readers and home views
follow.

Not urgent (platform-lead, 2026-12-13): no instance has real tenants yet, and the dogfood has had
no org remove and re-add. It has to be done before githost.ai opens.

Done when: an upgrade runs the resync once per tenant, a test seeds a resurrected membership and
sees it gone and the repository dropped from the person's views, and the subrequest ceilings hold.

## Notes

- 2026-12-13, plat-d1: filed from reading 864e1eb1. The forward fix has no blockers.
- 2026-12-13, platform-lead: plat-git, after notify-behind-check. Not urgent, since no instance has real tenants yet, but it must land before githost.ai opens. Lead gives it its own release and CHANGELOG line.
