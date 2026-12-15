# web-account: the account, organization, agent and settings pages

web-account (started 2026-12-15 by platform-lead). Ports the pages below off web's PENDING list
onto auth's, Tenant's and Repo's typed clients, each call with the viewer's seal through
`services.withSeal`. plat-web reviews the code, port-review compares each page with main, and
platform-lead merges. The pattern and the call map are in web-port.md; this notebook keeps what is
particular to these pages.

## Status

| Page | State | Proposal |
| --- | --- | --- |
| /settings/profile | approved by plat-web; with platform-lead to merge | web-account/1 |
| /orgs, /orgs/[org]/people, /orgs/[org]/teams | next | |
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

- Org lists page by cursor (design-head, web-port.md 2026-12-15): Previous/Next, the count only
  where rest gives one cheaply.
- The profile's login is the Account's own (plat-web): `me` is identify's display hint.

## States to seed (for the real serve, replacing the mocks)

- auth: a person whose profile has a name and bio, and a site administrator (ada); the 422 for a
  bio over 160 is auth's own. Owner: plat-retire.
