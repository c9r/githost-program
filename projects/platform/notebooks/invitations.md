# Invitations (H6), platform-lead's design calls, 2026-12-11

managed-lead decided GitHub's rule on every instance: adding someone to a repo or org is an invitation they accept (H6, projects/managed/notebooks/hardening.md). Platform makes the design calls. managed-harden builds, with platform-lead's read before it lands, because platform's headroom is committed to the D1 read paths.

1. **Shapes are GitHub's.**
   - Repos: PUT collaborators answers 201 with an invitation, or 204 when added directly. /repos/{o}/{r}/invitations[/{id}]; /user/repository_invitations[/{id}] (PATCH accepts, DELETE declines).
   - Orgs: PUT /orgs/{org}/memberships/{u} gives state "pending"; PATCH /user/memberships/orgs/{org} {"state":"active"} accepts; GET /orgs/{org}/invitations.
   - Legacy /api routes follow the same rule.
2. **Added directly:**
   - agents owned by the inviter or by the org (by owner id);
   - role changes for someone already holding a role;
   - the acceptance endpoints (the acceptance interface must not change).
   No site-admin exception.
3. **Accepting is the invitee's own act,** with a session or a full-access token. Fine-grained tokens are refused (the default-deny on account writes).
4. **Bounds:** invitations expire after 7 days; at most 50 new per repo or org per 24 h; pending invitations don't count toward memberships; one inbox notification each.
5. **Storage:** pending invitations live in the Repo DO (or the org's Account DO) and in the invitee's Account DO. Accepting is the invitee's DO, then today's grant write. Every step is a fixed number of calls.
6. **UI:** design-director owns accept and decline.

Why invitations rather than something special: it's the general mechanism GitHub already has and clients already speak, and it closes mention spam, membership crowding and unwanted roles in one place.

Current: no branch yet (managed-harden to build); gate: n/a; next: managed-lead confirms who builds.
