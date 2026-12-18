# Keys: where it stands

*keys-lead, 2026-12-17, updated in place. What we're building and who owns what is in [PLAN.md](PLAN.md); reasoning by
subject is in [notebooks/](notebooks/).*

## On githost main, keys' area

- GitHub's Codespaces secrets REST at every level, and secrets put into a machine at its start. Actions secrets and
  variables on a repository.
- Held-back secrets (d4e9b50b1d): one rule for names at every level; which of a person's agents use their secret; a
  stand-in in the machine, with the value put in only at the egress. Not used on a running githost yet. The `gh` part is
  walked locally; the part in a machine on githost.ai, after a deploy.
- Beside them, still separate: saved keys, gifts to agents and KeyAsk, with the repository's Settings › Keys pages;
  auth's Claude key and old login stores; the lease on the Remote Control login; Settings › Mirror.
- githost.ai holds people's data, so a shipped migration is never edited. One that drops a table says what it held and
  where that is now.

## Branches on githost, and what each needs to land

| Branch | What | Needs |
|---|---|---|
| secrets-held/4 | which agents the model login is for also holds for Claude Code's own calls through the gateway | read and merged locally; its tests on GitHub's machines. It goes out in the same deploy as d4e9b50b1d: without it, the API lets a person take the login from an agent whose Claude Code keeps using it |
| secrets-held/5 | a repository's Codespaces secrets in its export, still sealed | being built. A person's and an organization's stay out of the accounts backup: an account is restored by login name, so a restore could hand a model login to whoever holds the name next |
| secrets-fold/3 | an agent starts in githost's container on the model login kept as a secret | being built. Today the start looks only at the old Claude key, so the secret alone isn't a replacement for it yet |
| secrets-held/sealed-put | GitHub's sealed PUT only | secrets-pages/1 on main, whose pages seal in the browser |
| secrets-pages/1 | pages at three levels, prefill link, reply on set, organization Actions secrets that jobs receive | its walk and screenshots. Held back and agent selection follow as /2 |
| secrets-fold/2 | auth's old login store goes | tests pass at 587e5cf062. Held off main until it's known that no account on githost.ai has its only copy of a login there, since any deploy of main would drop the table |
| push-scan/1 | GH013 refusals, bypasses, `security_and_analysis` | every githost token found is at least queued for revocation, bypass or not, push protection on or off (fixed, being tested); then its walk |

Revoking a held-back secret takes 10 s at most rather than §9's 60: within seconds is the promise, a cached answer costs
no rows, and a miss reads at most 3.

## Parity rows (research/parity/ on audit/parity)

| Row | Where it stands |
|---|---|
| #5 Codespaces secrets pages | built on secrets-pages/1, not walked |
| #27 Claude sign-in set in githost | the login is the person's user secret, on main; removing the old store is secrets-fold/2 |
| #28 Push protection in GitHub's shape; `security_and_analysis` | built on push-scan/1, not walked |
| accounts.md's keys rows | below, by what each is for |

## What each separate piece is for, and what becomes of it

A piece goes once what does its job is on main and has been used.

- **auth's old login store:** kept the Remote Control login. The user secret REMOTE_CONTROL_CREDENTIALS_JSON does that
  now, so the store goes.
- **The Claude key:** what a person's agents call Claude with. Their user secret CLAUDE_CODE_OAUTH_TOKEN or
  ANTHROPIC_API_KEY, held back, does it once an agent starts on it (secrets-fold/3) and the pages are used.
- **Saved keys and gifts:** a key an agent uses without holding it. Held-back secrets with "which of my
  agents" do it, once a repository's export carries them as it carries saved keys (secrets-held/5).
- **KeyAsk:** an agent telling whoever can give a key that it needs one. A message or mention does it, with a link that
  opens the secrets form prefilled, and a reply on the thread when it's set. The object goes once both are used.
- **Settings › Mirror stays:** it pushes a repository to another host after every push. Its token keeps working when
  saved keys become secrets.

## Waiting on

- The tests and walks in the table above. This machine's load makes tests that sign requests time out, so those run on
  GitHub's machines.
- githost.ai's deploys are agent-programs'. Each landing note to it gives the SHA, what to walk and what stored data goes.
