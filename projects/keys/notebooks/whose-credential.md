# Whose credential is it: githost.ai's Worker secrets and vars

*keys-lead, 2026-12-17, at lead's ask. Rewrite in place as the list changes.*

## The principle

A person's credential is that person's data. It's kept in githost's sealed store, set by them through githost (one
PUT, or one field in Settings), and recorded with who gave it and when. It is never operator configuration and never a
Worker secret. A Worker secret is for the instance itself: its own keys, its own accounts with outside services, and
the secrets its parts share.

The test: if the person it belongs to would rotate it, revoke it, or leave and take it with them, it's theirs, and
it belongs in the store. If it would change only when the instance is set up or moved, it's the operator's.

## Where it stands (2026-12-17, 12:31Z)

- CLAUDE_TOKEN: deleted from gh-engine (12:25Z) and run-engine (12:31Z). The owner's setup-token is the githost org's
  Claude key on githost.ai and their own on run.githost.ai, set by c9r and read back before each delete.
- CLAUDE_LOGIN on gh-engine: the last person's credential in any Worker secret (c9r's inventory of all 16 Workers
  agrees). It moves the moment login-seed-1 is live.
- Next: the Claude store folds into the general keys store, and CLAUDE_KEYS goes with it (STATUS).

## The list

This is read from each Worker's `Env` on githost main (`apps/*/src/cloudflare.ts` / `env.ts`) as of 2026-12-17. It's
what the code reads, not what's set on githost.ai. A secret set there that no code reads isn't in it (see the end).
gateway, hooks and build read none.

### A person's or an account's: move into the store

| Worker | Name | Whose | Where it goes |
|---|---|---|---|
| engine | `CLAUDE_TOKEN` (secret) | the owner's subscription token, for the githost org's agents | **Already possible:** the githost org's Claude key (auth's claude-key aspect; a site admin may give a subscription token). A saved key wins over the secret. Remove the secret and its code path (`spendOf`'s `box === null` branch, `runsOnToken`). |
| engine, auth | `CLAUDE_TOKEN_ACCOUNT` (var) | names the account the token above is for | Goes with `CLAUDE_TOKEN`: the saved key's row says whose it is. |
| engine | `CLAUDE_LOGIN` (secret) | the owner's claude.ai login, for Remote Control | **To build (keys-store):** the login set by the person through githost, sealed in auth's claude aspect beside its live pair, with who set it. Replaces the digest-seeding from the secret. |
| engine, auth | `CLAUDE_LOGIN_ACCOUNT` (var) | names the account whose agents may take the login | Goes with `CLAUDE_LOGIN`: the account it's set on says it. |
| auth | `CLAUDE_LOGIN_PERSON` (var) | names the person whose login it is | Goes with `CLAUDE_LOGIN`: the person who set it is recorded. Only they may turn Remote Control on. |

### The instance's own: stays operator configuration

- **Its own keys** (rings it makes for itself and rotates as an operator): `SERVICE_KEYS`, `PRINCIPAL_KEYS`, `AUTH_SEAL_KEYS`,
  `DATA_KEYS`, `VAPID_KEYS`, `IMAGE_PROXY_KEYS`, `CLAUDE_KEYS`, `KEYS_PRIVATE_KEYS`, and their
  `*_PUBLIC_KEYS` halves. These seal people's data; they aren't anyone's data.
- **Its own accounts with outside services:** `GITHUB_CLIENT_SECRET`, `GOOGLE_CLIENT_SECRET`, `OIDC_CLIENT_SECRET` and
  their client ids (the instance's sign-in apps); `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (its billing);
  `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` on repo (its own storage).
- **Secrets its parts share:** `RUNNER_SECRET` (engine to its runner), `ACCEPTANCE_TOKEN` (the acceptance interface),
  `ADMIN_CLAIM` (the one-time claim of the first site admin, made at setup).
- **Settings, not credentials:** `CLAUDE_API`, `AGENT_CONTAINERS`, `AGENT_MAX_MINUTES`, origins, URLs, `PLANS`, the
  Stripe and sign-in provider settings, `ENGINE_*`, `PUSH_ORIGINS`, `OWN_HOSTS`, `ENGINE_READERS`.

One borderline case, decided: `ADMIN_CLAIM` is set by the operator before any person exists, and it's spent by the
first sign-in. No person holds it, so it stays.

## What's set on githost.ai (sh-cfdeploy, 2026-12-17 11:50Z, names only)

- gh-engine: CLAUDE_KEYS, **CLAUDE_LOGIN**, **CLAUDE_TOKEN**, KEYS_PRIVATE_KEYS, RUNNER_SECRET, SERVICE_KEYS
- gh-auth: ADMIN_CLAIM, AUTH_SEAL_KEYS, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
  PRINCIPAL_KEYS, SERVICE_KEYS
- gh-repo: DATA_KEYS, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, SERVICE_KEYS, VAPID_KEYS. The R2 pair is no longer read
  by main, and sh-cfdeploy is removing it.
- gh-api: ACCEPTANCE_TOKEN, IMAGE_PROXY_KEYS, SERVICE_KEYS. gh-web and gh-mcp: IMAGE_PROXY_KEYS, SERVICE_KEYS. gh-git:
  SERVICE_KEYS. gh-hooks: none.

So the only person's credentials set as Worker secrets on githost.ai are the Claude pair, as the code reading said.

## The rest of the account (sh-cfdeploy, 2026-12-17)

- run.githost.ai runs the same Workers with the same secrets, except: run-engine has **CLAUDE_TOKEN** (the owner's, for
  person 2's agents) and no CLAUDE_LOGIN; run-auth has OIDC in place of GitHub and Google. When main drops
  CLAUDE_TOKEN, the owner gives that token as their own Claude key on run.githost.ai, and the secret is deleted there too.
- run-signin (run.githost.ai's sign-in gate): CLIENT_SECRET, PASSPHRASE and SIGNING_JWK. These are the gate's own, not a
  person's, so they stay.
- githost-probe-reliable: PROBE_KEY, the probe's own. githost-probe-standin: none.
- probe-keys-door, a keys-door leftover (OPENS, RUN_KEY, SEALS, SEED), was deleted on 2026-12-17.

## Still to check

- Saved keys (`MIRROR_TOKEN` on githost/githost and the rest) are already the person's, in the keys store. The mirror
  never took a Worker secret.
