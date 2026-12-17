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
treats specially, the mistake the owner called out (lead).*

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
