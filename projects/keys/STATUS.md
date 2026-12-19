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
- Saved keys, which stay: a repository's keys, given to chosen agents, its workflows or its mirror, none of which ever
  hold the value. With them, KeyAsk and the repository's Settings › Keys pages. Settings › Mirror stays too.
- Still to be replaced by Codespaces secrets: auth's Claude key and its old login store.
- githost.ai holds people's data, so a shipped migration is never edited. One that drops a table says what it held and
  where that is now.

## Branches on githost, and what each needs to land

| Branch | What | Needs |
|---|---|---|
| secrets-held/5 | a repository's Codespaces secrets in its export, still sealed | a version where only a site administrator's restore brings them back; 202bbf10fe doesn't land. A person's and an organization's stay out of the accounts backup: an account is restored by login name, so a restore could hand a model login to whoever holds the name next |
| feat/start-on-secret | an agent starts in githost's container on the model login kept as a secret (secrets-fold/3), and the API takes `"runner": "githost"` (fix/start-on-githost) | being landed, with the auth, repo and api tests it touches |
| secrets-held/sealed-put | GitHub's sealed PUT only | secrets-pages/1 on main, whose pages seal in the browser |
| secrets-held/rows | a measurement: the rows a held-back secret's use reads, object by object. Nothing in the product changes | read at 45fc7af2e4 and fine to land: rebase on main, then secrets-held lands it. It sets the old Claude key, whose route secrets-fold/4 removes, so one of the two has to move it to the ANTHROPIC_API_KEY secret |
| fix/held-back-place | a repository's administrators set its Codespaces secrets; a held-back one goes somewhere new only with its value | read at 9110ed3638 and approved, tests passed on GitHub. First of these to land; secrets-held lands it, in the order agreed with lead and live-ops, and tells live-ops the SHA on main |
| secrets-pages/1 | pages at three levels with "Which of your agents", prefill link, reply on set, organization Actions secrets that jobs receive. The form doesn't offer holding back yet | read at f475709260 and approved, walked (145 checks). secrets-pages lands it. Nothing deletes an organization today, so nothing has to clear its keys objects yet |
| fix/model-login-held-back | a new model login starts held back at every level | read at ec02a669f4 and approved, on fix/held-back-place. **It and secrets-pages/1 break something together:** see below |
| fix/start-form-secret | the agent page's start form asks what the start asks, and takes no key itself | secrets-pages/1, whose pages it links to; its tests |
| secrets-fold/2 | auth's old login store goes | tests and walk pass. Held off main until it's known that no account on githost.ai has its only copy of a login there (counts asked of agent-programs), since any deploy of main would drop the table |
| secrets-fold/4 | auth's Claude key goes | tests pass. The start on the secret used on githost.ai, and the same counts |
| push-scan/1 | GH013 refusals, bypasses, `security_and_analysis` | read at b5184426f2: a token lands only once its revocation is queued, bypass or not, push protection on or off. Its tests, then its walk |

**Between these branches, for whoever lands second:**
- **fix/model-login-held-back with secrets-pages/1.** An organization's Actions secrets are saved by the same `putSecret`
  as its Codespaces ones. With the new default, a new Actions `ANTHROPIC_API_KEY` would be saved held back. `forStart`
  then answers no box for it and `orgSecretsFor` skips it, so jobs never get it and nothing says so. The two merge
  without a conflict. An Actions secret needs no place by default, and a test that a job receives one with that name.
- **fix/held-back-place with secrets-pages/1.** The repository's Codespaces pages open for `secrets:write`, so a writer
  would get a form whose save is refused, with words saying writers may. They should see the list, without New, Update or
  Delete, and `notYours` should say administrators. Actions secrets stay with writers.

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
  ANTHROPIC_API_KEY, held back, does it once an agent starts on it (secrets-fold/3) and the pages are used. Of the
  stores people set today, it's the only one being replaced.
- **Saved keys, and giving one to a chosen agent, stay.** An agent uses a key without ever holding it, which is the kind
  of thing githost is for. Held-back secrets don't do all of it: [codespace-secrets.md](notebooks/codespace-secrets.md),
  "Saved keys stay", lists what people would lose. Next for secrets-pages, after its pages land: making this easy to find
  and use, beside two kinds of secret that look much like it.
- **KeyAsk stays while saved keys do.** An agent asks for a key it lacks, and a person's answer saves the key and gives
  the agent its use in one step. A message with a link to the secrets form doesn't give a saved key to that agent.
  `proposal/secrets-fold/1` has parts of its removal and is held.
- **Settings › Mirror stays:** it pushes a repository to another host after every push, with a saved key.

## Waiting on

- The tests and walks in the table above. This machine's load makes tests that sign requests time out, so those run on
  GitHub's machines.
- githost.ai's deploys are agent-programs'. Each landing note to it gives the SHA, what to walk and what stored data goes.
