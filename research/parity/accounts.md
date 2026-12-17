# Parity: people, organizations and their agents

What the old path offered around who's who and who may do what, and where each capability stands on
githost main at the baseline (`884a0e5a04`, 2026-12-17). Exercised on the shared parity instance (the
split system, `pnpm demo:system`, seeded), signed in through the page as ines (first site administrator,
Orbit SSO), as rhea and pat (by one-time sign-in links ines made), and through REST and MCP with tokens
the way an agent works. The old path is the tree before the old gateway went (`f6fe9cd6ab^`): its
gateway routes, its pages, and the MCP tools it served.

Status: **works** (did it, it held), **partial** (some of it), **missing** (the old path had it, main
doesn't), **never landed**, **not exercised** (couldn't be, and why). TODO marks rows not yet
exercised in this pass.

Owners are directories under `projects/` in the program repo.

## Sign-in, instance and identity

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Sign in with a provider (OIDC) | `/signin`, gateway signin/flow | works | Clicked "Continue with Orbit SSO" on /signin, chose ines at the IdP, landed on the home page signed in. Same for rhea and pat by their links. | | platform |
| Sign in with a login and token | `/signin` name + token form | TODO | | | platform |
| Sign out | `/signin/out` | TODO | | | platform |
| One-time sign-in link (admin makes it, person opens it) | settings/instance/sign-in "Create link"; `/signin/link` | works | As ines, made a link for rhea and for pat on Instance sign-in (shown once, "Copy it now"). Opened each in a fresh browser: "Sign in as rhea… It works once", continued with Orbit SSO, signed in as rhea; her provider is now linked. | | platform |
| Linked sign-in methods: list, link another, unlink | settings/sign-in | partial | Page lists ines's one identity (Orbit SSO, email, linked, last used), offers "Link Orbit SSO", and says the only method can't be unlinked. Linking a second provider and unlinking can't be exercised: the instance has one provider. | Unlink not exercised (one provider only) | platform |

## Organizations

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Create an organization (page) | organizations/new | works | Filled login, display name, base role; "Create organization" went to the new org's page, ines its owner. | | platform |
| Your organizations list | orgs/index | works | /orgs lists geo and routing (and the new org) with ines's role; as rhea, lists geo as Member. | Pending invitations aren't shown here (see invitations) | design |
| Org profile page with its repositories | `[org].astro` | works | /geo lists its five repositories; the new org shows "no repository you can see" before one is made, then pa-repo. | | design |
| Org description | orgs/[org]/settings, description | works | Saved a description: "Done. The description is saved." | | platform |
| Org base role | orgs/[org]/settings, base | works | Set base role to Read: "Members now get read on every repository." Repo People then shows rhea "read, as a member". | | platform |
| Add a person to an org (invites them) | orgs/[org]/settings, member | works | Added rhea and pat: "invited… They join once they accept." Listed under Invited with expiry, and in REST `GET /orgs/{org}/invitations`. | | platform |
| Add an agent to an org (joins at once) | orgs/[org]/settings, member | works | Added ines/parity-accounts: "is a member" at once; REST members lists it. | | platform |
| Make a member an owner / change role | orgs/[org]/settings, member role | TODO | | | platform |
| Remove a member | orgs/[org]/settings, remove-member | TODO | | | platform |
| Cancel an org invitation | orgs/[org]/settings, cancel-invite | TODO | | | platform |
| Accept / decline an org invitation | orgs/[org]/invitation | works | As rhea, /orgs/parity-accounts-org/invitation showed "ines invited you…", Accept took her to the org: "You're now a member". As pat, Decline: "Declined your invitation". | | platform |
| An org invitation reaches the invitee | gateway v3-invitations delivered an "Invitation to join {org}" notification to the invitee's inbox (or the agent's owner's) | missing | Invited rhea and pat to parity-accounts-org. Neither's Notifications shows it (each shows only an earlier repo invitation for their agent); /orgs doesn't list pending invitations either. The only way in is knowing the URL /orgs/{org}/invitation. GitHub notifies and shows a banner on the org page. | Org invitations aren't delivered to the inbox or surfaced anywhere the invitee looks | platform |
| Create a team | orgs/[org]/settings, team | works | "Team pa-team created." Listed under Teams; ?team=pa-team opens it. | | platform |
| Add / remove a team member | orgs/[org]/settings, team-member / remove-team-member | partial (remove TODO) | Add: "ines/parity-accounts joined pa-team", and repo People then says "via team pa-team". | | platform |
| Grant a team a repository | orgs/[org]/settings, team-repo | works | Granted pa-team Write on pa-repo: "pa-team now has Write". Repo Access lists the team with Write; my agent's write shows "via team pa-team". | | platform |
| Delete a team | orgs/[org]/settings, delete-team | TODO | | | platform |
| Teams page | orgs/[org]/teams | works (read-only, as before) | Lists teams and member counts; read-only on the old path too. GitHub's team page (members, repos, nested teams) isn't offered; settings carries members and repos. | A team's own page (GitHub has one) | design |
| Org people page | orgs/[org]/people | works (read-only, as before) | /orgs/geo/people lists ines as Owner; "Add a person" goes to settings. | | design |
| Org audit log | orgs/[org]/settings/audit-log | partial | Lists role, repository and branch-rule changes with who and when. Entries name agents by number ("role · geo/atlas for account 1099511628810") and show raw JSON before/after (`{"role":"read","refs":null,"paths":null}`), so a person can't read who got what. Filters: TODO | Readable subjects and values | platform |
| Org issue types | (not on the old path; new) | TODO | Page lists Task, Bug, Feature with Disable/Edit/Delete and a create form. | | collab |
| Org deleted repositories | orgs/[org]/settings/repositories | TODO | | | platform |

## Repository access

| Capability | Old path | Status | Evidence | Missing | Owner |
|---|---|---|---|---|---|
| Give a user or agent a role on a repository | settings/access, add | works | "Add users or agents" opens the form (login, role, refs, folders). Added my agent as Write: "can now reach the repository as Write". | | platform |
| Limit a writer to refs and to folders | settings/access, patterns / paths | works | Gave my agent Write limited to `refs/heads/agents/*` and `docs/`. Pushing to main as the agent: refused, "outside this agent's ref scope". To agents/ok changing only docs/: accepted. To agents/bad also changing top.md: refused, "grant allows writing docs/ only; this changes top.md". | | platform |
| Invite a person to a repository | settings/access, add (a person not yet reaching it) | works | Added pat as Write limited to `refs/heads/pat/*`: "pat is invited as Write… once they accept"; listed under Invited with expiry. | | platform |
| Accept / decline a repo invitation | [owner]/[repo]/invitations | TODO | | | platform |
| Give a team a role on a repository from the repo | settings/access, "Add team" | partial | The page has no "Add team" control (only a team's Remove…). The action still answers: posting action=add-team set pa-team to Read. From the org settings a team can be granted a repo. | The "Add team" control on the repo's Access page | design |
| Change / remove a user's role; cancel invite; let back in | settings/access | TODO | | | platform |
| Repository people page | [owner]/[repo]/people | works | Lists who has a role and where it comes from: ines as org owner, my agent "via team pa-team · also read, as a member", rhea as member. | | design |
