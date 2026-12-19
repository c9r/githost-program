# What an agent may use, for its page (keys-store, 2026-12-17)

From #393 journey 3 and keys-lead's queue: the agent page's header says which saved keys the agent may use, across
repositories (name, repository, who gave it, last used), and whether it holds its owner account's Claude login lease, each with
"Change" one step off (the key's own page). stream-ux builds the header; design-head draws it.

**State:** githost `proposal/keys-store/agent-keys-1` at 8caad1130, with rev-auth (the auth route) and keys-lead. Suites
pass (repo 2590, auth 115+893, web 587).

## What was already there

Tenant's `GET /reach/agent-keys/:accountId/uses` (8a037f874) was a person-facing read already: the agent, its chain or
its home's owners, on a full credential; 8 repositories a page, each asked of its keys object, named by the directory,
with `mayTakeAway`. Nothing in api or web called it. keys-lead's note on #393 thought only containers read the list, so
the gap was smaller than it looked.

## What the branch adds

- `Keys.Given.lastUsedAt`: when the agent last sent a request with the key (`keys_used`, agent rows, refused uses
  don't count). The scan is of one repository's `keys_used` for one agent, with no index on `who_id`; that table is one
  row per hour per user, host and call, and cleaned up, so fine for now.
- The tenant read names each key's giver (`givenByLogin`: a login, or an agent's `owner/name`), from the same one
  directory batch (`namedByIdsWithRepos`).
- auth `GET /claude-login` at an account: `{kept, holder: {agentId, until} | null}`, for the account's own people
  (`requireRole member`: the person, or an org member). The lease lives at the login's account, which owns the agents
  that may hold it, so the page asks the agent's owner. The engine's POST still never says who holds it.
- web `readAgentKeys(s, agent, after)` (`apps/web/src/lib/account/agent-keys.ts`): both calls at once, 2 subrequests;
  a 401/403/404 leaves that part null. Each row has `href` `/<owner>/<repo>/settings/keys/<number>` for Change.
- Ask wording per journey 5: "<agent> would like <NAME> in <repo>", reason "would like a key".

## Not done

- No REST/MCP route for an agent's keys: web reads Tenant directly, as the rest of the agent page does. Add one if an
  agent or a tool needs it.
- docs/using: the agent page's section comes with the page (stream-ux).
