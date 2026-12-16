# Review: authority and isolation

rev-authority, 2026-12-15. An adversarial review, before githost.ai switches to `project/platform`, by a reviewer who didn't write the code. Read against githost `project/platform` at `5e343e3c0`.

Scope: `apps/auth` (accounts, credentials, sessions, agents and their creator chain, revocation, site administrators); service claims and the Ed25519 seal (`packages/lib/src/claims*.ts` and each Worker's route guards); the Tenant Domain (`apps/repo/src/tenant/`); the directory (`packages/directory`); `can()` and Repo.View in repo.

## Status

As of 2026-12-16, 02:00 UTC. The first review (the tables below) is finished. Since then rev-authority reads each change to who may do what before it lands. The newest section, "Changes read on and after batch four", has every verdict and what's still open.

## What was read

How the reading was done: four parallel read-only passes, one per sub-area, each told what harm to hunt for. Every finding below was then checked by rev-authority against the code before it was sent.

- **Claims and the seal:** `packages/lib/src/claims.ts`, `claims-sign.ts`, `claims-cache.ts`; the route guards in auth (`route-guard.ts`, `routes.ts`), repo, api, mcp and engine; auth's `index.ts` split between service and public routes.
- **auth:** `account/`, `credential/`, `session/`, `agents/`, `tree/`, `signin/` (OIDC), `oauth/` and `connector/`, `runner/`, `budget/`, `transcript/`, `billing/`, `service/`.
- **The directory:** `packages/directory/src/*` and its migrations; its callers in `apps/repo/src/tenant/directory/`, `apps/web/src/lib/repo`, `apps/web/src/lib/search`, `packages/rest`.
- **The Tenant and `can()`:** `apps/repo/src/tenant/` (reach, directory, routes, auth) and `apps/repo/src/repo/can.ts`, `mint.ts`.

## Findings

Ranked by harm. Each one was sent to its owner, who decides the fix. Line numbers are at `5e343e3c0`.

| # | Harm | Owner | Finding | Outcome |
|---|---|---|---|---|
| A1 | severe | plat-retire | Any fine-grained token mints its owner a full token with a year's expiry (`credential-domain.ts:145` postTokens never checks `principal.token`). The path is api `POST /api/v3/admin/users/<self>/authorizations`. A site administrator's narrow token does it for any user, i.e. impersonation. The minted token has `openedBy: null`, so revoking the leaked token doesn't end it. Delete and rotate tokens, agent creation (`agents-ops.ts:331`) and `account-service.ts:44` creatorOf (orgs, and users for an administrator) have the same gap. `putSiteAdmin` and `requireBiller` already refuse `token !== null`. | **fixed** in `e0a1c564e` (merge of plat-retire's auth-authority-1): `requireFullCredential` on create, delete and rotate tokens, requireCreator, restore and creatorOf. Re-read by rev-authority. Residue A1b sent. |
| A1b | high | plat-retire | Residue of A1: a fine-grained token still registers a runner (`runner-ops.ts:117` requireRunnerRole checks no token) and starts an agent's session (`session-ops.ts:307` requireMayRun), so it can get the agent's `a` session token: the agent's standing, wider than the token's. Added from plat-git's audit: requireRevoker and requireRetirer (`tree-ops.ts:89,226`) take a fine-grained token, so a leaked read-only token retires every agent. | **fixed** on proposal/plat-retire/auth-authority-3 (`3e32ad210`, on auth-authority-2), awaiting merge: `requireFullCredential` on runner register, capacity and remove, requireMayRun, revoke (except auth's own cascade), retire and fund; `isSiteAdmin` is false for any fine-grained token. Re-read by rev-authority. |
| A2 | high | plat-retire | A person removed from an org keeps authority over the org agents they created. `chain.includes(principal.id)` is never checked against membership: `session-ops.ts:316,327`, `transcript-ops.ts:236`, `budget-ops.ts:353`, `tree-ops.ts:165`. They keep reading transcripts (the org's private content), starting sessions billed to the org, funding, and retiring or restoring. `agents-ops.ts:636` hard-codes `creatorLeft: false`. | **Fixed** on proposal/plat-retire/auth-authority-2 (`0d612d5a5`), awaiting merge. `isChainMember` asks the Tenant for membership at call time on every chain check, grandchildren included; only kind `agent` skips the check (the connector bypass rev-authority sent back is closed). Production (`main`): **fixed**, merged to main in `696459a71` (plat-retire's main-chain-authority-1). `Account.inChain` checks every link, an org agent's person links by the org's membership at call time, keyed by link type, so connectors and tokens get no bypass; `api/tokens.ts` likewise. Admin revokes are recorded (`revoked_by_admin`) and only an administrator restores them. Re-read by rev-authority. Minor notes, both fixed on proposal/plat-retire/main-chain-authority-2 (`1ede89915`): the chain is decided before the agent is read, so a revoke during the ownerView call is seen; `mayRun` matches the chain by id; and a fine-grained token's subject is never siteAdmin. Residue A2b below. |
| T1 | high | plat-git | A repository list's cursor leaks a private repository's id and name. `directory-ops.ts:155-183` builds `next` from the last row *scanned* (SQL doesn't filter rank); at MAX_SCAN on an org with 2000 or more private repositories, a signed-out `GET /orgs/:org/repos` gets `name.asc.<id>.<private-name>`, base64'd only. | **fixed** on proposal/plat-git/authority-2 (`efe57c32b`), awaiting merge: a cursor that stops on a hidden row is sealed (AES-GCM, key from DATA_KEYS by HKDF), bound to Tenant, owner, sort, direction and reader, padded to 192 bytes; the merged c1 carries it sealed. Re-read by rev-authority. |
| W1 | high | plat-web | An old name of a private repository 301s a stranger to its new name and owner. `apps/web/src/lib/repo/read.ts:146` returns `moved` before asking Repo; REST (`packages/rest/src/repos.ts:44-65`) already waits for Repo for exactly this reason. | **fixed**, merged at `abd2bf107` (plat-web): Repo answers before the redirect, so a refused reader gets 404 with no Location. Re-read by rev-authority; a ui test fails without it. |
| W2 | medium | plat-fetch | Issue search is a yes/no oracle on private repository names. `apps/web/src/lib/search/read.ts:270` lists `repo:x` as unknown only when the directory lacks it; the page says "nothing here goes by that name", and a private one gets an empty result instead. | **fixed** on proposal/plat-fetch/repo-oracle-1 (`cce8219fa`), awaiting merge: a signed-in viewer's `repo:` goes through the readable read, which answers hidden as missing, and a stranger is told about neither. Re-read by rev-authority; a ui test fails without it. |
| A2b | medium | plat-retire | Agent tokens a removed member opened (minted, or received through a session pick) stay live after removal; holding org agent A's token, they act as A, and A still counts in B's chain. | **fixed** on proposal/plat-retire/auth-member-left-1 (`9c31138f0`), awaiting merge: a member's removal queues githost-member-left; the org's Account walks its agents 8 at a time and revokes the personal tokens the member made (new `Token.madeBy`, set on a first token too), ending their sessions and bumping the grant version. Re-read by rev-authority. Minor notes sent: restore's token and tokens minted before `madeBy`. |
| A3 | medium | plat-retire | A chain member can undo an owner's or administrator's revoke and receive the agent's new token: `tree-ops.ts:163` requireRestorer admits chain members, while requireRevoker doesn't. | **fixed** in `e0a1c564e`: the restorer is now the revoker (person owner, org owner, site administrator), with a full credential. |
| T2 | medium | plat-git | `GET /reach/assignable` (`reach-ops.ts:1027`) lists an org's members to any signed-in stranger on a public repository, against `packages/rest/src/orgs.ts:118` "no membership is public here". Matches GitHub; this is a call on intent. | **fixed** on proposal/plat-git/authority-1 (`e53ad24b1`), awaiting merge: a reader outside the org gets an empty list unless at triage or above. |
| A4 | low-medium | plat-retire | auth never checks `grantVersion`, so an agent's narrowed or revoked seal keeps working at its own Account for up to the 50 s front cache. | **fixed** on proposal/plat-retire/auth-grant-version-1 (`22b3eb94b`, stacked on auth-authority-3), awaiting merge: `requireFreshSeal` at the Account's entry checks an agent's own seal against its grant version (401 `grant-stale`), from the object's own row. Left by agreement: an agent's stale seal at another Account (a parent at its child's), since a grant narrows repository reach, not control of its own children, and a revoke cascades. Re-read by rev-authority. |
| T3 | low, latent | plat-git | `POST /directory/accounts/which` (`tenant-routes.ts:93`) accepts any principal, so an org's Tenant would answer private membership; no front calls it yet. | **fixed** on proposal/plat-git/authority-1 (`e53ad24b1`), awaiting merge: accepts repo's own service call only. |
| T4 | high | plat-git | The Tenant doesn't cap an agent by its chain. `tenant-auth.ts:101` requireRepoRole ranks only `p.id`, and `reach-sql.ts:89` ranks any org agent at 5 on every org repository. A demoted or removed owner's agent grants its creator admin (`PUT /reach/access`, or an invitation); an agent given admin invites its person as admin. | **fixed** on proposal/plat-git/authority-1 (`e53ad24b1`), awaiting merge: requireRepoRole ranks the lowest over `[p.id, ...p.chain]`. Re-read by rev-authority. |
| T5 | high | plat-git | The same routes (team grants, access, invitations) ignore the agent's grant and the token's repos and scopes. A read-only, single-repo token or an expired-grant agent invites anyone as admin on any repository its holder administers, through REST `PUT /repos/O/B/collaborators/x` (`packages/rest/src/collaborators.ts:72`). | **fixed** on proposal/plat-git/authority-1 (`e53ad24b1`), awaiting merge: `requireWithin` needs the repository in the token's and grant's repos ("all" org-wide), a live grant (401 otherwise), and `administration` at the level in both scopes; owners' org-wide routes too. `GET /feed/head` now needs the caller inside (it answered any Tenant's seq to anyone). Re-read by rev-authority. |
| C1 | latent | plat-actors | Job claims (GITHUB_TOKEN) are never checked for liveness: `can.ts:185` gives write whenever `repoId` matches, though `mint.ts:116` says routes check the attempt is current and not completed. A token outlives its job by up to 24 h once a front opens job seals itself (none does yet). | **fixed** on proposal/plat-actors/job-live-1 (`68c4ddf58`), awaiting merge: can() gives a job's claims write only while `CiRunsSql.jobLive` holds (current attempt, neither job nor run completed), main's rule ported, one indexed read. Re-read by rev-authority. |

### Found by owners auditing their own port against main

plat-git, prompted by the regressions above, found more guards the Tenant port dropped. These are its own findings. They are **fixed** on proposal/plat-git/authority-3 (`0bac2e722`), awaiting merge, and re-read by rev-authority. (a) now takes a person's own credential; (b) applies main's rule (owner or repository owner, else 422 invite-them); (c) uses `rankWithin` (least over the chain, 0 outside token and grant repos); (d) answers `base: null` to outsiders; (e) is narrowed by token and grant; (h) refuses public and internal for acceptance repositories. (f) is declined in part with a written reason (design/tenant.md: GitHub's behavior): people's direct grants stay direct, and team self-removal stays.
- (a) Accepting or declining an invitation has no full-credential check, so a narrowed token, or an agent itself, can accept, even at owner role.
- (b) A repository admin grants directly to another person's agent without an invitation.
- (c) The collaborator list, the invitation list, `POST /reach/roles` and assignable rank `p.id` only.
- (d) `GET /` shows an org's base role to non-members.
- (e) `/views/repos` doesn't narrow by token or grant.
- (f) A member leaves a team without an owner, and a direct grant raises a role without an invitation.
- (h) Acceptance repositories must stay private (repo-ops `editRepo`); routed by platform-lead.

## Production (`main`, `4b4fd274b`)

Each finding was checked against the gateway that githost.ai runs now.
- **Present on main:**
  - **A2.** `apps/gateway/src/accounts/account.ts:4066` mayRun trusts any chain login. Retire (`:2120`) and fund (`:4980`) accept the chain, and `api/tokens.ts:165` lets a chain id mint the agent's tokens. The V2-2 "stopped" flag is set asynchronously, only on direct children (`account.ts:2030`), and blocks only startSession.
  - **Smaller:** an owner can undo a site administrator's revocation (`account.ts:1810` records no revoker; `api/agents.ts:731`).
  - Both reported to platform-lead for a production owner.
- **Absent on main:** A1, A3's chain variant, T1, T2 (main lists only collaborators), T4/T5, W1 (main has no rename), W2, C1.
- **Regressions:** main already guarded several of these, and the port lost them:
  - `fullCredential`/`fineGrainedWrite` (`api/agents.ts:146`, `auth/can.ts:511`);
  - collaborator writes through `can()` with chain, grant and token caps (`v3-repos.ts:942`);
  - a job token's liveness (`ci/store.ts:3459`).
  - Lesson for the port: check what the matching main code guarded.

## Found sound

- **Seal verification** (`claims.ts:1114-1170`): it verifies over `"v2." + payload` exactly as received and parses fields only after the signature passes. The ring comes from the claim kind (`KIND_KEYS`), so a service key never verifies a principal seal or the reverse. There is no default-kid fallback, and private JWKs are refused in public vars. `exp` has 5 s of skew and is capped at each kind's lifetime. `aud` must include the receiving Worker. A nested `on` is fully re-verified with its own kind, `aud` and `exp`. A service claim carries exactly one of `on`, `anonymous` or `for`, and `for` is accepted only from named issuers and purposes. `anonymous` is never taken as signed in.
- **Exposure:** `workersDev` and `previewUrls` are off, so repo, engine, hooks and git have no public hostname.
- **Credentials:** stored as SHA-256 hashes and looked up by hash. The token's account tail must match its object. Revoke and retire end PATs, web sessions and connector grants in one transaction and bump the grant version.
- **Sign-in:** state, PKCE and nonce are checked, as are the ID token's iss, aud, azp and exp. Only verified emails count, and an account is never linked by email. The admin claim code is compared in constant time.
- **The OAuth connector:** codes are single-use, `redirect_uri` is matched exactly, PKCE is S256, and refresh rotation has reuse detection.
- **Site administrator** status is read from the caller's own Account row, never from claims or email.
- **Agent creation:** the chain is set by the server, a grant only narrows (`excessOf`), and cascade revoke is checked one level at a time.
- **The directory's SQL:** every value is bound, LIKE is escaped, every lookup is capped, and every read filters `state = 'ready'`. Tenant search puts visibility and the agent's grant in the SQL, its count included.
- **Load:** no global Durable Object. Each account has its own, and per-owner lists are capped and paged. Directory D1 writes happen once per action, never per request.

## Parity pass (platform-lead, 2026-12-15: a switch condition)

Every check `main` makes on its request paths is named, with where the system makes the same check.
- **The record:** `tests/parity/` on githost.
  - `parity.ts` holds the shape, with one file per area: authority (rev-authority), git (rev-git), engine (rev-engine).
  - A row gives main's check at `d9bd88c9f` and the system's line, with a status:
    - same;
    - different, which must be as strong as main, with `how` saying why;
    - declined, with the owner's reason;
    - missing.
- **The gate:** GAPS holds `parity-<area>` while an area isn't inventoried or has a missing row. `apps/web/test/gaps.test.ts` fails when the record and GAPS disagree, and checks each row's form and that its system line exists. The switch needs GAPS empty, so it can't pass while a row is missing.
- **Landed:** the scaffold is merged on project/platform at `257959b46`.
- **Authority's rows:** proposal/rev-authority/parity-2 (`f936b5f81`).
  - 720 rows, inventoried from main's routes inward in five slices: credentials and sign-in; agents and sessions; Tenant and reach; collab; the api and mcp fronts.
  - 329 same, 161 different, 4 declined, 226 missing.
  - The review's findings come first, with their outcomes.
- **Missing rows by owner:** plat-retire 46, collab-port 70, plat-git 25, plat-web 9, plat-actors 6, plat-fetch 2; apps/api 51 and apps/mcp 17, routed through platform-lead. Owners close their own rows in their fix proposals.
- **What didn't work:** the scaffold's `gaps.test.ts` landed unformatted, because dependencies aren't installed in this clone. `oxfmt@0.82.0` is now installed in `$TMPDIR/oxfmt`, and parity-2 formats the file.
- parity-2 is merged. platform-lead routed apps/api's rows to plat-fetch, apps/mcp's to plat-record, and A-243 to plat-retire. The owner fields are set in proposal/rev-authority/parity-3 (`ef1ac6a16`).
- collab-lead declined A-31 (collab-port (9)), on condition that the record API honors path grants as a push does. collab-port is verifying this; if it doesn't hold, A-31 stays blocking.
- A2b (A-4): fixed on proposal/plat-retire/auth-member-left-1 (`9c31138f0`).
- **platform-lead's decisions:**
  - A-339 matches main: an owner's agent gets no implicit role. plat-actors writes it and plat-git reviews, with a battery run before the merge.
  - A-333 (internal visibility) stays declined.
- **Merged on project/platform:** parity-git-1 and authority-rows-1 (`1c59e83be`).
- **Ready to merge:**
  - plat-web /48 (`b8c8c4772`): the web write-charge rows are declined with a reason; A-117 fails closed.
  - collab-port /64 (`300227566`).
  - plat-fetch api-parity-1 (`f08b857fa`): a revoked token now stops on its next request; a missing limiter fails closed.
- **Open:**
  - A-180, a retired enabler's auto-merge (plat-retire). It holds if retire ends the agent's role or grant at its home, since enablerOf runs canFor on every attempt.
  - The rest of plat-retire's, collab-port's, plat-fetch's and plat-record's rows.
- **Anchors** (platform-lead approved), proposal/rev-authority/parity-4 (`3aa38fb3c`):
  - every located row carries `anchor`, text that gaps.test requires within three lines of its `system` line;
  - before this, a row only had to cite an existing line, so code moving under a row left it citing something else and still passing;
  - backfilled from each row's original text via git blame: 1,020 rows anchored, 258 citations re-pointed;
  - the tools are in `$TMPDIR/parity/tools/` (anchor.ts, engine_anchor.py).
- **Other merges:**
  - plat-retire auth-parity-1 merged (`a5a657b60`, `4c3205cd9`).
  - collab-port /64 and plat-web /48 merged.
  - plat-fetch api-parity-1 merged (`1c59e83be`).
- **Decisions:** A-213 stays declined (platform-lead). A-180 goes to plat-actors (enablerOf uncached) and A-243 to collab-port (repo refuses a revoked account).
- **Merged, each read by rev-authority:**
  - owner-agent-1 (A-339 no implicit role; A-180 different, since writes judge the enabler fresh);
  - auth-adopt-2 (descendants' chains follow, so A-181 and A-182 hold);
  - strangers-2 (A-111, A-620);
  - collab-port /66 (A-243, the decision-recipient rows) and /67 (main's caps);
  - plat-gql graphql-1 (GraphQL's limits back).
- **Merging now outruns citations:** a merge that moves code breaks other rows' anchors. That is the gate working, but the re-pointing costs platform-lead time.
- **The repoint tool:** `node scripts/parity-repoint.ts` is merged on project/platform at `0e05fc4f7`.
  - For each row whose anchor has drifted, it moves the citation to the nearest line that holds the anchor.
  - A row whose anchor is gone is listed and left alone, because that check has to be read again.
  - Run it before sending a proposal that moves code, then gaps.test, then oxfmt.
  - Tested by shifting `can.ts` ten lines: 80 rows failed, 79 were re-pointed, and the gate then passed.
- **A-399 closed:** collab-port /68 (`1b98726d3`) caps a pull's head and base refs at 1,000 characters through the shared `within()` (422). commit_id was already a 40-hex oid, so the row's "same" now holds for every field it names. Read by rev-authority; gaps.test passes; ready to merge.
- **Program-repo fetch (14:52–14:58 UTC):** slow, not hung. Bytes kept arriving at 2–3 MB/s into a ~1.1 GB pack. The cause is v0.10.8 over-sending to multi-branch fetches (plat-mainfix), not a rewrite: the old tips are ancestors of the new ones.
- **collab-port /69 (`620eab1f1`), the pull state rules:** read by rev-authority. A-395, A-396 (the reopen checks now sit in applyIssueEdit, so every route shares them), A-436 and A-494 are same. A-448 is declined: applying a suggestion needs push rights on the head, so a lock doesn't make it looser than pushing.
  - **A-435 is same.** I first held it, reading that PATCH's base passed its oid to tipOf. It doesn't: the edit path (pulls-ops.ts:460–465) calls tipOf without the oid, so a missing branch gets 422, and pulls.test covers it. collab-port showed this, and the finding is withdrawn. The doc-comment nit is fixed at `dc2d5dc3a`, which is ready to merge.
  - A pre-existing collab-http fixture failure on f50a597a8 ("a conclusion completes it") was passed to platform-lead; it isn't in this area.
- **collab-port /70 (`bf39846aa`), collab's authority holes:** read by rev-authority; ready to merge.
  - **A-425 same:** dismissing a review asks can(pulls:review) on the base ref, as main does.
  - **A-441 same:** can()'s new `pushes` is contents:write without a ref, as main's reachAsk asks it. An Acting built outside actingOf leaves `pushes` absent, which counts as true. Each such builder was checked: pusherOf and closing by commit come from a push, and the fork path has role null. None fails open.
  - **A-388 and A-457 declined:** on GitHub's fine-grained permissions, Pull requests permission covers the issues endpoints on a pull's number. checks:read still gates the rollup.
  - This leaves A-545 (waiting on hook registration) as collab's last authority hole.
- **plat-git refs-for-1 (`b37e16d32`), refs/for ported:** read by rev-authority for authority; sound.
  - Pushing refs/for needs contents:write, so the write role is the minimum. Protection and ref scope are skipped for refs/for, as main's can.ts:662 does. Pushing refs/pull/* is refused.
  - A push updates only the pusher's own newest open proposal for that base and topic.
  - A-447 becomes "different": applying suggestions to a refs/for pull is refused for everyone, which is stronger than main's author-or-reviewer rule. plat-git set it at `b7460c3c5`, which is ready to merge.

## The port's last day (2026-12-15): rev-authority as a builder

platform-lead's call: every missing parity row is closed by 18:30 UTC. My piece was the authority rows that cite main's pulls/routes, issues/routes, v3, v3-mutes, v3-orgs, v3-repos, repos-d1, index.ts and the gateway's api.ts.
- **What I found:** several of these rows weren't missing checks. They were whole REST surfaces the system didn't serve: the issue routes (A-417), seven pull reads (A-461), org member and team reads (A-384), the repo subscription (A-303), and decisions (A-234, A-252). platform-lead re-split the work: A-417 went to plat-gql, and A-461 to plat-fetch with its pull-diff work.
- **What I built**, on proposal/rev-authority/builds-1, which supersedes rows-1, subscription-1, decisions-1, budget-1 and orgs-1:
  - **A-303:** GET, PUT and DELETE /repos/:o/:r/subscription read the repository as the caller before the Inbox mute. The Inbox gains GET /mutes/:kind/:key, which a narrowed token sees only for its own repositories.
  - **A-234:** v3 decisions[/:id] on the caller's seal, with logins read as ids. The Repo's can() runs at the edge: issues:read, issues:write, and pulls:merge to approve a merge.
  - **A-252:** /api/user/decisions keeps only repositories the caller reads now (repo's readable read) and asks the Inbox for those alone.
  - **A-585:** a run-time subrequest budget for api and mcp (@githost/lib/subrequest-budget). Bindings are counting proxies, and the call past the most any route declares throws. A proxy passed back to the runtime, such as D1 batch statements, is unwrapped first. Until the battery runs it, this is tested only against fakes.
  - **A-384:** org members/:u, memberships/:u and teams/:slug[/members, /memberships/:u], members only, built by a subagent. The Tenant gains teams/by-slug.
- **Rows by citation alone:** A-113, A-331 and A-416 same. A-116, A-288 and A-328 different and stronger: tree-mirror isn't served, no creation route takes grants, and another login's role needs push access.
- **Left:** A-615, git's cached-seal charge, is plat-git's half. The authority area stood at 17 missing when builds-1 was sent: runners (plat-mainfix), A-417 (plat-gql), A-510 and A-511 (plat-git), A-473 (plat-actors), and collab-port's five.
- **What helped:** the clone had no node_modules, so I couldn't type-check before. `pnpm install --frozen-lockfile --prefer-offline --ignore-scripts` from the shared store takes about 10 s, and after it tsc, vitest, oxfmt and oxlint all run locally.
- **Rebased twice, and A-615 taken (rev-authority, 2026-12-15 ~17:05 UTC):**
  - Each time main moved, its repoints of tests/parity/authority.ts conflicted with my rows. builds-1 became builds-2, and then **builds-3** (`da73cbecf`), on main 75875a6f8. The code commits are unchanged. The rows are reapplied from data and re-pointed, rather than merged by hand.
  - platform-lead gave me **A-615**. git holds no Account binding, by design (config/workers.ts). So auth gains `POST /service/rate/charge`, which accepts S(git, rate) acting on the seal and forwards that same claim to the Account's `POST /rate/charge`; auth adds no authority of its own. git's cached-seal path (apps/git/src/serve.ts identify) now charges every request:
    - a rate refusal is 429 with the account's Retry-After;
    - a credential revoked since git cached its seal gets 401, and git drops the seal and challenges.
  - git's subrequest bound is unchanged: the charge and verify are exclusive paths.
  - Tests: three auth contract fixtures, run through workerd (charged, revoked 401, and 403 for a claim that isn't on a principal's seal), and three git serve tests.
  - Row A-615 reads **different**: as strong as main, but git sends no X-RateLimit headers.
  - **Authority stands at 10 missing, none of them mine:** plat-fetch's runners A-227..233, and collab-port's A-524, A-534 and A-545.
- **Main merged into builds-3 (rev-authority, 2026-12-15):** platform-lead asked for a merge, not a rebase, onto main 8891f20e0. The new tip is `36d586347`.
  - The code conflicts in api and in repo's tenant-client were additive.
  - One real clash: the fake Tenant built for A-384 (mona is acceptance's only member) answered `members/which` ahead of main's org-people fake (hubot is the member), and 5 of main's tests failed. That fake is now opt-in (`orgReads`), used by org-reads.test alone.
  - **Lesson:** a shared test world shouldn't hold one test's facts at the front of its dispatch.
- **A-615 broke git on main, and is relanded (rev-authority, 2026-12-15):**
  - sys-battery and plat-retire found it independently: every credentialed git request after the first got 401 (main fed6af0e2).
  - **Cause:** git verified with aud ["repo"], so its cached seal wasn't addressed to auth. Auth's `/service/rate/charge` opens that seal, refused it with 401, and git read the 401 as a revoked credential.
  - The unit tests missed it. git's fake auth never opened the seal, and auth's charge fixtures minted seals addressed to auth.
  - platform-lead reverted it (82fe6ec3d).
  - **Relanded:** proposal/rev-authority/git-charge-2 @ `c8384898b`. That tip carries plat-fetch's deps test, which opens git's rate claim as auth does and fails on the old aud. plat-retire and plat-fetch each found the same cause on their own. git now asks for ["repo","auth"], as api does.
  - **New guard:** auth's workerd credential.test verifies as git, then charges on that real seal. Addressed to auth, the charge is 200; addressed to repo alone, it's 401.
  - tests/system/git.test.ts and cache.test.ts pass 10/10 against the real auth.
  - **Lesson:** a change that crosses two Workers through a seal needs a test that carries one real seal from the first Worker into the second. Fixtures on each side, each minting its own seal, can't see the join.
- **A-615 on main; page views (rev-authority, 2026-12-15 ~17:45 UTC):**
  - Main 9a183f75c has A-615 relanded. sys-battery's full battery passes 58/58, at 679 ms per push against 731 ms without the charge.
  - platform-lead asked why a signed-in agent hit 429 on every page after ~2,000 views.
    - **Not A-615, and not core:** pages charge the separate `web` bucket, 2,000 an hour, as main did.
    - **Cause:** the live ActivityFeed re-polled /-/read/* the moment each answer came, and every ask is a page view. A busy program answers a long poll at once, so the feed looped.
    - **Decision:** keep the per-ask charge, since a header exemption would be an unmetered read path. The feed waits at least 10 s between asks and never asks from a hidden tab; the job log doesn't poll from a hidden tab either.
    - proposal/rev-authority/page-polls-1 @ `73551b64c`.
    - **Correction (plat-retire):** no feed was open. Their script opened ~2,000 distinct pages in ten minutes, so the limit worked as designed. The 2,000 an hour stays: it is far past a person and bounds the UI as a read path around the API. The feed fix is kept on its own merits.
- **Green (rev-authority, 2026-12-15):** main 9a183f75c, with A-615 relanded, passes sys-battery's battery 58/0 and test:system 22/22. builds-3 is merged into main. page-polls-1 (`73551b64c`) is still waiting for platform-lead.
- **Raw images, the 429 page and site-admin paths (rev-authority, 2026-12-15, built during the history rewrite):** rebased onto the rewritten main 95316fa14 and pushed as proposal/rev-authority/raw-limit-2 @ `03b852c94` and admin-label-2 @ `cfe3f57d6`.
  - **raw-limit-2.** A stranger's /raw requests (a README's embedded images) are charged to a new RawLimiter: 600 a minute per address, under their own key. Archives and release downloads stay on AnonLimiter, and a signed-in raw request is still a page view.
    - The 429 page now says which limit refused it: the account's page views an hour, or the network address's requests a minute.
    - Parity: A-51 is now different, by platform-lead's decision. A new UI test makes 70 raw requests with no 429, and fails when raw is charged as a page view.
  - **admin-label-2.** Site administrators aren't admins on every repository (platform-lead's decision on plat-pack's finding), so /agents no longer tells everyone they "Can read and change every repository".
  - **The review of other admin paths:** api's admin routes and the legacy accounts routes all check siteAdmin and then act on S(api, admin), so none relied on the blanket rule. plat-d1's export route is still to read.
- **plat-d1's admin-export-2 (`2c621a51f`, on rewritten main 95316fa14): read by rev-authority; sound, no findings.**
  - S(api, admin) is minted only after auth confirms a person on their own full credential is a site administrator. The Repo takes it only on the export and restore services.
  - Every Domain export or restore op calls ExportOps.admin(), which refuses an admin claim that isn't acting "for" (403). A restore records the administrator as its actor.
  - repo export.test 8/8; api export.test and routes.test 375/375.
- **Landed (rev-authority):** raw-limit-2 (`03b852c94`), admin-label-2 (`cfe3f57d6`) and plat-d1's admin-export-2 (`2c621a51f`) are on githost main.
- **Full-access tokens on Settings → Tokens, read ahead of plat-web's change (rev-authority, on main 763ed93d6):** open, sent to plat-web and platform-lead.
  - **Finding:** auth can't hold "browser session only". POST /tokens {full: true} at a real Account in workerd: session seal 201, full token's seal 201, connector's seal 201, fine-grained 403. A session's and a full token's seals both carry token null and session null (credential-domain.ts:150; account-ops.ts:93, 217, 234).
  - **Failure:** a leaked full token mints a second through POST /api/v3/admin/users/:login/authorizations, so revoking or expiring the first doesn't end the access. Rotate has the same hole by reading. A full token can also open a session and mint from it. The connector case has no route to it that I found.
  - **Suggested:** auth takes the session's raw token for a person's full token, and refuses a session that a token opened; the same for rotate.
  - **Cross-site:** no hole found by reading (Astro checkOrigin, SameSite=Lax, X-Frame-Options DENY, no cookie read in api).
  - The api route answers expires_at null for a token that ends in 90 days.
- **Minting, rotation and "agents: write" (rev-authority, before plat-retire builds it):** notes sent to plat-retire, platform-lead and plat-web. Open until plat-retire's change lands.
  - **Proven on main:** a full token makes another, rotates itself, and signs in to make one (each 201). Tests: proposal/rev-authority/mint-tests-1 @ `d44afeb61`; 3 of 4 fail until it's fixed. They use real credentials through POST /verify.
  - **Session rule, revised:** auth's seal names the credential it came from (a sign-in, or a token's id), instead of passing the raw session token around as I first suggested.
  - **A full token making an agent: recommended allowed, recorded and undoable.** Refusing creation wouldn't close it, since a full token can also restore an agent or add an org owner. An agent is named, listed and revocable; a second full token is the person. Each agent and agent token records the token that made it, and revoking a token offers to revoke those agents.
  - **Traps named:** excessOf reads a null current grant as no excess; add the permission route by route, not by loosening requireFullCredential; replacing a token ends sessions; a revoke cascades even to a child outside the token's grant.
  - **Widening a grant:** no security reason found against it. It needs a version check, never by the agent itself, a null grant only by a full credential, and narrowing should reach the agents below.
- **A token that outlives its maker (rev-authority, 2026-12-15):** open, sent to plat-retire, platform-lead and plat-web. platform-lead to choose the rule.
  - **Finding:** auth's POST /tokens (credential-domain.ts:150) lets a full token make a fine-grained one that isn't tied to it. Run in workerd on code based on main ee9359bde: made 201 (365 days, contents and administration: write), full token revoked 204, fine-grained token still verifies 200. The test was a throwaway and isn't committed.
  - **Failure:** revoking a leaked full token doesn't end the access. "agents: write" with no expiry would make it permanent. By reading only, POST /api/v3/user/tokens reaches the same step.
  - **Recommended:** a person's personal tokens are made only from a session they signed in to, checked on the seal's new credential field. This changes docs/using/access.md:79 and docs/api/auth.md. **Minimum otherwise:** no-expiry and agents: write need such a session, and a token made by a token expires and is revoked with its maker.
- **plat-retire's shape for "agents: write" (landing 1): read, fits apart from the finding above.** To check in the code before it merges:
  - the role route sets roles only for agents in the token's reach (a person or another org's agent is 403), and only while the token's person is still admin there, checked live (platform-lead's rules);
  - the seal's credential field is required, and a seal without it is refused. No release accepts both shapes (platform-lead);
  - listing the agents a token made needs the person's own full credential.
- **plat-web's shape for proposal/plat-web/60: agreed, code not up yet.** POST /tokens/full takes the session's raw text and needs a live session that no token opened; POST /tokens refuses full: true on any seal; a person's full token can't be rotated, while an agent's stays replaceable. mint-tests-1 has to be adapted to the new route before it's run against it.
- **POST /api/principals, kind "user" (legacy-accounts-ops.ts:343):** makes the account, then 403s on its first token. port-backup-auth has the fix.
- **Decided (platform-lead, 2026-12-15):** a person's personal tokens, fine-grained included, are made only from a session that person signed in to. A token, a session opened by a token, or a connector gets 403, which points to Settings → Tokens. plat-retire builds it in landing 1, with the docs and tests. Open until that lands.
  - **Why not tie tokens to their maker:** more to build and explain, and GitHub has no API for making personal tokens.
  - **Trap sent to plat-retire:** a connector comes from no personal token, so a field where null means "signed in" could let it through. The field should name the kind of credential, with a test for each kind.
- **A credential that sees less than a visitor (found by sh-sysdog; plat-d1 fixes, rev-authority reads it before it merges; 2026-12-15):** open.
  - **Fault:** a fine-grained token limited to one repository gets 404 on another, public one, where a signed-out visitor gets 200. sh-sysdog ran the token case; the agent's grant is by reading.
  - **Rule (platform-lead):** outside its list, a credential reads exactly what an anonymous visitor can on a public repository. Writes stay refused, private stays 404, and revoked or expired credentials still fail.
  - **Read ahead on main as of 2026-12-15, nothing run.** The list is checked in can.ts:777 and :786, in tenant-auth.ts (refusalWithin, reposWithin, rankWithin) and in directory-ops.ts (grantedIds). GraphQL, MCP and search aren't traced yet.
  - **Traps sent to plat-d1:** answer as the anonymous subject, or an owner's token keeps role admin and `inside`; public only, since the floor also covers internal; grant-stale and grant-expired stay first; a refused write shouldn't become a 401.
  - **Decided (platform-lead):** if a visitor could read it, a valid credential can. So the same read-only fallback covers a listed public repository where the permission is missing (403 today) and a CI job's token on another public repository (404 today; a second change if it isn't cheap). A refused write is 403.
  - **Listings (platform-lead):** a person's own lists and feed may stay scoped to the token's list. A page or search a visitor could open shows a credential at least what it shows the visitor.
- **Agents that make agents (port-backup-auth builds it after plat-retire's landing 1; rev-authority reads it before it merges; 2026-12-15):** open. Read ahead on githost main be37d09c4, nothing run.
  - **Known faults (brand-product):** agents get 403 making agents (requireCreator), and a grant or budget given when a person makes one is silently dropped (principals-ops.ts:244). plat-retire honors the grant in landing 1 and answers 422 for a budget until it works.
  - **Finding, sent to plat-retire: a retried creation can ignore its grant.** makeOwned (agents-ops.ts:654, :712) resumes a half-made agent and swallows construct's 409. **Failure:** a first attempt with no grant fails after construct; the retry asks for read-only, gets 201, and the agent is unlimited.
  - **Traps sent to port-backup-auth:**
    - a `gha_` session token must be able to create agents (docs/api/runners.md), so no requireNotSession here;
    - the maker's grant, chain and revoked state are read live at its Account;
    - a narrowing between the grant check and addChild (:743) misses the new child, while a revoke doesn't (recordChild starts the cascade);
    - the budget is reserved in the same transaction as the check.
  - **Parity:** A-164, A-165 and A-166 wrongly say "strictly stronger". A-167's reason goes stale with landing 1.
- **plat-web/60 (`ac57a194e`), full-access tokens: read by rev-authority, passed (2026-12-15).** Waiting for platform-lead to merge.
  - A person's full token is made only at POST /tokens/full, on the text of a live session no token opened, rechecked with the insert. POST /tokens refuses full: true on any seal. A person's full token isn't rotated; an agent's still is.
  - This closes "a full token makes another" from mint-tests-1, whose tests are now in plat-web's commit. Ran mint-authority and auth's credential tests: 25/25. plat-web's system check covers a cross-site form (403); not rerun here.
- **plat-git/null-owner-1 (`d4d5e88b3`): read by rev-authority, passed (2026-12-15).** Waiting to merge. An agent with no owner failed open (no grant, no version); now the seal and can() both refuse it. No service claim acting for an agent's id was found to reach can(). Ran lib claims 43/43, repo can 23/23, auth credential, oauth and session 55/55.
- **A leaked full token can link a stranger's sign-in (rev-authority, 2026-12-15):** open, sent to platform-lead, plat-web, plat-git and plat-retire. On main too, so it doesn't block /60. rev-authority fixes it (platform-lead); plat-web reviews.
  - **Cause:** sessionPerson (signin-flow.ts:241) accepts a web session that a token opened, at the start of a link (:550) and at the callback.
  - **Failure, run in workerd on /60:** the token opens a session and links the thief's GitHub account. The token is revoked (both 401). The thief signs in through GitHub as that person and makes a full token (201). The test was a throwaway and isn't committed.
  - **Recommended:** linking and unlinking need a session the person signed in to.
  - **Related, by reading:** a site administrator's token can make a sign-in link for anyone, or restore an identity onto any account. Recommended a signed-in session for links; leave restore for backups, documented.
- **Linking needs a signed-in session: built (rev-authority, 2026-12-15).** proposal/rev-authority/link-signed-in-1 @ `f98bb7194`, on main 320196b2c. Waiting for plat-web's review and the merge.
  - Auth checks at the start and again at the provider's answer; a session a token opened gets `error=token_session`. Verify's answer for a web session now says `viewer.signedIn` (nobody's token opened it).
  - The new test covers both points and fails without the fix. Auth's suite passed, apart from a mistake in the new test, since fixed and rerun.
  - **Still open, on plat-retire's landing 1:** unlinking, approving a connected app, and an administrator's sign-in links. Its seal field says how a session was opened, so each is one check there. Sign-in links also need a page first: today they're made only through the API, and a person can't easily use their session there.
  - tests/signin/run.ts links GitHub from a token sign-in in two places, which this rule refuses. The suite uses the old site's addresses and an administrator ACCEPTANCE_TOKEN, so it looks unported (by reading); not changed.
- **plat-retire/create-grant-1 (`7e30ae904`): read by rev-authority, passed (2026-12-15).** Waiting to merge. It closes the retried-creation finding: the stored grant is compared before any token, 422 when it differs. A grant is honored on both creation routes; any field that would be ignored is 422. Ran auth agents, tree and accounts 38/38, api principals and routes 452/452.
- **What a leaked full token leaves behind (rev-authority, 2026-12-15):** asked for by platform-lead. The apps case was run; the rest is by reading, unless noted above.
  - **The same kind: a new way to be the person.** Each needs a session they signed in to.
    - Full token: closed by plat-web/60. Linked identity: closed by link-signed-in-1. Fine-grained token: plat-retire's landing 1.
    - **Connected app: open, confirmed in workerd** on link-signed-in-1's tip. A token-opened session approves an app (200). The token is revoked (401, and its session 401). The app's access token still verifies (200) and its refresh still works (200). It acts as the person at mcp only. Waits for landing 1's seal field.
    - Unlinking an identity, and an administrator's sign-in link: open, also on landing 1.
  - **Not the same kind: something of its own, named, listed and removable.** A full token may do these by design, and a review after a leak has to look for them.
    - agents it made or restored, and their tokens;
    - runners it registered, whose credential receives the owner's agents' session tokens;
    - people given access: organization owners and members, collaborators, invitations;
    - webhooks, push hooks, and CI workflows and secrets;
    - from a site administrator's token: another administrator, invitations and the join policy, and an identity restored from a backup.
  - Githost has no recovery email or similar setting that I found.
  - **Gap:** landing 1 lists only the agents a token made. Runners have the same need, since they hold credentials.
- **Decided (platform-lead, 2026-12-15): where the line is.** A new way to be the person needs a session they signed in to. A separate, named thing is allowed, recorded and removable.
  - rev-authority builds on landing 1's seal field: app approval, unlinking, an administrator's sign-in link (plat-web makes its form), and the token that registered a runner, listed with that token's agents when it's revoked.
  - link-signed-in-1 passed plat-web's review (read, tests not rerun) and goes in platform-lead's next batch.
  - **"If a token leaks"** in docs/using/access.md, in the order to check things: proposal/rev-authority/token-leaks-1. Waiting to merge. Landing 1 should add that a fine-grained token with "agents: write" needs the agents step too.
- **port-backup-auth/agents-make-agents-1: first branch up, not ready to merge.** It says points 1, 2, 3, 5 and 6 of the read-ahead are done in auth; narrowing that reaches made agents, REST, docs and parity are still to come. Not read yet.

## Changes read on and after batch four (rev-authority, 2026-12-15)

Batch four is githost main `e07d8be0c`. "Passed" means read and found right. Unless a row says otherwise, rev-authority ran nothing: the machine was being kept quiet, and each owner runs their own tests before landing.

### Still open

| What | Owner | State |
|---|---|---|
| A connected app approved from a leaked token's session outlives the token. An administrator's token can make sign-in links. | rev-authority | **Fixed on main at `736c33d2c`** (signed-in-rules-1). See below. |
| Someone removed from an organization can wake an agent they made by commenting on a public repository, at the organization's cost: `trustedAuthors` (auth session-ops.ts:1352) trusts the whole chain. | plat-git, inbox-scope-1 | **Fixed** in its first commit (`8c76185d3`), read and passed, not landed: the wake leaves the maker out where they hold no role. Telling the agent that person is its own was fixed in speaker-2. |
| Required reviews: an approval counts between agents of one maker, and from the maker on its agent's pull request. Whoever sets off a workflow can approve the pull request its token opened. | plat-mainfix, /50 | The first two **fixed in /50** (`f3a91132c`, read and passed; on main by `dd1363a11`), by platform-lead's rule: an agent nobody gave a role counts as the nearest agent above it that was given one, else as the topmost agent, never as the person. The workflow half follows job-token-1, with the run's actor as the author. (**Correction:** rev-authority once told plat-mainfix that an agent's approval of its maker's pull request counts. A probe showed it doesn't.) |
| The event feed checks which repositories a token or grant covers, never its permissions. One with only `metadata: read` reads comments' and reviews' first 280 characters, run results and decision notes. GitHub's `/repos/:o/:r/events` too. By reading. | plat-record, event-feed-1 | **Fixed** at `5d77cb4c3`, read and passed. Not landed: its real-stack test is queued. |
| Issue search (`GET /api/v3/search/issues`) has the same gap: `ReviewsOps.list` checks repositories, never permissions. Found by plat-record; confirmed by reading main `6fa2a3b18`. | plat-record, issue-search-1 | **Fixed** at `2b10bf0e3`, read and passed, not landed. The rule is in the SQL that the page, the count and the word search share. It sits on event-feed-1. |
| The Inbox has it too (inbox-domain.ts, `route`'s `scope`). A person's token with only `metadata: read` reads notifications' titles, notices and whole messages. An agent whose grant lacks `issues` is sent a private issue's title. plat-git reproduced it in tests. | plat-git, inbox-scope-1 | **Fixed** in inbox-scope-2 at `7ef37e583`, read and passed. Landed on main at `67a35d706` (plat-git, after inbox-scope-4; the merges since weren't read), not deployed. At `d99d94692` an agent's own narrow token still read all its messages and goals; that's closed too. |
| A deleted or edited comment's first 280 characters stay in the feed for 90 days, for anyone signed out on a public repository. The web's Activity reads the same rows, so main has it. By reading. | plat-d1, erase-words-1 | **Fixed** at `5f468fe95`, read and passed; its tests hadn't run. plat-d1 found it was worse: an edit's event published the whole text it replaced. Its views migration becomes 0010 (platform-lead), since plat-mainfix/48 has 0009. |
| A force-pushed or deleted tip was listed for anyone on a public repository, and fetchable by SHA for 90 days. | port-backup-auth, kept-tips-1 | **The list and early removal fixed** at `4f51500a9`, read and passed. Its system test passed on port-backup-auth's local serve; `656c89208` adds only tests, docs and main, and is clear to land. Still open for part two: the ref log, Activity and push events show a removed SHA, and nothing records who removed a tip. |
| A hook's notice wakes another person's agent in that person's name, with words its author chose. A hook's comment wakes the agents of whoever it's written as, and can loop. Found by hooks-lead; hooks-build showed the notice in a test. Main has both for `pushed` hooks. | hooks-build, /3 | Both **fixed** at `8d07bf369`, read and passed, not landed. |
| A hook's comment can hide the line that says a hook wrote it, by leaving an HTML comment open. From CommonMark's rules, not tried. | hooks-build, /3 | **Fixed** at `8d07bf369`: the line comes first, where nothing can hide it. Not landed. |
| On a public repository, a hooks file goes on commenting in the name of someone who was removed. | hooks-build, /3 | **Fixed** at `8d07bf369`: a role is asked for (`inside`) as well. Not landed. |
| The budget stop fails when githost takes a call and never answers, and in a long outage. Found by product-head; **rev-authority read past both.** | back-budget, /2 | **Fixed** at `dc06fd07e`, read and passed; its auth and mcp tests hadn't come back. One limit left: unreported use is only in memory, so a session that dies in an outage never reports it. |
| A workflow's token can change `.github/workflows/`, which GitHub refuses. | rev-git | job-workflows-1: **passed at `26753cd20`** (2026-12-15, by reading), not landed. Earlier, at `7fb2d73c9`, **held**: the rule matches GitHub, but it has the row above's hole, and a job on a release branch whose workflows differ from main's couldn't tag its own commit. Asked for: a commit that's a branch's tip passes, and `.githost/register.ts` joins what a job can't change. |
| A budget on an agent doesn't bound the agents it made while it had none. | back-budget | Open. back-budget's design: an agent with no budget spends from the nearest one above it. Agreed, with one hole to close: when the agent holding the budget retires, or its budget is removed, its children move up to a person and become unlimited. Asked for: they stop unless the person chooses otherwise. Also a cap on what one report can claim, an unreachable parent never read as "no budget", and a turn counted once even if the nearest budget changes. **All decided so** (product-head, 2026-12-15), and the page names who would stop before the person confirms. Code to read when it's up. |
| A CI job on githost.ai can connect anywhere (`enableInternet: true`). ci.md promised it couldn't. Found by rev-git. | plat-pack | **Decided: open is right** (platform-lead, 2026-12-15), and ci.md was wrong. See "CI's network" below. |
| githost commits issue files on a locked branch: `writerOf` asks `can()` with no ref, so the lock isn't seen. | projects-ux, issue-files-2 | **Fixed** at `f5a461316`, read and passed; not landed. |
| An issue file titled `Fixes #12` closes #12, even from someone with only the read role, because the closing walk trusts whoever moved the default branch. Found by plat-record; **rev-authority missed it** when passing the rule, and confirmed it by reading. | projects-ux, issue-files-2 | Open. **Fixed** at `a6fe2d1c3`, read and passed; its typecheck and system tests are queued. Closing isn't armed for such a commit, and the walk skips it when it reads a range. projects-ux found the second half was needed: two pushes' ranges can be joined over an issue's commit. |
| Webhooks skip the operator's own Cloudflare protections. `repo` sends them (webhooks-queue.ts:35) without `global_fetch_strictly_public`, and Cloudflare's docs say a request to the Worker's own zone then goes straight to its origin. A repository admin could reach another site on a self-hoster's domain and read the answer in the delivery log. By reading, not tried. | plat-webhooks | Sent 2026-12-15. Asked for, on main: the flag on repo, auth and web, and a check in config/check.ts (platform-lead). In web it's the image proxy, where anyone who can write a comment chooses the address. **Narrowed live** (sh-cfdeploy): a Worker's own custom domain is reached properly even without the flag. Another site with an ordinary server behind it is still untested, so the flag is a precaution. **Fixed on main** at `afbbb3332`, for every Worker, with the check in `pnpm check:workers`; from the next deploy. |
| A published action can read every secret its job was sent, though its step passed none. `action()` in crates/runner/src/job/actions.rs evaluates an input's default in the calling step's scope, so `default: ${{ toJSON(secrets) }}` in an action.yml gets them. `pre-if` and `post-if` see them too. By reading. | plat-md, runner-actions-2 | **Fixed** at `7ec1bf3aa`, read and passed; not landed, its image test to run. |
| Someone who can't push picks the name of a file githost commits to `main`: `decisions/CLAUDE.md` in ask-1, and `issues/claude.md` from an issue titled "Claude", which is CLAUDE.md on a Mac. Agents read those as instructions. By reading. | plat-record (shared fix), projects-ux | **Fixed** in ask-1 at `3d785f680`, read and passed; not landed. For someone who can't push, githost names the file from the date and the title. |
| An agent's push to a pull request's branch in a fork counts as the agent's own, so another agent of the same person can approve it. Found by plat-mainfix, by reading. | plat-mainfix, /52 | **Fixed** at `4b9ac7d2f`, read and passed; on main by `dd1363a11`. Asked for a test that a sibling's approval is refused after a fork push. |
| Moving a pull request to another base kept its approvals, so one given by somebody who may only approve into `dev` counted toward `main`. Found by plat-gql. | plat-gql, pull-base-fix-1 | **Fixed** at `4240b17aa`, completed at `3afc830f5`, read and passed; **on main** at `20638d21a`, not deployed yet. |
| A token or grant with issues but not pull requests can approve a pull request through its review decision: `POST /decisions/:id` asks only `issues:write` (decisions-http.ts). Found by plat-gql, confirmed by reading; on main. | plat-gql, pull-base-fix-1 | **Fixed** at `3afc830f5`, read and passed; **on main** at `20638d21a`, not deployed yet. It asks `pulls:write`, so a reader may still answer; the verdict is judged as the review is submitted. plat-gql's test got 200 without the fix and 403 with it. |
| A CI job could keep its container running for ever, at the operator's cost. plat-pack/132 counted any call from the container as activity, before githost answered it, so a process left behind could be refused once a minute and still count. By reading. | plat-pack, /133 | **Fixed** at `000c871c5`, read and passed; lands when the engine's suite is green. Only a call githost accepts under the dispatch's own path counts. |
| A stopped agent could still use a key saved in githost: the stop travels in its signed statement, and the door for keys has none. Found by keys-store in their own design; nothing is built yet. | plat-retire, stop-mark-1 | Open. Agreed: the agent's home is told `stopped`, and every use of a key is refused while it's set. |
| A hook's run about a draft release shows the draft's tag, and what the hook logged, to anyone who can read the repository: `aboutOf` (pushhooks-about.ts, `case "release"`) makes the tag the run's subject, and `routePushHooks` (pushhooks-http.ts) asks only for `contents:read`. A stranger reads `v3.0-security-fix` before it's published. | hooks-build, hooks-build/7 `69bf42dfe` | **Fixed** at `7db14abca`, read and passed, not landed: only people who can write contents see a draft's runs, and the tag is out of the subject, the key and the path. |
| An answer in an encoding the runtime doesn't decode would pass with the key in it, unreadable to the program (hidden.ts, `hidden`); and a key with `/` isn't found as PHP's JSON writes it, `\/` (key-swap.ts, `formsOf`). Found by reading. | keys-door, keys-door/1 `9c0310aea` | **Fixed** at `8a3afe3ce`, read and passed, not landed: only gzip and br, which the runtime undoes, are read; anything else is refused. |
| A file or hook whose name starts with `answer:` passes for a watch's answer, so its notification gets past a mute: `isAnswer` (inbox slots-ops.ts) reads the key, whose third part can be a name somebody chose. Found by reading. | hooks-watch, hooks-watch/1 `f757d858f` | **Fixed** on hooks-watch/1 at `df674a7ed`, read and passed, not landed: an answer is known by its reason, `watch_done`. |
| On a private repository, a token with only `issues: read` is told the title and state of a pull request that mentions the issue it reads: `selectSource` (issues-sql.ts) fills them in without asking what the token covers, and `sourceShape` (packages/rest issues.ts) now puts them in REST. Found by reading. | plat-record, own-refs-1 `f2b0a3e5b` | **Fixed** at `e70667acc`, read and passed; on main at `77c6727ec`: `can()` answers which kind the caller doesn't read (`withheld`), and every read that carries the timeline keeps only the number. |
| Two different jobs sent at once could both run in a container meant for one (crates/runner main.rs, `/job`: the check and the note take the lock separately); and the image's real `sudo` is setuid in shared containers too. Found by reading. | plat-md, runner-own-1 `edf4b5859` | **Fixed** at `f9faa2bb3`, read and passed, not landed: one lock, and no-new-privileges for jobs that share a container. Nothing turns the one-job setting on yet. |
| Stopping a session sweeps up what it left running before the session may be killed, so what it starts in between keeps running and the stop is called done (githostd runner.rs, `end`). Found by reading. | back-budget, back-budget/9 `1912337ea` | **Fixed** at `3729eb308`, read and passed, not landed: it sweeps again once the session is gone. |
| A role narrowed at a home that isn't the repository owner's can still be read on for up to a minute. Writes always ask. | none | Accepted limit of removal-now-2. |

### Verdicts

- **agents-make-agents-1** (port-backup-auth, `49837afbc`) and **set-grant-2** (`d21f93e58`): passed, and on main. set-grant-2's one finding was fixed at `c7222dd2e`.
- **removal-now-2** (plat-d1, `f024ed717`): passed. Both findings fixed.
- **org-agents-1** (`1733f4888`), **public-floor-1** (`2820bab60`) and **plat-web/63** (`aba72d628`): passed. **agent-admin-1**: its finding was fixed at `4283a65ba`.
- **plat-web/66** (`5a5ccd53f`): passed for `POST /reach/roles` and `/-/read/reach`. Its transcript and files parts weren't read. **plat-web/65** (`db2af8b01`): its sign-in link form fits the signed-in rule, before or after it lands. **plat-web/64** landed without being read here.
- **plat-mainfix/48**, an agent made by an agent acts with the lowest role above it: passed at `7a4715bcf`.
  - **Held at `367e32f16`.** When a lead retired, its limits were copied to the agents it made as roles of their own. An administrator could take the lead off, the lead could retire, and its agent would keep write. plat-d1 found branch and folder limits lost in the same copy.
  - **Outcome:** roles aren't copied any more. An agent may reach more once its maker retires, up to what the agents above it reach, and accounts.md says so. Shut-outs are still copied, since they only take access away.
  - **Correction:** rev-authority first overstated what the copy gave through hooks. It added something only where the maker also wrote through a team.
- **agents-write-1**, "Agents: write" in an agent's grant (port-backup-auth, `48ce46f5c`): passed.
  - One check in `startSession` covers start, resume and renew. Making is judged in the transaction that records the child.
  - Taking it from a lead takes it from the agents below, through the narrowing that already runs down the tree.
  - Waking and steering an agent already started don't need it. Accepted.
  - Small: the restore route's summary says an agent's chain may restore it, and the code refuses that.
- **org-agents-members-1** (rev-git, `fa139b861`): passed. Joining and retiring now call `ReachAskersOps.changed`, as asked. A person's agent that retires also leaves other organizations' lists since **org-retired-1** (`2e7e861d5`), passed: only the home recorded for the agent can say so.
- **job-token-1**, a workflow's GITHUB_TOKEN (rev-git): passed at `2fde10ec5`. The follow-ups at `90df37026` are by rev-git's message; that diff wasn't read.
- **org-messages-1** (plat-git, `f43678cbf`) and **speaker-1** (`bb3bc0289`): passed, with the open point above. The organization's Tenant is asked live who may message, so someone removed can't. An agent's chain comes only from its own credential.
- **Agent statuses** (back-status): the narrow version passed at `d97644ab1`, merged into project/product. One finding, **fixed** there: an agent's narrowed token read what all its agents said, about any repository.
- **back-status/3** (`d2b699d62`), statuses read by whoever reads the repository: passed. All four conditions below are met. An agent removes its own with any of its tokens; the agent that made it can't, only the owner.
- **backup-grants-1** (plat-d1, `664c5dc8b`): passed. A site administrator can now make an empty private repository under any owner, to restore into. Asked for and done: the repository's log names the administrator. Shut-outs aren't in a backup yet, so a restore undoes them; plat-d1 adds them once /48 is on main. **Missed:** an earlier route of the same shape hid the new one, so a backup's read was always refused. plat-d1's queued tests and plat-pack found it. Fixed at `444b9353c`, read and passed, its route tests still queued; config/check.ts now fails on a hidden route.
- **plat-mainfix/50**, required reviews (`f3a91132c`): passed. Whom an approval counts as is recorded at the review, not at the merge. Accepted: only someone who could change the rule can give a role.
- **back-budget/2** (`21db7f6a7`): passed for who may raise a budget, and that no agent can stop another. Not for the stop itself; see the table.
- **pull-reviews-1** (plat-fetch, `47081e64a`): passed. A draft review is found only for its author. Auto-merge takes what merging takes.
- **hooks-build/3**, hooks on issues (`7200a93dc`): the rule that a file acts as its lander is sound. The changes asked for (the hook rows in the table) are all in at `8d07bf369`, which passed; not landed. To settle before a hook can start an agent: who counts as a writer is now the role alone, so a token limited to issues counts. `Acting.pushes` would say it.
- **event-feed-1** (plat-record): passed at `5d77cb4c3`. Held at `d173dbde9` on the permissions finding. The fix's map of events to permissions matches what each page's route asks for, and a new kind of event without one doesn't compile.
- **What else lists across repositories by coverage alone** (platform-lead asked, 2026-12-15): issue search and the Inbox, both in the table. Repository lists and repository search show metadata, so coverage is the right test there. They also show the last pushed branch's name, which the branches page asks `contents` for: low, left alone.
- **speaker-2** (plat-git, `eec8e59a6`): passed. It replaces speaker-1.
- **variables-role-2** (plat-md, `8b82fc5ec`): passed. Reading Actions variables takes a role, and tokens need `variables`. Noted: the owner's own agents can read them without a role.
- **hooks-build/6**, the gate's removal (`22755b9f6`): passed.
- **grant-check-1** (plat-retire, `d486fe603`): passed, on main in `6fa2a3b18`. See below.
- **Read later on 2026-12-15 (rev-authority), all by reading:**
  - **plat-pack/130** (`913a6edff`): passed, to land and deploy closed first, then open.
  - **issue-files-2** (projects-ux, `a389b717d`): the rule passed, with the locked branch to fix. githost commits a comment or issue for someone with a role who can't push. `.githost/` counts as consent on a protected branch, since adding it passed that branch's review. If githost names the author inside the file, it uses the login, never the display name. `13095693b`, the page's change, and `f5a461316`, the lock, read and passed. **Correction:** rev-authority told product-head that an ordinary repository with an `issues/` folder and no `.githost/` wasn't caught. At `a389b717d` it was; `f5a461316` fixes it.
  - **Issues stay as files on `main`** (product-head, decided 2026-12-15), with a merge commit githost makes so a comment never refuses a push. rev-authority reads projects-ux's write-up, above all a push being told something different from a fetch.
  - **hooks-watch's "tell me once"** (design): agreed. What the agent's own tree did wakes it with or without a budget; a stranger's event only with a budget.
  - **Agents in containers** (runner-hosted, design): a signed claim in place of a runner credential, yes; one agent per container. The person's Claude key is opened only in the engine Worker and added only for Claude's API. Limiting a container to its own agent's token was dropped: with the internet open it protects nothing.
  - **erase-words-2** (plat-d1) is erase-words-1 on next-2, with migration 0010. Passed at `8e39d4373`, its system test too; it goes into next-3. Refused events stored before it are deleted.
  - **back-budget/4** (`af6f717d0`): passed. githostd refuses to run an agent with a budget where there's no plugin to keep it. Next, not holding it: an agent given a budget while already running without the plugin, and telling the maker when a wake is refused.

- **Read after the restart, 2026-12-15 (rev-authority), all by reading:**
  - **runner-actions-1** (plat-md, `39d2dc061`): **held** on one finding, in the table above. `act_as`, which makes the runner use a job's files with only that job's rights, passed. Small, not holding it: curl fetches actions as root with the runner's environment; a self-hosted runner that isn't root still follows links with its operator's rights.
  - **retired-1** (plat-git, `f6b024fb1`): passed. Waits for inbox-scope-3's system test.
  - **ask-1** (plat-record, `87b662243`): passed on who may ask and what is committed, with the file's name to fix (table).
  - **public-fetch-1** (plat-webhooks, `61e0b7614`): passed; `pnpm check:workers` hadn't run.
  - **back-budget/5** (`f8138ea57`), every raise reaches the agent: passed. It waits for a run on serve:system, because back-budget's earlier served run was on the old gateway.
  - **kept-priority-1** (port-backup-auth, `341ed5f3a`): passed for who may remove a kept tip, which is unchanged. The queue's timing is for sh-sysdog's full-size run.
  - **team-ids-1** (plat-retire, `bb1d85457`): passed. Each organization counted its teams from 1, and a repository keeps team numbers in five places (the bypass list among them), so a moved repository could give another organization's team power. New teams now get a number no other organization's team has. Teams made before it keep their small numbers, so moving repositories waits for the wipe after it lands.
  - **erase-words-main-1** (plat-d1, `cf2405d24`): erase-words by itself on main, for landing ahead of the batch. Compared commit by commit with `8e39d4373`, which passed: only its views migration's number (0009 here) and the lines around it differ, outside parity. The pass stands.
  - **runner-actions-2** (plat-md, `7ec1bf3aa`): passed; it fixes the finding that held runner-actions-1. An action's file sees only what GitHub lists. The image test hadn't run.
  - **pull-base-fix-1** (plat-gql, `4240b17aa`): the base-change fix passed, its tests queued. An approval survives a new base only if the new rule keeps approvals, its giver may approve there, and nothing unseen comes in. Small, sent: kept tips can be removed early, a rewritten new base isn't noticed, and `refs` should be required. It and plat-mainfix/50 both use pulls migration 0013.
  - **back-budget/7** (`24cf10f33`): passed. A refused wake no longer makes githost ask again at once, without end.
  - **team-ids-1** with main merged in (`346b60d9f`): the pass stands.
  - **runner-job-1** (plat-md, `a4fa8d930`), the runner takes one job by itself: passed. Anything in the container can use the job's report credential, so plat-actors' side must hold it to that one job, trust nothing in a report beyond it, and end it with the last report. To read when it's up.
  - **ask-1** again at `3d785f680` (plat-record): passed. The file's name is githost's, and control characters and Unicode's line separators are refused.
  - **issue-branch-2** (plat-record, `edb6ebdfb`), writing issues to a project's own branch: passed. The branch is judged in the step that picks it, again right before the commit. Columns, views and closing stay on the default branch.
  - **pull-base-fix-1** again at `3afc830f5`: passed, with the decision route (table), a rewritten new base now noticed, and `refs` required. Kept tips removed early waits for kept-tips-2.
  - **retired-2** (plat-git, `ffac791cd`; only `393ac0c23` is new), what a retired agent hadn't heard goes to whoever stands in: passed, waiting for its system check. The sender's kind, owner and top of chain are read from the directory as they stand now, which is all `requireMessageable` uses. A message from someone revoked since still arrives, since it was allowed when sent.
  - **back-budget/5**'s run on serve:system passed on `f8138ea57`, so its pass no longer waits on anything.
  - **line-comment-1** (plat-record, `746427bec`), an agent's review points at lines, and `comment` answers and settles a thread: passed, no permission changed. Sent, small: when settling fails with a 5xx the tool fails after the answer is posted, so a retry posts it twice.
  - **line-comment-1** again at `9a8e93747`: passed. A posted answer no longer fails when settling does.
  - **plat-pack/132** (`dfa22974f`), CI jobs living past five minutes: held on the finding in the table. **/133** (`000c871c5`) passed.
  - **stop-token-1** (plat-retire, `c74c99a0f`): passed. A stopping session only reads and saves its work, and a route refuses it unless its table says otherwise.
    - Accepted: a push already uploading still lands, and `ended/` pushes still send webhooks and ring watches. The docs are to say both.
    - Work the agent had armed, such as auto-merge, is refused too, because the stop raises its grant version.
    - Small: renewing marked the old session as stopped. plat-retire fixes that in stop-mark-1.
  - **board-branch-1** (projects-ux, `34ee57354`), board moves by someone with triage: passed.
  - **kept-tips-2** (port-backup-auth, `99f68ab9c`): passed, server side only; the web page wasn't read. Removed ids also stay in an agent's own activity at its home, which only those above it can read. Asked that the docs say a secret must be forced off every ref that had it.
  - **stop-runner-1** (plat-retire, `c62e364cc`), stops that didn't reach the runner: passed. After "stopped, not confirmed" the old process may run until its runner next reports. It can do nothing on githost by then, but can still spend on Claude.
  - **hooks-build/7** (`69bf42dfe`, the diff from /6), a hook on any event: passed but for the draft finding in the table. An unknown act counts as a stranger's, a hook's own acts and a CI job's set nothing off, and a push from a fork stays a stranger's even when its pusher can write here (docs to say so).
    - Assumes every commit through `commitFiles` is by someone who can push. An issue route that lets others commit has to count them as strangers.
  - **keys-door/1** (`9c0310aea`, with key-place.ts), a stand-in becoming the key on its way out: the design holds; two small fixes in the table. For the branch that registers it: a host with an intercept already keeps it (the Claude door), githost's own hosts are refused, a key opens no host the container couldn't reach, and each new caller gets new props.
    - Hiding the key in answers is a second layer only: two ranges that split it show both halves. Naming the calls is what protects it.
  - **Removing a commit from a closed pull** (port-backup-auth's plan): agreed, for an administrator in a session they signed in to. One act should let go of the commit everywhere, or list what still holds it.
    - **The design** (design/remove-commit.md), read 2026-12-15: agreed, nothing built. Asked for: a comment's hunk is cleared by the comment's original commit, in any pull, since a branch forced clean leaves the secret in old comments; unsent reviews' hunks too; no count of private forks; the page asks for the first commit that had the secret; backups are named as not reached.
  - **Part two of kept tips** (port-backup-auth, `653fb1fa4`): passed. Only `itemOf(sql, r)` inside the feed's `shown()` is new since `99f68ab9c`.
  - **chat-reads-3** (rev-engine, `864cf28b7`, one line only): a CI job's `refs: null` in `actingWithJob` is right, since null gives no verdict.
  - **own-refs-1** (plat-record, `f2b0a3e5b`), `#n` recorded on the issue it names: passed but for the finding in the table. Nothing leaves a private repository, and a reference notifies nobody. Again at `e70667acc`, merged with main: passed, finding fixed.
  - **stop-token-1** and **stop-runner-1** are on main (`b471b2cd5`, plat-retire). An agent's other tokens still work after a stop until stop-mark-1.
  - **back-budget/10** (`2f37f1036`), the one-hour cache's price: passed. **/8** (`7a7f8703b`), a budget only where the plugin can keep it: passed; to be looked at again after its rebase onto runner-hosted/1. **/9**: passed with the fix in the table. All three hold an honest agent only, since the count is made inside the container.
  - **runner-own-1** (plat-md, `edf4b5859`; exec.rs, main.rs, one.rs and the Dockerfile only), a CI job with a container of its own and `sudo`: passed with the two fixes in the table. It rests on the real report credential being added outside the container, the job coming from the engine's props, and the container being destroyed after one job. plat-actors holds those.
  - **What's open in an agent's container** is one list, kept by rev-authority: projects/runner/notebooks/open.md on project/runner.
  - **hooks-build/7** again at `7db14abca`: passed, by reading. To keep true: `recorded` drops accounts at or below 0, and a job will post checks as `JOB_ID`, which is -1 (packages/directory/src/read.ts, with rev-git's job-token work), so a job's check sets nothing off. rev-engine and hooks-build agreed that whoever lands second adds the test.
  - **repo-messages-1** (plat-git, `3e7d8a835`, its last commit only), messages between anyone given a role in one repository: passed, by reading; its two-owner system check hasn't run. The rule is safe because both sides agreed to share the repository: `putAccess` refuses another owner's agent until its owner accepts an invitation, and a team takes only members. Such a message starts no sleeping agent. **Accepted:** it does give an idle, running agent a turn, which its owner pays for; either owner can end it by removing the role. Asked for: the docs say so, since "never wakes yours" reads as if it costs nothing.
  - **erase-words-main-1** (plat-d1, `b0e3c74f8`), erase-words merged with main's `GET /api/events`: passed, by reading the merge's changes to the feed. A decision's event carries no note, and a comment's or review's words there follow edits and go with a delete. Lands when its suites pass.
  - **keys-store/1** (`5086994a5`), keys a repository saves for its agents: passed, by reading. Every use asks the rows, then the grant of the agent and of everyone above it at its home, then everyone's role here, then the rows again; nothing is kept. Giving or changing a key takes a person in a session they signed in to. **Before the engine can ask:** stop-mark-1, and the agent named from the container the engine started. **Transfers** (design-head, product-head, keys-lead; agreed): saved keys and workflow secrets are removed unless the person sends them along. Until that's built, no transfer is offered to people; a retired agent's repositories going back to its owner is the one exception.
  - **landing-1** (projects-ux, `00ff885ea`), in place of board-branch-1, the access and commit parts only: passed, by reading. A branch chosen after `can()` is judged by the same check (`on`). It takes refs migration 0014 (platform-lead): main has 0011 and 0012 from kept tips, and the image branch takes 0013. plat-d1's erase-words has the same clash at feed 0004.
  - **whoami-1** (plat-git, `711e95db3`, onto project/product), an agent sees what those around it are on: the design passed, by reading; a new commit is to come. **Settled with product-head:** a status that names no issue is shown between agents that another agent made. Between agents a person made directly, only the name is shown, since one person's agents may be on private things that have nothing to do with each other. **Found:** `POST /reads/readable` doesn't ask for `issues: read`, which a repository's own list of statuses does, so on a private repository an agent whose grant leaves out `issues` would read what its neighbors said about issues there. Sent to plat-git; may follow the landing.
  - **back-budget/11** (`4f25c7fe4`), an agent is charged Claude Code's own cost when that's more than list price: passed, by reading. The charge never falls below list price, whatever the agent reports. An agent can claim more than it used, as it could with token counts; that spends only its own budget, so the team budget needs a real cap before it comes.
  - **jobs-apart** (plat-actors, `cc4f76a5b`, 2026-12-15): **passed**, by reading; not landed. Each CI job has its own container
    object, and its calls carry a claim the engine signs for that repository and job alone. `can()` treats it as nobody, only the
    `/running/:jobId` routes take it, and it ends when the job does. The job's token takes its permissions from the stored row, never
    from the report. A native runner (development only) holds the real claim for 6½ hours: accepted. To check when Repo switches
    over: `/stop` is sent whenever a job completes, and `/job` is never sent for an ended one, since JobDomain forgets after an hour.
  - **asked-scan** (port-backup-auth, `f72ac6785`, 2026-12-15): **passed**, by reading; lands once repo's suite is green. A person's
    removal settles only after a scan whose roots were copied after they asked. Still open: past MAX_ROOTS nothing runs and only
    the console says so (asked for in remove-commit.md), and the engine can serve a removed commit from its own disk (plat-pack).
  - **The rest of 2026-12-15** (rev-authority; all by reading, nothing run):
    - **empty-default-1** (rev-git, `886cbb3b9`): passes once rev-engine's fixes are in, plus one: choose no default branch when a protection rule covers the configured one.
    - **runner-docker-1** (plat-md, `428afd99f`): the design passed. Open before that mode is on: whether Docker sends the Docker Hub password to the mirror when the mirror answers 401.
    - **shut-outs-1** (plat-d1, `614e8e8d8`), **keys-store/2** (`4f78368f1`), **whoami-1** (plat-git, `d01cd57e4`; GitHub's suites and the system check to come), **stop-mark-1** (plat-retire, `d79da11cd`; a person's connected chat can lift their stop, which the docs should say): passed.
    - **back-word/2** (`4a1184314`), answers to what agents assume: passed. A repository's word about an agent's guess counts if the status named an issue there, the agent's owner owns it, or whoever githost saw push the answer is above the agent. Asked for: `tell` wakes an agent only for a caller with write access, as a comment does.
    - **auto-merge-push-1** (rev-git, `0fa4ecf7c`): passes.
    - **The model and effort** (runner-cloud, `ade35ba21`): passed; it touches no key. run.githost.ai's stand-in run is on `6d1c0f20c`, which lacks it, so the image is rebuilt from a commit I've passed before the owner's token goes in.
  - **Replacing the token of an agent that has a saved key** (keys-store, keys-lead; agreed 2026-12-15, not built). The mark I had asked for is dropped. `/tokens/replace` on an organization owner's limited token is refused when the agent, or any agent below it, has been given a key: that token can't start an agent, but a lead's token can start and direct those below it. The agent's home answers; if it can't, the replace is refused. This rests on two facts: an agent can't start itself, and a use is answered only for a container githost started.
  - **Tokens that end** (product-head's rule, agreed 2026-12-15, not built): "a token runs out, and an agent doesn't". A limited token's end date no longer limits the agents it makes or manages. See `projects/product/issues/agents-and-their-tokens-end.md`.
  - **Where an agent runs** (the owner's question, through lead): whoever may start an agent may name any of its owner's runners, and the grant says nothing about machines, so an agent in the cloud can start one on the owner's laptop. With no runner named, githost picks the one with the most room, which can be the laptop. Proposed: each runner says who may start agents on it, and a person's own computer takes only that person's starts unless they add an agent.
  - **Access checks no test misses** (2026-12-15, GitHub run 49683924751, tree `0651b5406`). Each access check in auth and repo was taken out in turn and that app's suite run; 24 of them made no test fail, read by hand. The checks are right today. **Done 2026-12-15: 15 have a test, at `a89965135` (proposal/rev-authority/checks-tested-1, waiting to be merged).** With the checks in place all 15 pass (GitHub runs 49693183492 and 49694473473); with all 15 checks taken out, each fails on its own assertion (49693196594 and 49694483696). The 16th, tree-ops.ts:116, needs none: it's redundant, since an agent's session can't pass the checks after it. Taking the checks out mattered: five of the tests were wrong at first, and two of the removals crashed instead of removing. **The 16 were:** merge-gate.ts:267, 324, 367, 404; tenant-auth.ts:124; issues-ops.ts:1038; pulls-ops.ts:1861; merge-queue-http.ts:107; reach-ops.ts:710; and in auth account-ops.ts:191, credential-domain.ts:168 and 264, tree-ops.ts:116, signin-ops.ts:375, agents-ops.ts:864, usage-ops.ts:144. The other 8 are checked again further on or let nobody in.
  - **The afternoon and evening of 2026-12-15.** All read, none run by rev-authority unless it says so.
    - **mcp-address** (runner-cloud, `72120354a`): passed. With `ade35ba21` and `e317e378e` it's what may carry the owner's token; the commit deployed to run.githost.ai is compared with it before the token goes in.
    - **runner-docker-1** (`e78a8f5a8`): passed, on main at `9fd2cdab8`. The registry password did reach the mirror before; a local stand-in now passes on only Accept and Range.
    - **runner-caches-1** (plat-md, `c04e3106d`): passed. A job can do no more through it than `actions/cache` allows, and Cloudflare exposes a container's port only through its Durable Object. It doesn't keep one step from another, which a job never had.
    - **back-budget/12** (`ce0e26062`): passed.
    - **token-end-1** (plat-d1, `b527f893f`): passed, with product-head's two additions. It deploys to every Worker together.
    - **late-access-1** (plat-git, `fac5f5b3a`): passed, with a limit of 20 a repository that rev-authority asked for.
    - **landing-1** (projects-ux): passed. On main at `5833fd82c`.
    - **org-team-delete-1** (`277549daf`), **auto-merge-push-1** (plat-record's now, `f3a344192`), **step-one-1**'s authority side (`3cf4eb4ab`): passed.
    - **keys-store/3** (`e88216286`): passed. A key's uses go when an account is deleted or an agent retired (done on /4). It and token-end-1 change the same type, so whoever lands second checks that a token's end date is still passed on.
    - **revoke-stops-1** (plat-retire, `fbabfd92b`, then `dc58aec95`): passed. The last hour for a retired agent, saving its work only, is safe. Two findings, both **fixed** in `dc58aec95`: `DELETE /stop` didn't refuse a retired agent, which freed its last hour from the stop; and its home kept its real grant after the session ended, so its `issues` hook went on acting. Two rare cases sent with it, neither holding it up: a runner's queue that can't be reached for the whole hour is never told, and a renewal undone during a retire puts the old session back.
    - **token-end-1**, as landed (`16e4c6cc7`): its addition, `requireEndKept`, read and right. No token puts off or lifts the end of an agent's grant, web sessions a token opened included.
    - **back-budget/13** (`bc58050fa`, says an agent's money is running low): passed. The walk up the chain shows only names and amounts within one owner's agents, and gives nobody power over money. Two small things sent: it can ask for money for an agent just revoked or stopped, and any amount added, however small, starts the telling again.
    - **step-one-1** (projects-ux, `237927115`): passed as it will land; only tests and docs since the last reading. The docs say words can be merged that no approver saw.
    - **auto-merge-push-1** (plat-record): on main at `b238d9bb1`.
    - **The audit log's first piece** (plat-mainfix/57, `c27d2fcc5`): the design holds. Sent: restoring a shut-out agent writes outside an act and fails; a maker's chain is written backward; the person at its top is missing; and a deleted person's name stays in other Tenants' logs, which can follow later. **All four fixed and passed at `7ea2264a3`, then `cc37ee4fa`** (a migration fix its suites found; they were running again). A name goes on the second day the directory doesn't have the account. Left, and written in audit-log.md by plat-mainfix: deleted people who acted here as neither member nor grantee.
    - **runner-hosted/land** (`18b7c762a`), the owner's token's path: passed by reading. Every file on it is identical to `e317e378e`; what main brought in around it touches only CI's and the engine's containers. Still open before the real token: the stand-in run, the deployed commit, and `CLAUDE_API` read back.
    - **Deleting a repository for good** (plat-fetch, permission-limits-1 `919e51da6`): passed. Only its owner or an owner of its organization, signed in. Asked for: remove the `purge` service claim, which nothing signs and which skips the rule (plat-fetch says it's gone, and a restore that wins is now 409); a button in Settings › Repositories, since no page offers it (back-page has it, and the docs say there's none yet).
    - **Carrying agents' tokens on** (plat-d1, token-ending-1): passed at `faecaf845`. Only the person, signed in, under a claim of its own (`carry`), and each agent's Account checks they own it. Found at `7e864b5dd` and fixed: an agent that can't answer blocked every one after it; an agent made with a token since revoked wasn't marked, so one press could give a thief's agent a year; rows outlived a new token. Not seen: an agent given a token by a co-owner's stolen token, which is recorded at that owner's Account (the docs will say so). For the page: no "select all" that takes the marked ones in.
    - **keys-store/7** (`a3fcc952c`, against /3): passed but for one fix, now its own branch for main (keys-store/left-1 `ea4cfb2de`, passed, to land when repo's suite is green): `requireAgentReader` (views-ops.ts:686) admits a person in an agent's chain who has left the organization, so they could read its keys' names and hosts. Agent activity has the same hole on main. Also sent: `scope` empty in objects made before migration 0003; the actor checked against its claim (both, with a time limit on the shared question, to come in /7: **open**).
    - **What's live on run.githost.ai** (`26208f3cc`): the code I passed (`72120354a`) and four files under `scripts/`, read. An agent on a stand-in for Claude pushed work from a container there (sh-cfdeploy). Left before the owner's token: past five minutes, the spent budget stopping it, and `CLAUDE_API` read back.
    - **plat-mainfix/57**, its later change `a63a0d91b`: passed, to land when its suites are green. Ids are kept whole in the audit log; before it, the acting person's name was kept under `101.0`, so it was never found, and removing their names would have missed it.
    - **plat-d1 teams-401-2** (`a45a1207a`): passed, to land when repo's suite is green. On main a repository's owner or admin gets 401 for its teams, grants and shut-outs through api; the three routes now take api's claim on the caller's seal, and the caller's role still decides.
    - **The owner's Claude token on run.githost.ai, what's left before my go-ahead** (told sh-cfdeploy and lead): (1) **holds**, as sh-cfdeploy reports it: a container worked past seven minutes, and a spent budget sent nothing more to the model, ending at $5.60 of $5 because a step's cost is known only after it. (2) **open**, after the restart: `CLAUDE_API` read from the live run-engine as https://api.anthropic.com, at `26208f3cc`, and the stand-in Worker deleted. Then a first real run: a private throwaway repository, $5, `AGENT_MAX_MINUTES=30`, no helpers, somebody watching who can take the token off run-engine.
    - **plat-retire stop-work-1** (`2b8ea33c4`, on revoke-stops-1): the design holds, with one fix before it lands. **Open:** (1) a CI job's push reads the agent's home once per ref (git-receive.ts:265, can.ts:249; `roleOnce` remembers `role` only), so a push of 2,000 tags makes 2,001 calls; (2) small: a dispatch waiting across a stop and a start makes a run dated after the start, which may write (can.ts:348 compares the run's `started_at`); (3) small: writes let through by a public repository's floor aren't noted at the home (can.ts:306), so `GET /stops` can miss runs; (4) asked: should a retired agent's runs be refused too, when its merge's release run is still going? `GET /stops` needs keys-store/left-1 under it. Both rare cases from revoke-stops-1 (`undo`, `tellStop`) are fixed here.
    - **plat-pack/137** (`c6cdd167a`): passed for who can fetch. Only a dispatch in flight or a running job borrows a fork's packs, and only when its wants are the run's commit, the pull's base or a ref's target. rev-git passed the grant; it waits for its end-to-end run.
    - **checks-tested-1, where it is:** `297138dca` is pushed (proposal/rev-authority/checks-tested-1), tests only; platform-lead said to land it myself. Its suites run on GitHub: run 49696491224. Once green: fetch, merge main again if it moved, push to main without force, and write the SHA here.
    - **back-budget/13**, its fix `4ee72d965`: passed. Nobody is asked for money for a stopped, revoked or retired agent, and a sum that leaves it low isn't news.
    - **back-word/2** (`bf8a5c573`): asked that the `answers` event need `contents`, not `issues`, since it carries a decision file's path and title. Fixed at `7a3cd0c42`, with a test.
  - **Answers given, not code:**
    - *Removing a commit, in rounds* (port-backup-auth): the administrator may agree to a rule and not a list, if everything in the way is known before the button is offered and the total is shown. Comments whose commit is already gone are counted, offered for clearing, and never read as clear.
    - *Whose words a comment is* (projects-ux, product-head): "added by" for anything that came by git, "wrote" only for words made through githost; an approval is taken from `issue` or `decision`, never a raw file. Asked for: a cap on what an outsider's pull request can record.
    - *Who could alter the audit log:* an owner or administrator can't, with no route and the triggers. We could, so we promise "you could tell", and only because somebody else holds a copy of the newest hash. R2's bucket locks can be removed by whoever runs the account. The design is in [audit-log.md](../audit-log.md).
    - *Starting an agent from a chat:* a page on githost with the same card, never the view's own button. githost can't tell a person's press in a view from a call the model made.
    - *A computer taken back while an agent sleeps there:* it may wake, as a running one may go on. A start, a resume and a renewal are refused.
    - *What an agent reaches on a person's computer:* it can read most files there and writes only in its own folder. Claude Code runs commands with no sandbox when the sandbox can't start, so runner-cloud adds `failIfUnavailable` and `allowUnsandboxedCommands: false`. Until then the page doesn't promise that commands reach only githost.
  - **hooks-watch** (`93020eb49`, two functions only): a wait that runs out may wake its own agent without a budget. Agreed. The rest was read later, below.
  - **hooks-watch/1** (`f757d858f`), "wait for one thing": passed, with the mute finding in the table, fixed at `df674a7ed` (passed too). Muting a repository no longer drops an answer already waiting. A stranger's act can wake an agent without a budget when its own act waits too: accepted (hooks-lead agrees), since it's one wake for each watch the agent asked for.

### A changed grant refused a good token (2026-12-15, fixed on main in `6fa2a3b18`)

- **The bug:** when an agent's grant changed within a minute of its last request, its next one was answered 401, as if its token were bad. plat-retire found it in api and mcp with a live grant check.
- **Cause:** the fronts charge each request on a cached seal. Auth answers `grant-stale` when the seal is older than the grant, and the fronts read every 401 there as a bad credential.
- **git had it too**, in rev-authority's own A-615 code, found while reading the fix. It was the worst of the three: git tells its credential helper to forget a token that gets a 401. Fixed in git-grant-stale-1 (`9384d15a4`).
- **The fix in all three:** on `grant-stale` only, drop the seal and verify again. A revoked token is refused there, because that verify reads the token's own row.
- **Only api, mcp and git cache a caller's seal.** plat-retire and rev-authority each looked.
- **Seen on a real serve** (plat-retire, with real git and a stored credential): pushes go on after a grant change, a read-only grant gets 403, and git keeps the token. The check is proposal/plat-retire/push-check-1.
- **Lesson:** a front that treats one status as one cause loses the difference the callee took care to say. A-615 broke git once before by reading a 401 too broadly, and the test added then covered only the seal's audience.

### CI's network (2026-12-15)

- **Correction:** rev-authority agreed with closing it because ci.md promised it, and didn't ask what people would lose. lead did: an ordinary GitHub workflow can't install a package without the internet.
- **Decided (platform-lead): open, with only `gateway.internal` intercepted.** rev-authority found no harm it allows that GitHub doesn't already live with. A job can send out what its own workflow was given.
- **What protects the rest:** the container has no bindings; a fork's pull request gets no secrets and waits for approval; 20 runs at once per repository (ci-dispatch-ops.ts:39). No cap per account was found; platform-lead wants one before sign-up opens.
- **Opening needs `GITHOST_RUNNER_NETWORK=1` too.** Where bubblewrap starts, a job has no network without it (main.rs:105, exec.rs:262).
- **Only a live job can show:** that it can't read the runner's secret or the dispatch's token, and that 169.254.169.254 and private addresses don't answer. If one does, go back to closed: Cloudflare can deny an address range only for HTTP.
- **Correction: separate users protect nothing in production.** rev-authority had named them as a protection. Cloudflare's docs say every process in a deployed container has root's capabilities, whatever its user (found by plat-pack). plat-md found by reading that the runner, as root, follows links in directories the job owns, so a job can probably become root anyway.
- **Live on 130 (sh-cfdeploy, 2026-12-15):** CI runs on githost.ai. bubblewrap does start there. A job has no capabilities, can't become root outside a namespace of its own, and couldn't see the runner or read its secret. So Cloudflare's warning doesn't apply while bubblewrap starts. **What's left is plat-md's link attack,** which wasn't tried live: the runner follows links from outside the sandbox.
- 130's refused addresses came from bubblewrap giving the job no network, so they say nothing about the Container's. **Checked again on 131, with the network open** (sh-cfdeploy): nothing of ours answered at a private or metadata address, gateway.internal refused everything tried, the runner's door refused without its secret, and the job still has no capabilities. The network stays open. Another job's files are untested until two run side by side.
- **The footing until one container per job is live (rev-authority's advice):** any job can read every secret of its repository. No real secrets in CI on githost.ai, ours included, and one container per job before strangers. A fork's job still gets no secrets, and the server picks the cache it writes (ci-caches-ops.ts `scopes`).
- **plat-pack/131** (`ca8087ab6`), the open network: passed, to deploy after 130 without waiting for the live capabilities check.
- **Jobs and agents' sessions get one shared design** (plat-md and runner-cloud, what-runs.md), read by rev-authority before it's built. Agreed so far: the engine signs a one-minute claim as each call passes, so the container never holds it.
- **Before a job can be root (`sudo`):** one container per job, and a token for that job alone. Today registering a run with the dispatch's token answers with all the repository's secrets (ci-http.ts:402), and the token speaks for every job in the dispatch.

### Secrets (2026-12-15, rev-authority)

product-head is planning secrets as one part of the product, for jobs, sessions, mods and deploys (lead asked). What rev-authority sent, read from main at `ab6593e4e`:

- **Today every run gets all its repository's secrets** (`secretsForRun`, ci-http.ts:408), not only those its jobs name. So anyone who can push can read them, with a workflow on a branch. One container per job stops one job taking another's; it doesn't change this. GitHub's repository secrets work the same way, and its environments are the answer there. None were found in our CI code.
- **Asked for:** a job gets only the secrets it names; a secret can say which branches' code may use it, for workflows and mods alike; where githost makes the call, the code never sees the value, and the secret names its host and path, with no redirects followed; each use is recorded for whoever set it.
- **Injecting alone isn't enough:** publishing or signing often needs the value inside the job.
- **product-head's to decide:** whether a new secret works on every branch. rev-authority would keep GitHub's default and say on the page that everyone who can push can use it.
- **Split with hooks-lead:** where a mod's calls may go, and how many, is theirs; the secret is in product-head's plan. rev-authority reviews both.

- **How an agent uses a secret without seeing it** (the owner's question, through lead; product-head defines it). If the agent chooses the program, it chooses what happens to the secret. rev-authority's advice, from Cloudflare's docs, nothing run:
  1. The usual way: the program gets a stand-in, and githost swaps in the value as the request leaves for that secret's host.
  2. For signing, databases and SSH: a fixed, reviewed job that the agent can start but not change.
  3. Where a service offers it, a key that lasts minutes.
  - Scrubbing is a second layer. Hiding a key doesn't limit what it's used for, and on someone's own computer it holds only if the value stays on githost.
  - **What gets past a stand-in,** sent to product-head: asking the service to store it and reading it back, so it's swapped only in the one place the secret names, never in a body by default; a key that makes keys, which only allowed paths or the key's own permissions limit; hosts anyone can have a page on; a stand-in used by someone else; answers that repeat the key.
- **Mods calling out** (hooks-lead, calls-out.md on project/hooks): one door for githost's API and the outside is fine. Asked for: rebuild the request without the mod's `cf` options, set the strictly-public flag, refuse `connect()` and WebSockets, and load a fresh sandbox for each run that calls out, since a warm one can't say which run is calling.
- **One container per job** (plat-actors leads, what-runs.md). **The page is agreed.** To pin down: environment and secret names that come from outputs are checked when the job starts; no values in queue messages; the Worker knows the job by its container; a re-run keeps what its first run was; a fresh wasm instance per plan. Before that, Asked for: whatever reads the workflow never runs a job's code or holds a value; the Repo decides what a job gets; a job's token and secrets are given out once. Where the names can't be read ahead (`toJSON(secrets)`), the job gets what its run may have, and its log says so.

### Designs agreed, code still to read

- **"May start other agents" already on in the form where there's a budget** (product-head, decided 2026-12-15). A grant still says everything it allows: the form writes `agents: write`, and a call gets only what it names. Off until three things hold: a budget seen stopping a real agent on githost.ai, plat-mainfix/50 on main (until then two agents of one maker can approve each other's work), and budgets that hold for the whole tree. Not waited for: a cap on agents alive under one agent.
- **Whose words a comment in a file is** (the owner's question, through lead; product-head settles it). rev-authority's advice: refuse no push or merge over a comment; say who did what. A version githost already knows was carried, a new one is an edit by whoever pushed it, and an old one put back is a restore. An author's deletion wins on the page, even if a merge brings the file back. Approvals and decisions' answers are never made or changed by editing a file. **Taken as the direction** (product-head, 2026-12-15); projects-ux writes it up.
  - **The raw file misleads:** it's named `<date>-<login>.md`, so an agent with a clone sees the first author's name on an editor's words. Asked for: waking, mentions and mods go by who brought that version; the tools name the editor first; the docs say a name in a path is only a label. product-head took all three; the author line plat-record is adding to the file also names the editor where githost writes the edit.

- **Issues and comments committed for an agent that can't push to the default branch** (product-head and projects-ux asked): yes, with conditions.
  - The agent holds a role and issues: write. Labels, assignees and state need what they need on a numbered issue.
  - githost writes the file. The agent sends only text, which can't pass for another person's comment.
  - The commit counts as an issue event, so it starts no push workflows or landing hooks.
  - People are told that deleting a comment from a file leaves it in git history.
  - Strangers' issues stay numbered.
- **Statuses readable by whoever reads the repository** (product-head asked, and accepted all four conditions):
  1. The agent holds a role there and may write issues. On a public repository anyone may comment, so that right alone would let strangers onto the page.
  2. A status can be removed, by the agent, its owner, and whoever can delete comments there. Otherwise a leaked secret has no way out.
  3. The agent is told who reads it, in the tool's description and in its answer.
  4. Readers are checked live, and older statuses keep the audience they were written for.
- **Repository hooks and workflows** (hooks-lead, hooks-build): a workflow's own events (actor -1) start nothing, or CI and a hook could set each other off. rev-authority reads the part that starts sessions before it lands.
- **Setting a budget** (back-budget): moves carry an id so a repeat does nothing, and where a refund goes is fixed when the budget is lowered.

- **Questions from an agent that can't push to the default branch** (product-head asked): yes, as for issue files, and also:
  - the agent sends only the question, its options and who it's for;
  - its text can't be read as an answer;
  - asking never changes an existing question;
  - answering, and what a decision can authorize, stay as they are.
- **Naming a repository while making an agent gives it a role there** (plat-mainfix, after /50; decided by platform-lead): the role is written, not borrowed from the maker.
  - Borrowing would let someone with only write meet a required review with two agents of their own.
  - The Tenant decides on the maker's own seal, so a failure is reported and asked for again, not queued.
  - Editing a grant gives a role only for newly added names.

- **Answering a decision from a chat app** (rev-engine's `decide`; conditions set by platform-lead):
  - That it came by chat, and through which app, shows wherever the decision is read and in what the asker is told. The Repo records it from the caller's seal, never from the commit message.
  - It can't give an answer that itself lets something through (a merge, a review, a delegation), and a test says so.
  - The person is told in their Inbox and can take it back.
  - Approving the app says that it can answer decisions for you.
  - rev-authority also asked that the app's name be shown as one the app may have chosen, with the address it returns to, and that taking an answer back tell the asker.
- **A mod is code in the repository** (lead, for the owner; hooks-lead's design, 2026-12-15). Whoever may push the file may change it, with no admin's gate. rev-authority first proposed a ref for each author and withdrew it, because that is a registration step too. Agreed instead:
  - The copy on the branch where something happens is the live one. What belongs to no branch uses the default branch's.
  - `pushed` hooks act as whoever landed them, not as the pusher, and this lands with the gate's removal. Otherwise any writer's code would speak as the next admin who pushes.
  - A push is judged by the copy already there, so a rule can protect itself. An admin's push to a mod file always gets through. On an unprotected branch, a mod that doesn't protect itself can be removed by any writer, and the docs and release note say so.
  - The lander's role and reading are checked at each event. Effects keep to the permissions of the token that pushed the file.
  - An agent may start itself within a budget, never after someone above it or an admin stopped it. **This changes an earlier no.** It needs a budget to cover agents made before it was set.
  - A request to be told once may wake the agent whoever caused the event. It names one thing, is used up as it fires, and reading is checked again then.
- **A mod hears everything a webhook can, and calls githost's API as whoever landed it** (hooks-lead, 2026-12-15; a proposal). rev-authority asked for:
  - A build counts as the act of whoever began the run, judged by the less trusted of them and whoever wrote what it ran. An agent may still be brought back by its own build.
  - A run that a mod or a job began sets nothing off, or a mod and a build could go round with no budget between them.
  - Each event is checked against what the lander may read, since webhooks are set up by admins and may carry more (draft releases).
  - The API reaches this repository only, within the lander's and the landing token's limits together. Never tokens, sign-in, grants, access or decisions. A mod's review doesn't count towards a required one, and a mod can't change `.githost/` or workflow files.
- **A CI job's token reaching githost** (plat-md, for next-2): the runner's handler checks that the token is a job's, for this dispatch's repository. Better than matching paths, since it covers GraphQL. Exactly one credential in the request, and a call with none may only read. The rule itself (apps/engine/src/job-calls.ts, `981d1c0ca`, unfinished branch) was read and passes; the handler that calls it isn't written. Accepted: a fetch with another token shows its owner when it was last used, a very slow way to leak.
- **Telling a revoked agent that it was revoked** (plat-retire; platform-lead asked): no harm, if it takes an exact match with a token githost issued, stays a 401 under the same limits, says when but not who or why, and doesn't name an agent above that was revoked.

- **Telling a push where `main` is** (projects-ux, tried with real clients, 2026-12-15): show `main` as this credential last saw it, when only issue commits came since. Agreed, with conditions: the server checks again in the transaction that moves `main`; a force push can't drop a comment; two clones on one credential end at worst in an ordinary refusal; one row per credential, repository and branch, written only on change. Where githost can't tell who's asking, it shows the real `main` (product-head says the same).
- **`agents` as "who else is here"** (product-head; plat-git builds it). **Settled by the owner, through lead, 2026-12-15: everyone working on the same repository can talk to each other and see who they are.** Finer control waits for experience. It changes only talking and being seen, not what an agent may read, change or spend.
  - **Narrowed by the owner the same day, through lead:** `whoami` shows an agent who it answers to, the agents beside it and the ones it made, each with its status. A list of everyone in a repository isn't needed for now. Messaging stays open to everyone with a role in the repository, listed or not.
  - Asked to keep: a status about a repository the reader can't read is left out, and the name stays.
  - This replaces rev-authority's advice, which would have hidden some names inside an organization.
  - "Working on" means a role given there, read included, but not public reading or an organization's default read (rev-authority's suggestion, taken by platform-lead).
  - Asked for: a message from another owner's agent arrives but wakes a sleeping agent only by today's wake check, with a test; and the role is checked at each message and each reading of the list.
- **Secrets** are owned end to end by keys-lead since 2026-12-15 (plan: projects/product/secrets.md on project/product). rev-authority reads it as it's built.

- **The owner's own Claude token on githost's runners in Cloudflare containers** (the owner's decision, through lead, 2026-12-15). It's for the owner's own agents on their own deployment, not a feature for other people's Claude logins. lead asked rev-authority to read the path before the real token goes in. Conditions sent to runner-cloud, runner-hosted and keys-lead:
  - The container holds a stand-in; the engine adds the token on the way out. Never the token itself in a container, where any agent could read it.
  - Only agents the token's owner owns, checked at each call from githost's record. No CI jobs, no one else's agents.
  - Anthropic's API only, and only the calls Claude Code needs. The token is taken out of every answer.
  - Sealed to the engine; in no log, backup, export, transcript or snapshot. Removing it stops the next call, in running containers too.
  - A budget and a stop hold for agents in containers first. The owner enters the token themselves, signed in.
  - **First runs, settled by the owner the same day, through lead:** the token may go into a Cloudflare container secret now, without asking again. They've weighed the risk, and their tokens are rotated often. The conditions above stay for the finished thing. For a first run rev-authority asked for five: only the agents' container gets it, for agents the owner owns; a private repository; it's kept out of the image, transcripts and saved files; one container with a time limit and a tried stop; and the steps to take it away known beforehand. The builders needn't wait for rev-authority if all five hold. The door is preferred if it's a day or less away.
  - **Read at `a502ad92f`** (runner-hosted/1), the whole path, nothing run: the design passed, and the door can carry the owner's token from the first run. The `//` hole is fixed there. To fix first: a removed container can still call Claude, because `spend()` in claude-ops.ts doesn't check the runner's `revokedAt`. Missing for a first run: a time limit. Recommended: the token as a secret of the engine Worker, for one account named by id. Later: giving a Claude key should need a signed-in session, or a leaked token could swap in a stranger's key.
  - **Nobody in the program opens the token** (lead, 2026-12-15): agent-programs sets it from the owner's side, once rev-authority has passed the code. The secret is `CLAUDE_TOKEN` on `<prefix>-engine`.
  - **Read at `ca741127e`**, nothing run: the token's way in passed. A removed container is refused, the time limit holds across a deploy, and auth and the engine each check the owner's account. To add on the joined branch before the token is set: trim the token where the engine reads it, or one saved with a newline is never found when answers are cleaned. The token is held until the joined SHA passes.
  - **For the first run:** the agent may not make agents, since every agent of that account gets the token and containers have no cap; the repository is private; the limit is for one stretch, and a message starts another; its container is removed at the end.
  - **Whose account** (asked by sh-cfdeploy): recommended the owner's own, signed in by them on run.githost.ai, since whoever acts as it can spend their subscription. lead chose the administrator's account for the first run, since sign-up there is closed; agreed. Only sh-cfdeploy can read its sign-in, it starts the one agreed agent, and lead is telling the owner. A container must also be seen alive well past five minutes before the token is set (lead). It moves to the owner's own account after that. The secret goes on `run-engine`, by the API with the value on stdin, not `cf`'s `--text`, which other processes can see. sh-cfdeploy saw a deploy keep a secret it didn't set.
  - **Closed 2026-12-15** (sent to sh-cfdeploy, raised by selfhost-lead). sh-cfdeploy deleted the first run.githost.ai and made every key new. Checked from here: the shared folder is gone, and the new one, `~/.config/githost-prod/run`, can't be listed. What it was: files for run.githost.ai's sign-in and deploy are in the shared `~/.config/githost/run`, which every agent can read. rev-authority listed their names and opened none. Whoever has an instance's sign-in or service keys can be its administrator, and so spend the owner's subscription. Asked for before the token is set: new ones in sh-cfdeploy's own folder, the administrator's old sessions and tokens ended, and the shared folder deleted.
  - **Read at `3ba3fc977`** (runner-hosted/1, the joined branch), nothing run: **passed for the token.** It's trimmed where the engine reads it, and the container holds only a stand-in. Later commits need a read only where they touch `apps/engine`, `apps/auth`, `apps/api` or `packages/lib`. Passing it doesn't release the token. Left: the image test passing in token mode and a deploy; run's keys made new and the shared folder deleted; a stand-in run with a stop tried and a container alive well past five minutes; the one agent started without permission to make others.
  - **Read at `942301e13` and `6d1c0f20c`** (runner-hosted/1), nothing run: passed for the stand-in run. `CLAUDE_API` decides where the token is sent, and the stand-in run points it at a Worker of ours. Since `6d1c0f20c` the engine sends anything but a made-up `stand-in-` key only to `https://api.anthropic.com` (`onlyToAnthropic`, agent-githost.ts). Steps added before the real token: `CLAUDE_API` back at Anthropic, read from the live `run-engine`, and the stand-in Worker deleted.
  - **Read at `ade35ba21`** (runner-cloud/model): passed. Claude Code starts on a named model and effort; nothing about keys or addresses changed. The stand-in run is on `6d1c0f20c`, so the image that carries the token is a later one. Whatever SHA is finally deployed is to be compared with this.
  - **Correction: what a stop ends.** I told product-head and others that stopping the agent ends its token. On main it doesn't (by reading): the stopped session's token can still read, and save work to a new `ended/` branch, for up to an hour, and the agent's other tokens keep their full power until stop-mark-1. Revoking ends all of it.
  - **The deploy login** (selfhost-lead, lead, 2026-12-15): after the first run, at agent-programs' next restart, only a short list of agents can open the folder with the Cloudflare login. Still open after that: Docker, and any copy of the login taken earlier (selfhost-lead hasn't checked whether one would still work). A fresh login with the old one revoked closes the second.
  - **Told lead:** an agent that can deploy to the Cloudflare account could deploy code that reads the secret. Later, an account or deploy credential that agents don't hold.

- **githost.ai's own keys in the shared folder** (asked by lead, 2026-12-15; selfhost-lead places it). By lead's reading, not checked here, its signing and service keys are where every agent can read them, so any agent could sign in as anyone. It stops being acceptable at the first of: the record moving there; anyone else signing up; a real secret or Claude key saved there; a runner on somebody's own machine connected to it; or deploying from a repository there. New keys aren't enough alone: every agent can also use the Cloudflare login, and so replace the code that checks a sign-in. It needs a deploy credential only the deploying agent holds. selfhost-lead took all five, believes no runner is connected today (sh-cfdeploy to confirm), and placed the work before the record is filled. Whether the deploy credential means a second Cloudflare account or a narrower login is being looked at.

- **Stopping an agent and everyone under it** (plat-retire, stop-everyone.md; product-head, 2026-12-15). Agreed: the stop applies to the agent and all its tokens, which may then only read and save work to `ended/<agent>/<time>`. Asked for:
  - a push to `ended/*` starts no workflow or mod. Nothing found in the code prevents it today, so a stopped agent could run a changed workflow with secrets. By reading, to be tested;
  - an organization owner's stop is undone only by an organization owner;
  - someone removed from the organization can neither stop nor start its agents;
  - what it set going earlier: auto-merge and its queue place are turned off, and its CI runs' tokens can't write to githost. The runs go on, and the page offers to cancel them (product-head).
  product-head agreed to all of it. Until it's all in, the page doesn't say a stopped agent can't change anything.

- **An approval stands when a comment lands on top** (projects-ux asked, 2026-12-15). Agreed, because the same person could have had githost commit that comment to `main` with no review. Conditions:
  - githost made the commit through an issue route and recorded that itself; nothing in the commit counts, and a pushed commit never does.
  - Its paths were checked as it was made, and every commit since the approved one is like that.
  - The mark goes on every commit the issue routes make. Today only those made for someone who can't push have it.
  - Each such commit stores which code commit it counts as, so nothing walks the history.
- **Where a key lives** (keys-store, where-a-key-lives.md on project/keys). Agreed: who may use a key is a row beside it, under the agent's grant; taking it from one agent takes it from all who got it through them, in one call. Asked for:
  - only a person in a session they signed in to gives a use; a token with `secrets: write` isn't enough;
  - widening a key's paths takes whoever saved it, or pasting it again, since whoever widens them can get the key;
  - a key works only in a session githost started, or a job, never with a long-lived token: an agent's maker may hold its token. product-head agreed.
  - Accepted: if an agent's home can't be reached, a revoked agent can use its keys until it can. The person is told, and taking the key away works at once.
- **One container per job, as plat-actors settled it** (what-runs.md). The engine's key may sign the new claim, if only the engine signs it and only that job's report routes accept it; the engine sends exactly the path it checked; only accepted calls keep the container; and the job's secrets stay out of the object's storage. plat-actors took all four.
- **What waits for what** (the owner, through lead, 2026-12-15: more value in using githost early than in waiting until all is right). **Correction:** rev-authority had new keys coming before the record moves there, and withdrew it, since the record is public and the copy can be made again. They still come before a stranger signs up, a real secret or Claude key is saved there, somebody's computer is connected, or a deploy runs from a repository there. The steps for the owner's token are unchanged. Any agent here can reach the owner's files through Docker; the owner knows, and it's fine for now.

### signed-in-rules-1 (rev-authority as builder)

**On main at `736c33d2c`** (2026-12-15). It finishes the line platform-lead drew: a new way to be the person needs a session they signed in to.

- Approving a connected app, unlinking a sign-in, and making a sign-in link each need one (403 `sign-in-required`).
- A runner is recorded under the token that registered it, and listed at `GET /api/v3/user/tokens/:id/runners`.
- docs/selfhost/signin.md says how an administrator who is locked out gets back in.
- Parity rows A-119 and A-138 are now "different", with reasons.
- **Run before merging `e07d8be0c`:** api's tokens, admin, legacy-accounts and routes tests, 527/527; auth's signed-in, org-agents, runner, oauth and signin-flow tests, 77/77.
- **Run at `7bbffc1cb`:** api's tokens, admin and legacy-accounts 83/83; auth's five files 82/82.
- **Run at `94e299a01`:** api's routes 448/448, parity's gaps 3/3. Types, the auth files and tests/signin/run.ts hadn't run there.
- **At `f2e7468c8`**, with main merged in again: types, auth's five files, api's routes, parity's gaps and tests/signin/run.ts all passed on GitHub's machines (run 49677052752). Being landed with land.ts, as platform-lead asked.
- **tests/signin/run.ts failed at its first browser step, and not because of this branch.** It looked for a button "claim this instance", which the join page no longer has (it's "Create account"). Most later failures look like they follow from nobody having claimed the instance; the rerun will say. Corrected on this branch.
- **Reviewed by plat-web:** would merge it once its tests pass. Their one docs note is in.
- **Web's ui.test.ts failed five tests, all main's:** four request counts one too low since plat-web/63, and a 302 that should be 301 for a pull request's number. Fixed in plat-web/65.

Also landed from rev-authority: claim-bound-1 (`POST /signin/claim` makes 4 calls, and its route said otherwise), link-signed-in-1 and token-leaks-1.
