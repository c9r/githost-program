# web-account: the account, organization, agent and settings pages

web-account (started 2026-12-15 by platform-lead). Ports the pages below off web's PENDING list
onto auth's, Tenant's and Repo's typed clients, each call with the viewer's seal through
`services.withSeal`. plat-web reviews the code, port-review compares each page with main, and
platform-lead merges. The pattern and the call map are in web-port.md; this notebook keeps what is
particular to these pages.

## Status (web-account, 2026-12-15, after /13)

| Pages | State |
| --- | --- |
| /settings/profile, /orgs, org people and teams, runners | merged (/1–/3) |
| settings/agents, org agents, watching, tokens, notifications, billing, org settings and invitation, /new | merged (/5–/7) |
| /repos; the repository's people, invitations, settings (General, Access, Branches, branch rule); /settings/repositories and the org's (restore) | merged (/8, 02686b015) |
| /8's follow-ups (tab counts, expired invitations, /repos pager, Access limitedBy) | merged (/9) |
| /agents (Users and agents), /agents/[...name]/sessions/[id] and its tails | merged (/10, /11) |
| /agents' Users list fixed forward (plat-web's /11 review: the 100-id batch, the refused cursor, admins merged and cut, admin-principals) | merged (/13) |
| /agents/[...name] (agent and person profile), /-/profile/[...name] | /12 at 7e77e9fd9, with plat-web and port-review |
| /organizations/new | after auth's POST /service/accounts |

Open gaps of mine and what closes them:
- repo-row-facts: row-facts-1 (plat-git). design-head: /repos keeps its rows until it lands.
- token-repo-check: token-repo-check-1 (ReadsClient.readable).
- watch-purge: collab-watches-port.
- repo-people: maintainers can't see a repository's teams (Tenant).
- agent-repos: an agent's repositories are read only by it, its chain and its home's owners
  (requireAgentReader); /agents' rows and outsiders' view of an agent's page wait (plat-git).
- person-repos: a person's grants at other Tenants, for anyone but them (plat-git).
- admin-principals: a site administrator's whole-directory /agents with counts (plat-git).
- agent-activity (settings/agents rows): agent-summary-1's /feed/agents may close it; not yet read.

Open questions:
- The Access grant follows the posted action (invite a person, grant an agent, or change a
  grant). plat-web and I agree the safeguard, if it's wanted, is the Tenant's: putAccess
  refusing a direct grant to a person who has none. That's plat-git's call.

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

- A session page (/11): `current` is live and not renewed by another; a renewed session that's
  still stopping isn't the agent's, so its budget isn't shown there. Transcript chunks are cut at
  the last newline, `next` moved back by the dropped bytes. The tail polls /-/read/transcript and
  /-/read/session, backing off and pausing after six failures, and stops on 401 and 404.
- An agent's activity is its home's (Tenant.agentActivity, kinds the page shows; the home derives
  the chain), re-checked with POST /reads/readable. Where the home refuses the viewer (outside
  the chain), the merged reads with actorId stand in: the viewer's repositories only.
- /agents' Users list is the Tenant's /reach/users plus the site administrators in the same login
  range, merged and cut at the page, next after the last row shown (main's principalsShown). The
  viewer's own row stays (design-head). "Writes every repository in acme · admin on orbit"
  (design-head). One directory batch names people, admins and at most 100 repositories.
- An agent's Credentials card (design-head, /12): live tokens with their expiry (attention in the
  last two weeks), Manage tokens in Settings (per token), and Revoke <name>... behind a Confirm;
  rotate-all is gone, as auth has none. It shows to whoever auth lets list the tokens.
- A served page never calls the gateway (the middleware), so a page can't be split between web
  and the gateway: a page waits whole, or ports whole with gaps.

## States to seed (for the real serve, replacing the mocks)

- repo (Tenant): the acceptance org with ada as owner, grace and the agent acceptance/scout as
  members, hopper invited (pending), two teams (Core, 2 members; Reviewers, 1), base role read;
  ada's home Tenant hearing from the org as its owner. Owner: plat-git.
- auth: a runner each for ada (r1, laptop) and the org (r2, rack); repo: their RunnerQueues with
  scout's running session, a folder, a done job and a failed one. Owners: plat-retire, plat-git.
- auth: the acceptance org's public profile (name "Acceptance"). Owner: plat-retire.
- auth: a person whose profile has a name and bio, and a site administrator (ada); the 422 for a
  bio over 160 is auth's own. Owner: plat-retire.
