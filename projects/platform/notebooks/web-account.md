# web-account: the account, organization, agent and settings pages

web-account (started 2026-12-15 by platform-lead). Ports the pages below off web's PENDING list
onto auth's, Tenant's and Repo's typed clients, each call with the viewer's seal through
`services.withSeal`. plat-web reviews the code, port-review compares each page with main, and
platform-lead merges. The pattern and the call map are in web-port.md; this notebook keeps what is
particular to these pages.

## Status

| Page | State | Proposal |
| --- | --- | --- |
| /settings/profile | approved; port-review: same as main; with platform-lead | web-account/1 |
| /orgs, /orgs/[org]/people, /orgs/[org]/teams | approved; with platform-lead and port-review | web-account/2 |
| /settings/runners(/[id]), /orgs/[org]/settings/runners(/[id]) | with plat-web and port-review | web-account/3 |
| /settings/agents, /orgs/[org]/agents | next (/4); gap "agent-activity" asked of platform-lead | |
| /orgs/[org]/invitation | after plat-git's reviews-kind-1 merges (invitee lists theirs at the org's Tenant) | |
| the other /settings/*, /agents/*, /orgs/[org]/*, /new, /repos, repo people/invitations/settings | to do | |

## Shape (from web-account/1, approved by plat-web)

- `Services.viewerId`: the viewer's account id (their Account ref), null for a stranger.
- lib/account/read.ts: `viewerRef`, `viewerAccount`, `saveProfile`, `ownerLogin`, `isWhole` (the
  Account's Val against its public view). Each Account call goes through `withSeal` and spends
  the budget once.
- auth's mock (apps/web/test/mock/auth.ts) grows by page, self-contained (its types are stripped),
  with answers from auth's own fixtures passed in as text bindings (auth-worker.ts).
- Each page goes into ui.test's PAGES (axe in both themes and both widths) and gets a focused test
  of its behavior.

## Decisions

- The org pages read Tenant's and auth's clients directly (lib/account/orgs.ts), not rest's
  GitHub-shaped getOrg/orgMembers: those drop the member's role and the org's display name, which
  the pages show (web-account, 2026-12-15).
- Keyed paging: Pagination's keyed mode (Previous/Next) with lib/paging.ts keyAt/keyLinks, which
  keep the earlier pages' keys in `?trail=` because a Tenant list reads forward only.
- An agent viewer lists no organizations on /orgs: it has no home Tenant (as rest's userOrgs).
- Runners' online state reads auth's lastUsedAt, touched on each runner seal (60 s claims), so it
  matches main without the RunnerQueue's seenAt in the list. The detail reads the queue too.
- createAgent and restoreAgent mint the agent's token (auth's FIRST_TOKEN/RESTORED_TOKEN) by
  design (plat-retire): web shows it once in the POST's response, with what TokenCreated says it
  is, instead of main's redirect to the tokens page, which would leave an unseen live token.
- Revoking an agent is POST /revoke on its own Account with the person owner's seal; it cascades
  to the agents it made. Org owners aren't accepted there yet (plat-retire's list), so an org's
  owner can't revoke or restore its agents until then.
- A team's repository count stays absent: the gateway never sent one, so it's no gap.

- Org lists page by cursor (design-head, web-port.md 2026-12-15): Previous/Next, the count only
  where rest gives one cheaply.
- The profile's login is the Account's own (plat-web): `me` is identify's display hint.

## States to seed (for the real serve, replacing the mocks)

- repo (Tenant): the acceptance org with ada as owner, grace and the agent acceptance/scout as
  members, hopper invited (pending), two teams (Core, 2 members; Reviewers, 1), base role read;
  ada's home Tenant hearing from the org as its owner. Owner: plat-git.
- auth: a runner each for ada (r1, laptop) and the org (r2, rack); repo: their RunnerQueues with
  scout's running session, a folder, a done job and a failed one. Owners: plat-retire, plat-git.
- auth: the acceptance org's public profile (name "Acceptance"). Owner: plat-retire.
- auth: a person whose profile has a name and bio, and a site administrator (ada); the 422 for a
  bio over 160 is auth's own. Owner: plat-retire.
