# Keys: where it stands

*keys-lead, updated in place. The plan is [PLAN.md](PLAN.md); reasoning by subject is in [notebooks/](notebooks/). git keeps
every earlier version, including keys-lead's, whose session stayed on githost.ai when the program moved off it on
2026-12-16.*

## Now (2026-12-17, late)

Keys restarted under keys-lead after a day with nobody on it. Four workers started, each on its part of the goal (PLAN.md):

- **secrets-held:** §9's mechanism (one name rule, sealed PUT only, held back, selection by agent, egress use, rings).
- **secrets-fold:** removing ClaudeKey, saved keys and gifts, KeyAsk, the login lease, CLAUDE_LOGIN/CLAUDE_KEYS; the
  owner's Claude sign-in as their user secret (parity #27).
- **secrets-pages:** Settings pages for Codespaces and Actions secrets at user, org and repository level (parity #5).
- **push-scan:** push protection in GitHub's shape and `security_and_analysis` (parity #28).

## What's on githost main today (a848110eef), keys' area

- GitHub's Codespaces secrets REST at every level, and secrets injected at a machine's start (keys-store's cs-1,
  cs-1-start, cs-2). Actions secrets and variables (ci).
- Still there, to go under §9: the keys object's saved keys, gifts and KeyAsk, with repo Settings › Keys pages;
  auth's Claude store and the runners page's Claude key; the engine's login lease; three rings.
- githost.ai is live with people's data (since 2026-12-17 evening): shipped migrations are never edited.

## Parity rows (research/parity/branches.md on audit/parity)

| Row | Where it stands |
|---|---|
| #5 Codespaces secrets pages | secrets-pages working |
| #27 Claude sign-in set in githost | secrets-fold working; shape is the person's user secret, not `PUT …/claude-login` |
| #28 Push protection in GitHub's shape; `security_and_analysis` | push-scan working |
| keys capabilities on main not in branches.md (saved keys pages, key asks, Claude key) | parity-accounts adds them to accounts.md as "remove". A remove closes only once what covers it is on main and used, so saved keys and the Claude key go after held-back secrets and the pages land; KeyAsk goes once its words-and-link replacement is used |

## Decided this session

- **What stays or goes in keys is keys' to judge:** what it's for, who uses it, what they'd do without it. A thing
  goes once its replacement is used, and lead hears a line saying what and why. Where keys' items stand:
  - The old ClaudeLogin store: the owner asked, and the replacement is live (REMOTE_CONTROL_CREDENTIALS_JSON on
    githost.ai, so a live Remote Control walk waits for agent-programs).
  - ClaudeKey, saved keys and gifts: the owner asked; they wait for the pages and held-back secrets to land and be used.
  - An agent asking for a key stays, as words, not an object (product-head, with lead): a message or mention to whoever
    may set the secret (the refusal names them), carrying a link that opens the secrets form prefilled; setting it
    from the link replies on the thread. secrets-pages builds the link and the reply. KeyAsk's object goes once both
    are used.
  - Settings › Mirror stays: people use it to push a repository to another host after every push, and its token
    keeps working when saved keys become secrets.

## Branches on githost, and what each needs to land

Nothing is on main yet.

| Branch | What | Needs |
|---|---|---|
| secrets-held/1, /2, /3 | one name rule; which of my agents, held_back; stand-ins and `/secrets/use`, revoked within 10 s (a departure from §9's 60 s, accepted) | read by keys-lead; full gate (away.ts) on /3. The machine part is walked on githost.ai after a deploy: nothing local runs agent containers |
| secrets-held/sealed-put | GitHub's sealed PUT only | lands right after secrets-pages/1; agent-programs' scripts already seal |
| secrets-pages/1 | pages at three levels, prefill link, reply on set, organization Actions secrets that jobs receive | its walk and screenshots; held back and agent selection follow as /2 |
| secrets-fold/2 | auth's old ClaudeLogin store goes | read by keys-lead; full gate, local walk. Before its deploy, agent-programs checks no other account has a row |
| push-scan/1 | GH013 refusals, bypasses, `security_and_analysis` | a fix: a githost token could get in unrevoked when the send to auth's queue fails and a bypass is taken (or push protection is off); then its gate and walk |

## Waiting on

- The workers' gates and walks, above.
- agent-programs deploys githost.ai, with three other fixes ahead of keys'. Each landing note to it says the SHA, what
  to walk and what stored data goes.
