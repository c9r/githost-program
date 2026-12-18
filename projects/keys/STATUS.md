# Keys: where it stands

*keys-lead, 2026-12-18, updated in place. What we're building and who owns what is in [PLAN.md](PLAN.md); reasoning by
subject is in [notebooks/](notebooks/).*

## On githost main, keys' area

- GitHub's Codespaces secrets REST at every level, and secrets put into a machine at its start. Actions secrets and
  variables on a repository.
- Held-back secrets (d4e9b50b1d): one rule for names at every level; which of a person's agents use their secret; a
  stand-in in the machine, with the value put in only at the egress. The same choice of agents holds for Claude Code's own
  calls through the gateway, and the Remote Control login takes no such choice: Remote Control is turned on per agent
  (572f83eb78). The `gh` part is walked locally; the part in a machine is walked on githost.ai once 572f83eb78 is there.
- Beside them, still separate: saved keys, gifts to agents and KeyAsk, with the repository's Settings › Keys pages;
  auth's Claude key and old login stores; the lease on the Remote Control login; Settings › Mirror.
- githost.ai holds people's data, so a shipped migration is never edited. One that drops a table says what it held and
  where that is now.

## Branches on githost, and what each needs to land

| Branch | What | Needs |
|---|---|---|
| fix/backup-row-zero | a repository's export serves every row its snapshot counted, row 0 included (the acts table has one in every repository), so its backup passes the count check | being written by secrets-held; the export tests and the backup suite |
| secrets-held/5 | a repository's Codespaces secrets in its export, still sealed | being built. A person's and an organization's stay out of the accounts backup: an account is restored by login name, so a restore could hand a model login to whoever holds the name next |
| secrets-fold/3 | an agent starts in githost's container on the model login kept as a secret | read at 78bca49b1a, has changed since; its auth, repo and api tests. On main the start looks only at the old Claude key, so the secret alone isn't a replacement for it yet |
| secrets-held/sealed-put | GitHub's sealed PUT only | secrets-pages/1 on main, whose pages seal in the browser |
| secrets-pages/1 | pages at three levels with held back and "Which of your agents", prefill link, reply on set, organization Actions secrets that jobs receive | its tests, its browser walk and screenshots, and whether deleting an organization clears its keys objects |
| secrets-fold/2 | auth's old login store goes | tests pass at 587e5cf062. Held off main until it's known that no account on githost.ai has its only copy of a login there (counts asked of agent-programs), since any deploy of main would drop the table |
| push-scan/1 | GH013 refusals, bypasses, `security_and_analysis` | read at b5184426f2: a token lands only once its revocation is queued, bypass or not, push protection on or off. Its tests, then its walk |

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
