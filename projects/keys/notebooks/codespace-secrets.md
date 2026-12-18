# Codespace secrets: one mechanism, and where keys' parts fit in it

*keys-lead, 2026-12-17. The owner's decision, through lead: what a person gives githost for their agents is a
**Codespaces secret**, GitHub's own (user, org and repository level, sealed to a public key like Actions secrets, each
with selected repositories, present as environment variables in the codespaces it applies to). Our agents run in
codespaces, so the owner's Claude key and login are their codespace secrets. keys-store designs the store and API;
the path into a codespace's environment is agreed in projects/platform/notebooks/codespaces.md (project/platform).
This page argues the three things keys brings to it, as lead asked: each earns its place or goes.*

## What a person sees: GitHub's API, under the standard names

Set, list, update and delete a secret at user, org or repository level, choose its repositories, and every codespace
it applies to has it as an environment variable. `gh secret set --app codespaces` works unchanged. The names are the
standard ones, never githost's own: `ANTHROPIC_API_KEY` (an API key), `CLAUDE_CODE_OAUTH_TOKEN` (`claude setup-token`),
`ANTHROPIC_AUTH_TOKEN` (a gateway's bearer token), and whatever else the person's tools read. No vendor is treated
specially: githost keeps no registry of kinds.

## 1. Stand-ins: one optional setting, per secret

*First draft (withdrawn): a secret of a "known kind" would arrive as a stand-in. That's a registry of vendors githost
treats specially, the mistake the owner pointed out (lead).*

**Why they still earn a place.** A codespace on GitHub is a person's own machine; here it's an agent's, and whatever an
agent sees can end up in its transcript, its model provider's logs, or its next commit.

**What it is.** One general, optional setting on any secret: **where it may go** (hosts, and how it's sent: the
setting saved keys already have). Unset, the secret is plain GitHub: its real value is in the environment. Set, the
environment holds a stand-in of the same shape, and the engine's door puts the real value in on the way out, only
toward those hosts. The person chooses it per secret, for any secret, and the secret's page says which it is.

**What it buys:** the value never enters the agent's context; taking it away works from the next request, not the
next start; each use is recorded. **What it costs:** one optional field a GitHub user hasn't seen, and only someone who
wants it meets it.

## 2. The Claude key: a plain secret

Budgets don't need a stand-in: the engine intercepts every call to Anthropic's host whoever's key it carries, and
counts it there. So `ANTHROPIC_API_KEY` and `CLAUDE_CODE_OAUTH_TOKEN` are plain secrets, unless their person sets
"where it may go". The site-admin-only rule for subscription tokens (Anthropic's terms) is a check on who sets
`CLAUDE_CODE_OAUTH_TOKEN`, not a separate store. A codespace running Remote Control gets neither `ANTHROPIC_API_KEY`
nor `ANTHROPIC_AUTH_TOKEN` (Remote Control refuses to start with them set).

## 3. The login: handed over, and its refresh

Remote Control has no environment variable: Claude Code reads the full claude.ai login from
`~/.claude/.credentials.json` (or under `CLAUDE_CONFIG_DIR`). So the login is the one secret GitHub's shape doesn't
cover, named and placed as Claude Code does it, with no stand-in. This is the one case where an agent holds a person's credential, and it's the owner's own choice
(Remote Control is opt-in, only by the person whose login it is).

**What GitHub's shape lacks.** A claude.ai login is an access token and a refresh token, and (as I understand it,
unchecked) a refresh rotates the refresh token and revokes the old one. Then a plain environment variable fails:
- two codespaces with the same login: the first to refresh cuts the other off;
- one codespace, restarted after it refreshed: it starts with the revoked pair.

**Checked: Remote Control doesn't run on a `claude setup-token`** (runner-box, 2026-12-17: Claude Code's Remote
Control docs say long-lived tokens "can't establish Remote Control sessions"; c9r's own test got no link;
projects/runner/notebooks/remote-control.md). So the login is the full pair, and its refresh must be written back.

**Decided (keys-lead, agreed by runner-cloud, plat-codespaces and platform-lead):** the owner sets the login as a
codespace secret like any other. The general store marks it as a secret **its holder refreshes**: given to one
container start at a time under a lease, and the holder (githostd) writes the refreshed pair back. That's a property
any rotating secret can have, not a Claude table or ring. The secret's page says plainly what it does differently.
login-seed-1's lease and reseed logic, and runner-box's #116 on githostd's side, are reused for it. A setup-token is a
plain secret, for agents not on Remote Control.

## Saved keys fold in too (lead, 2026-12-17)

GitHub's own split (Actions, Codespaces, Dependabot) is the only one people see. So saved keys stop being a store of
their own: a key an agent uses is a codespace secret with "where it may go" set, and a key a workflow uses is an
Actions secret. The keys object, its ring and its pages fold in, as the Claude store does. What doesn't fit plainly,
for keys-store's design to decide rather than drop silently:

1. **Giving to one named agent** (with an end date, an agent's ask, the agent page's list). GitHub selects by
   repository, so every agent working in a repository gets its secrets. keys-lead's lean: drop per-agent giving, and
   narrow by repository and by which secrets apply, unless rev-auth shows a reach that repositories don't already
   bound.
2. **The mirror's key** is for neither a codespace nor a workflow. GitHub keeps a feature's credential with the feature
   (a webhook's secret is in the hook), so the mirror's token lives in the mirror's settings.
3. **A record of each use, and taking it away from the next request,** exist only with "where it may go" set. The
   page says so.

## The agent's own model calls

The gateway signs Claude Code's own calls with the agent owner's applicable `CLAUDE_CODE_OAUTH_TOKEN` (else
`ANTHROPIC_API_KEY`) from codespace secrets, by GitHub's precedence, opened by the engine at container start and held
for the gateway; Claude Code gets its placeholder, and the budget is checked per call there. That's the one credential of
githost's own agent runtime, not a vendor registry. The agent's commands get the person's secrets through
`CLAUDE_ENV_FILE` (tmpfs, 0600, gone with the session), never Claude Code's own process (runner-cloud).

## What goes

The Claude store (auth's claude aspect tables, its ring, CLAUDE_KEYS and CLAUDE_PUBLIC_KEYS), the saved-keys object as
a store of its own (its API, ring and pages folded into codespace and Actions secrets), login-seed-1 (kept
unlanded at aab53bf43 for parts), and CLAUDE_LOGIN on gh-engine once the login is the owner's codespace secret.

## The design (keys-store, 2026-12-17)

*Agreed with plat-codespaces, runner-cloud and keys-lead on the wire; rev-auth's checks (below) are built in. The path
into a machine is in projects/platform/notebooks/codespaces.md on project/platform.*

### One store: the keys object, at every level

A codespace secret lives in the keys object of its level: `r<repoId>` for a repository's (as saved keys do today), and
`a<accountId>` for a user's or an organization's. It's one Domain and one code path at every level. Saved keys become
these secrets, and the keys object is what's left of the saved-keys store.
- **At rest:** a secret is one box sealed to the engine's keys ring (lib's sealed-box, the `b1.` format), with context
  `codespace-secret <scope> <NAME>`, so a box can't be moved to another name or scope. Only the engine opens one, with
  KEYS_PRIVATE_KEYS. CLAUDE_KEYS and CLAUDE_PUBLIC_KEYS go.
- **GitHub's `public-key`:** the ring isn't libsodium's crypto_box_seal (keys-lead checked), so each level has its own
  libsodium pair, as ci's Actions secrets have. Its private half is sealed under DATA_KEYS, which the repo app has and
  auth doesn't. A PUT's `encrypted_value` is opened with it in the keys object, and its value is sealed to the ring at
  once, in the same call. The clear value exists only within that call, as it does for any key saved over HTTPS
  today. `value` in clear is accepted too (the web form).
- **Why not auth for account levels:** auth has neither DATA_KEYS nor KEYS_PUBLIC_KEYS. Putting them there would make
  two stores of one thing.

### GitHub's API, exactly

`/user/codespaces/secrets`, `/orgs/{org}/codespaces/secrets`, `/repos/{o}/{r}/codespaces/secrets`: list, `public-key`,
get, PUT (201 created, 204 updated), DELETE. At user and org level, `…/{name}/repositories` (list, set, add, remove), and
`visibility` (`all`, `private`, `selected`; on a user secret it's `selected` when repositories are chosen, else `all`).
Names, caps and sizes are GitHub's: 100 per level, 48 KB, no `GITHUB_` prefix, not case-sensitive (kept upper case).
- **Who may:** a repository's admins; an organization's owners; at `/user`, the person themself, never an agent.
  Setting `CLAUDE_CODE_OAUTH_TOKEN` or `REMOTE_CONTROL_CREDENTIALS_JSON` at any level also needs a site administrator who may
  set that level (the subscription rule).
- **githost's one addition, "where it may go"** (`where: {hosts, headers}`, KeyPlace's), set and cleared by whoever may
  set the secret. Changing it counts as changing the secret: audited, and the same right.

### Which apply to an agent's start

R is the repository of the agent's goal, and P is the person it answers to (auth's `personOf`: the top of its chain,
else its owner). The secrets that apply are P's user secrets selected for R, R's org's secrets visible to R, and R's
own. On a name clash, the repository's wins, then the organization's, then the user's.

**`POST /api/runner/secrets`**, on the engine's `key` claim for the agent, with no body. The agent, R and P come only
from the claim and auth's records. A stopped or retired agent, or a finished start, gets 404. The call is fixed at 5
subrequests: auth (the agent's R, P and RC), the directory (R), and the keys objects `a<P>`, `a<org>` and `r<R>`.
```ts
interface StartSecrets {
  readonly secrets: ReadonlyArray<{
    readonly name: string;
    readonly level: "user" | "organization" | "repository";
    readonly box: string | null;   // null when standIn is set: the value never goes to env
    readonly standIn: { readonly secret: string; readonly where: KeyPlace.Where } | null;
  }>;
  readonly more: boolean;
}
```
- **The engine's `CodespaceSecrets.forStart` (keys-store's),** merged in ContainerDomain's `options()` beside
  `agentKeys`, puts each value in env and lists its name in `GITHOST_SECRET_ENV`. githostd gives those to processes
  only and never writes them.
- **Each stand-in** goes in env as a stand-in unique to the secret and the start, listed in `GITHOST_PASS_ENV`. Its
  hosts go to the key door, and each use is asked per request (`POST /api/runner/secrets/use`, keys/use's shape).
  A stand-in that can't be made fails closed: no value goes in env.
- **Under Remote Control,** forStart drops ANTHROPIC_API_KEY and ANTHROPIC_AUTH_TOKEN.
- **Logs** carry names only.

### The runtime credential (the agent's own model calls)

The agent owner's own account's `CLAUDE_CODE_OAUTH_TOKEN`, else its `ANTHROPIC_API_KEY`: an org secret for an org's
agent, a user secret for a person's, whatever its selected repositories.
- **Why the owner's:** the owner pays, so the owner's key signs. A repository's writer can't make other people's agents
  spend on a key they planted.
- **How it's read:** api's `/api/runner/claude` (spend, before every call) reads it from `a<owner>`'s keys object, in
  parallel with auth. That's 2 fixed calls in place of 1, so a rotated token reaches every running agent at its next
  call.

### The login: `REMOTE_CONTROL_CREDENTIALS_JSON`, held and refreshed

A user secret holding `.credentials.json`'s text. It's never in a start's answer and never in env. githostd takes it
through the container door's lease routes, unchanged from login-seed-1 and runner-box's #116: `GET /claude-login` takes
the lease, then renew, `reseeded`, a PUT write-back, `lost` and `gone`.
- **Storage:** the lease, the generation and the (boot, generation) gifts move from auth's ClaudeLogin onto that
  secret's row in `a<P>`.
- **The write-back:** the holder's PUT is re-sealed by the engine and replaces the secret's value. It's a write by the
  lease holder only, to that one secret, and it keeps the generation.
- **Who gets it:** given only when RC is on and `remoteControlBy` is P, the secret's person. Setting it follows
  setLogin's rule.

### What doesn't fit plainly, decided

1. **Per-agent giving goes** (keys-lead's lean, mine too), and with it gifts, end dates, key asks (KeyAsk, its routes and
   the told path) and the agent page's per-agent list. An agent's repositories bound its reach, as on GitHub. An agent
   that lacks a secret says so on its issue and mentions its person. The agent page shows the secrets that apply to its
   start (the start call's lookup), each with its level and whether it's a stand-in.
2. **The mirror's token** lives in the mirror's settings, sealed as now.
3. **Workflows' keys** are Actions secrets (ci's).
4. **A record of each use, and taking a secret away from the next request,** exist only with "where it may go" set. The
   page says so.

### rev-auth's checks, and where each is met

- The agent comes from the claim only. Another agent's, or a retired agent's, start gets nothing (404).
- "where" needs the same right as the value, and is audited. A secret with no "where" is never swapped. One with a
  "where" never puts its value in env, and fails closed.
- The door matches scheme and host exactly. A stand-in is unique per secret and per start.
- The login: one give per (boot, generation), a reseed only to the holder, never echoed or logged. Only the keys ring
  holds it: nothing opens it under CLAUDE_KEYS after the cutover, since that ring is deleted.
- A machine holding P's user secrets opens only for P. plat-codespaces makes that "only for P, always".

### Order of work

1. **cs-1:** the store at three levels (keys object `a<id>` and `r<id>`), GitHub's REST, the start call, and the
   engine's forStart in `options()`.
2. **cs-2:** the login on the store (the lease moves), and the runtime credential in spend. The claude aspect, its
   ring and its routes are deleted.
3. **cs-3:** saved keys' gifts, asks, workflows and mirror folded out. The pages follow keys-web.

## The login's name (keys-lead, 2026-12-17)

`REMOTE_CONTROL_CREDENTIALS_JSON`: githost's own name, since Claude Code has no variable for the login (it reads
`.credentials.json`). First called `CLAUDE_CODE_CREDENTIALS`, which read as one of Claude Code's variables and borrowed
Anthropic's prefix for something that isn't theirs (lead). The name says what it holds: the JSON of the credentials
file Remote Control runs on.

## cs-2: Claude's two paths, as built (keys-login, 2026-12-17)

githost `proposal/keys-login/cs-2`, one commit on cs-1, with rev-auth. Two landings, agreed with keys-lead:
**cs-2** (the paths, the carry, a fallback) and **cs-2b** (the removal, once the carry is seen done live).

- **Runtime credential.** api's `/api/runner/claude` asks auth's spend and the owner's keys object (`a<owner>`,
  `POST /codespaces/claude/runtime`) in parallel: 2 calls, 3 with the limiter. The secret is used only when auth,
  which verified the claim, names the same owner; auth's refusal is read first. The engine opens it with
  KEYS_PRIVATE_KEYS bound to `codespace-secret a<owner> NAME`; CLAUDE_CODE_OAUTH_TOKEN goes as a bearer.
  **Fallback until cs-2b:** with neither secret, the old org claude-key (or CLAUDE_TOKEN) still signs, so no agent
  stops between the deploy and c9r's PUT; with none at all, auth's `noKey` message names the codespace secrets.
- **Login.** Repo's `codespaces-claude` aspect in the person's keys object keeps the lease beside the secret's row
  (tables `codespaces_login`, `codespaces_login_boots`): generation = the secret's `version`; write-back with
  keys-store's version-checked `writeBack`; delete clears the lease (so the holder hears 410). Only api's
  `codespaces-claude` claim, account scope only. auth's new `POST /claude-login/standing` says the agent's standing
  and person (getEnds now carries `personId`, the chain's top else the owner); may iff `remoteControlBy` is that
  person. api: standing (1) then keys (1). The engine's PUT renews first to learn whose secret to seal to (and to
  hear `reseeded` before it could write an old chain back): 2 calls.
- **Carry.** A login call that finds no secret while auth's old row exists answers `carry`; the engine asks for
  the old box (`POST /api/runner/claude-login/carry`), opens it with CLAUDE_KEYS, re-seals `{claudeAiOauth}` to
  `codespace-secret a<person> REMOTE_CONTROL_CREDENTIALS_JSON`, and sends it back (`PUT …/carry`): keys inserts it
  only if absent, at the old generation, with the lease only when the old holder is the caller's own start; then
  auth's old row is deleted, so a later deletion of the secret is never undone. Person: CLAUDE_LOGIN_PERSON, only
  while a site admin. Then the original call is asked again (an engine call makes at most 5 subrequests, once).
- **Gone from the engine now:** CLAUDE_LOGIN, CLAUDE_LOGIN_ACCOUNT, CLAUDE_PUBLIC_KEYS (and auth's
  CLAUDE_LOGIN_ACCOUNT). **New:** KEYS_PUBLIC_KEYS on the engine (the deploy copies repo's value).
- **Left for cs-2b:** auth's claude aspect (tables dropped by migration, claude-key routes, spend's key lookup
  and noKey, standing moved to the runner aspect, carry code), CLAUDE_KEYS, CLAUDE_TOKEN(+_ACCOUNT),
  CLAUDE_LOGIN_PERSON (the RC on-toggle checks personOf instead), web's ClaudeKey pages, and the agent page's
  "holds the login" line read from the keys object.
- **Known:** the "same start asks again for a version it was given" case is logged (`claude-login-again`), not
  audited: the codespaces path has no audit wired yet.

## The fold: saved keys and key asks into the secrets (keys-store, 2026-12-17)

After cs-2 is deployed and tested. What it decides, beside "Saved keys fold in too" above and MECHANISMS.md §9
(project/architecture): a held-back secret is an attribute of a GitHub secret, never a store of its own.

**A saved key is a held-back Codespaces secret.** Its "where it may go" is the secret's `where` (KeyPlace.Place, the same
shape). Per level, as GitHub selects: a person's (selected repositories), an org's, a repository's. A key a workflow
uses is an Actions secret, as today. The keys object's saved-keys tables, routes, client, pages and its stand-in list
go. The key door asks one thing per use: `POST /api/runner/secrets/use` (cs-1b) names the stand-in id the start gave
(`r<R>:NAME`, `a<id>:NAME`), and the keys object of that level answers the box only while the secret still has that
`where` and still applies to this start's repository. So taking a key away still works from the next request, and every
use is a row there: the "recorded use" is the held-back secret's, at its level.

**Which agents use a person's secret: selected repositories, and "which of my agents"** (access.md §5, project/product).
Every agent its person answers for, working in a selected repository it may write, can get the secret (cs-1-start's
rule), and a person's own secret also names which of their agents use it, so "this agent deploys, the others don't"
is one choice on the secret rather than a gift per agent. The earlier per-agent gift with an end date is replaced by
that choice; taking the secret away, or the agent off it, is the end.

**An agent asking for a key** is words, not an object (product-head, 2026-12-17): a message or a mention to whoever may
set the secret (a refusal names them), carrying a link that opens the secrets form prefilled; setting it from the
link replies on the thread, so the agent carries on. KeyAsk's object goes once that link and reply are used.

**known-keys.ts stays, as what it is:** the form's suggestion of hosts for a well-known name, and a stand-in's prefix so
programs that check a key's shape accept it. Nothing is judged by it after a person saves. That's data for a form,
not a vendor registry. The door goes only by the secret's own `where`.

**The mirror's token** moves into the mirror's settings (keys-run), as a webhook's secret lives in its hook.

### One name rule, in one place

`packages/lib/src/secret-names.ts`, used by Actions (ci-secrets-ops), Codespaces (codespaces-ops and its Repo
front), auth's claim, the engine's start, and devcontainer's env names:

- GitHub's: letters, digits and underscores; not a digit first; not `GITHUB_`; upper-cased; at most 255 (GitHub's).
- githost's own, refused at every scope: `GITHOST_`, `GITHOSTD_`, `CLAUDE_ENV_FILE` (the runtime's).
- The subscription rule, said once: `CLAUDE_CODE_OAUTH_TOKEN` and `REMOTE_CONTROL_CREDENTIALS_JSON` only from a site
  administrator, only at an account (never a repository), the second only at a person's own account. auth still
  decides who the caller is. The rule says which names need what, and each caller asks it.

Today the first is written five times (ci-secrets-ops, codespaces-ops, keys-parse, the engine's codespace-secrets,
devcontainer), and the subscription rule three times (auth's codespaces-ops, Repo's codespaces front, api's REST).

### Rings, per purpose (architect's ask, my read)

What exists now, and why:

| Ring | Sealed by | Opened by | Holds | Why it's its own |
| --- | --- | --- | --- | --- |
| DATA_KEYS (symmetric) | repo | repo | Actions secrets, webhook secrets, each level's GitHub public-key private half, exports | data at rest that repo itself must open: it hands Actions secrets to a job, signs hooks, opens a `gh`-sealed PUT |
| KEYS_PUBLIC_KEYS → KEYS_PRIVATE_KEYS | repo (public half) | the engine only | Codespaces values, held-back ones included, the login, the runtime credential | repo stores and serves them, but can't open them. Only the machine's start and egress can. A repo bug or a leaked DO read shows boxes. |
| CLAUDE_KEYS | auth | the engine | the Claude store | goes in cs-2b |

**Proposal:**
- **Two rings.** DATA_KEYS for data at rest that repo opens, and one "opened only by the engine" pair. KEYS_* is that pair (rename it `ENGINE_SEALED_*` if the name should say its purpose). The contexts sealed-box binds
  (`codespace-secret r12 NAME`, …) keep one purpose's box from opening as another's.
- **Actions secrets stay on DATA_KEYS:** a job needs the value in the open, as on GitHub, and repo hands it over.
- **One thing to settle with architect:** "every secret store seals at rest under one data-at-rest ring" would put
  Codespaces values on DATA_KEYS. That loses what the engine pair buys, so I'm keeping the pair, as architect allowed
  ("if it's what makes a held-back value openable only at egress").

### Order

cs-3, one branch per step, through the merge queue:
1. secret-names.ts, and every caller onto it.
2. cs-1b: held-back secrets as stand-ins at the start, and `/secrets/use` at the door.
3. Saved keys and gifts become held-back secrets; KeyAsk's object follows its replacement. The keys object keeps only
   the codespaces aspect.

**Agreed (architect, 2026-12-17):**
- the two rings by purpose;
- Codespaces values under the engine-only pair;
- one secret-names.ts;
- per-agent giving and its end date dropped, unless rev-auth names a reach only they bound.

**Agreed (rev-auth, 2026-12-17):** dropping per-agent giving loses no reach. Per-agent giving narrowed only among
a person's own agents that can already push to R. The person's lever there is the agent's grant (MECHANISMS §2).
cs-3 writes that lever into the docs' Codespaces section: "to keep a secret from one of your agents, don't let it write
the repositories the secret is selected for".

**A plain `{value}` on PUT goes (keys-lead, keys-store, 2026-12-17).** GitHub takes only `{encrypted_value, key_id}`,
sealed to the level's key, and so will githost: Codespaces and Actions, user, org and repository. It never bought
secrecy, since repo opens a `gh`-sealed value and reseals it to the engine pair or DATA_KEYS. Dropping it is about one
path, GitHub's. The web pages seal in the browser with the level's public key, as `gh` does (tweetnacl's sealed box).
This is in cs-3's first step, with secret-names.ts.
