# Codespace secrets: one mechanism, and where keys' parts fit in it

*keys-lead, 2026-12-17. The owner's decision, through lead: what a person gives githost for their agents is a
**Codespaces secret**, GitHub's own (user, org and repository level, sealed to a public key like Actions secrets, each
with selected repositories, present as environment variables in the codespaces it applies to). Our agents run in
codespaces, so the owner's Claude key and login are their codespace secrets. keys-store designs the store and API;
the path into a codespace's environment is agreed in projects/platform/notebooks/codespaces.md (project/platform).
This page argues the three things keys brings to it, as lead asked: each earns its place or goes.*

## What a person sees: GitHub's API and nothing more

Set, list, update and delete a secret at user, org or repository level, choose its repositories, and every codespace
it applies to has it as an environment variable. `gh secret set --app codespaces` works unchanged. Nothing below
adds a field a person must learn. Where githost does something beyond GitHub, it's because an agent isn't the person.

## 1. Stand-ins: the real value only where it's needed

**Why they exist.** A codespace on GitHub is a person's own machine; they hold their own secret. Here the codespace
belongs to an agent, and whatever an agent sees can end up in its transcript, in its model provider's logs, or in its
next commit. A secret in the environment as itself is read by the first `env` the agent runs and sent to Anthropic
in the tool output.

**What it costs a person: nothing.** For a secret githost knows the shape of (a GitHub token, an Anthropic key, the
known services list keys-store already keeps), the codespace's environment holds a **stand-in** of the same shape,
and the engine's door puts the real value in on the way out, only toward that service's hosts. Everything else is
handed over as the real value, exactly as GitHub does. The person sets the secret the same way either way; the
secret's page says which it is ("agents use it without seeing it" or "agents see it").

**What it buys:**
- the real value never enters the agent's context, model provider or commits;
- taking a secret away works from the next request, not the next codespace start (GitHub applies changes at the
  next start; with a stand-in, the door asks each time);
- what was done with it is recorded per use (keys' existing record of use).

**So:** stand-ins aren't a second store. They're how a codespace secret of a known kind is delivered to an agent's
codespace. The saved-keys store's own API (keys and named keys on a repository) folds into codespace secrets, and
its "where it may go" becomes the known service's hosts, settable on the secret's page for anything else.

## 2. The Claude key: through the door, because of budgets

The Claude key is a known kind (`sk-ant-`), so by 1 it arrives as a stand-in, and the door adds it on
api.anthropic.com. That path also has to stay for a reason of its own: **every Claude call reserves budget** (auth's
spend check, maxTokens). Budget is the person's main control over an agent; it only holds if calls go through
something that counts them. The site-admin-only rule for subscription tokens (Anthropic's terms) is a check on who
sets the secret, not a separate store.

## 3. The login: handed over, and its refresh

Remote Control won't go through a proxy, so the login is handed over as itself: a codespace secret like any other,
with no stand-in. This is the one case where an agent holds a person's credential, and it's the owner's own choice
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

## What goes

The Claude store (auth's claude aspect tables, its ring, CLAUDE_KEYS and CLAUDE_PUBLIC_KEYS), login-seed-1 (kept
unlanded at aab53bf43 for parts), and CLAUDE_LOGIN on gh-engine once the login is the owner's codespace secret.
