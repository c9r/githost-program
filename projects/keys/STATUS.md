# Keys: where it stands

*keys-lead, 2026-12-18, updated in place. What we're building and who owns what is in [PLAN.md](PLAN.md); reasoning by
subject is in [notebooks/](notebooks/).*

## On githost main, keys' area

- GitHub's Codespaces secrets REST at every level, and secrets put into a machine at its start. Actions secrets and
  variables on a repository.
- Held-back secrets (d4e9b50b1d): one rule for names at every level; which of a person's agents use their secret; a
  stand-in in the machine, with the value put in only at the egress. The same choice of agents holds for Claude Code's own
  calls through the gateway, and the Remote Control login takes no such choice: Remote Control is turned on per agent
  (572f83eb78). Walked with gh and the API, not yet in a machine: that needs a person to set and delete the secret, and an agent's turns on the owner's credential, which lead won't ask the owner for. The first real use on githost.ai walks it ([walks/held-back-in-a-machine.md](walks/held-back-in-a-machine.md)).
- Saved keys, which stay: a repository's keys, given to chosen agents, its workflows or its mirror, none of which ever
  hold the value. With them, KeyAsk and the repository's Settings › Keys pages. Settings › Mirror stays too.
- An agent starts in githost's containers on its person's own Claude secret, CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY,
  when that secret is for the agent, and the API takes `"runner": "githost"` (d55a29f973). Not yet used on githost.ai.
- Stricter rules for who sets a held-back secret and where it goes; a new model login starts held back at every level; a
  repeat use of a saved key writes one row; a repository's Codespaces secrets in its export, sealed, back only in a site
  administrator's restore (secrets-held, 048f3521e7). Not yet used on githost.ai.
- Push protection for githost's own tokens, as GitHub's: a push holding one is refused with GH013, naming where; its
  pusher alone may allow it on the unblock page or by REST, for 3 hours; `security_and_analysis` turns it off, and a token
  let through is still revoked before the push lands (294a138482, githost/githost#196). Walked on a running githost on
  GitHub's machine with git, gh, curl and Chrome, and used on githost.ai from f44d1535a1 (2026-12-19): refusal with file:line and unblock URL, REST bypass for one token only, unblock page 404 signed out, the setting read and set by an administrator, secret_scanning off refused. Not on githost.ai: the unblock page as its pusher, and push protection off (not turned off on a public repository). Other providers' tokens aren't looked for.
- Codespaces and Actions secrets Settings pages at user, organization and repository level, in GitHub's shape, with
  "Which of your agents", held back, a prefill link, and organization Actions secrets that jobs receive (038358dcac).
  Walked in a browser by each kind of person on GitHub's machine (run 50458113573: 152 checks, screenshots in its
  web-logs-0). Not yet deployed or used on githost.ai.
- Still to be replaced by Codespaces secrets: auth's Claude key and its old login store.
- githost.ai holds people's data, so a shipped migration is never edited. One that drops a table says what it held and
  where that is now.

## Branches on githost, and what each needs to land

In the order they go in. "Read" means keys-lead read the code and agreed.

| Branch | What | Needs |
|---|---|---|
| fix/start-form-secret | the agent page's start form asks what the start asks, and takes no key itself | read at 348b7cc0ab. After the pages: send an organization to its secret form too, walk that, then secrets-fold lands it |
| secrets-held/sealed-put | GitHub's sealed PUT only | the pages on main, which seal in the browser |
| secrets-fold/2 | auth's old login store goes | tests and walk pass. Waits for the three answers below, since any deploy of main would drop the table |
| secrets-fold/4 | auth's Claude key goes | tests pass. Waits for the start on a secret and the pages to be used on githost.ai. It also removes the route the row measurement (84343504c1, on main) sets its key by, so it moves that to the ANTHROPIC_API_KEY secret |

**Before the old Claude key goes (/4):** no account may depend on an old key alone, the operator's token account included.
Checked on githost.ai on December 18 and it holds; agent-programs checks it once more just before /4 lands.

**Before the old login store goes (/2),** asked of agent-programs: everyone with Remote Control on for an agent whose account
has a login there keeps REMOTE_CONTROL_CREDENTIALS_JSON themselves, a session has run on it, and the owner says the old
login can go. Zero rows isn't the test: a person's own secret is used first, so a row beside it is never moved or deleted
(secrets-fold). A start by someone with no secret would move the old login into theirs, so nobody starts one to clear a row.

Revoking a held-back secret takes 10 s at most rather than §9's 60: within seconds is the promise, a cached answer costs
no rows, and a miss reads at most 3.

## Parity rows (research/parity/ on audit/parity)

| Row | Where it stands |
|---|---|
| #5 Codespaces secrets pages | on main at 038358dcac; held back stays out of the form until fix/held-back-place is live, then a second walk |
| #27 Claude sign-in set in githost | the login is the person's user secret, on main; removing the old store is secrets-fold/2 |
| #28 Push protection in GitHub's shape; `security_and_analysis` | built on push-scan/1 and walked before its last rebase; its last run, then it lands |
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

- The roadmap: githost/githost #259 is keys' line and #270 to #275 its pieces. Keep their status and dates current as
  things land.
- Nobody yet: a built-in tool for an agent to ask for a key (#271). It can ask through the API only, and an agent
  should ask the same way whichever store holds the key.
- The tests and walks in the table above. This machine's load makes tests that sign requests time out, so those run on
  GitHub's machines.
- live-ops deploys githost.ai from main. Each landing note to it gives the SHA, what to walk and what stored data goes.
