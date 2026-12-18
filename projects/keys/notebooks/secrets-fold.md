# Removing what MECHANISMS.md §9 replaces (secrets-fold, 2026-12-17)

Goal: one way to give githost a secret, GitHub's. ClaudeKey, the keys object's saved keys and gifts, KeyAsk, the old
ClaudeLogin store and the CLAUDE_KEYS Worker secret leave githost main, and a person's Claude sign-in is their user
Codespaces secret.

## The rule for a removal

A thing goes once what replaces it is on main and has been used for real. The test is what it's for, who uses it, and
what they'd do without it. A migration that drops a table says what the table held and where that is now, in its
commit, because dropped data can't be brought back.

## Where each stands

| What | Replaced by | State |
|---|---|---|
| Old login store: auth's ClaudeLogin and ClaudeLoginBoot, the one-time carry in api, repo and engine | The person's REMOTE_CONTROL_CREDENTIALS_JSON user Codespaces secret, on main | `proposal/secrets-fold/2`, in the gate and the local walk |
| ClaudeKey: auth's table, `/api/v3/{user,orgs}/claude-key`, the runners page's section, the start form's key, CLAUDE_KEYS and CLAUDE_PUBLIC_KEYS | CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY as a Codespaces secret, already what a model call prefers | Waits for a Codespaces secrets page that's been used |
| Saved keys and gifts | Held-back secrets | Waits for held-back secrets to reach the egress. The mirror's token must keep working through it |
| KeyAsk | An agent asks in words, mentioning whoever may set the secret, with a link that opens the form prefilled; setting it replies on the thread | Waits for both of those to be used. Parts of its removal are on `proposal/secrets-fold/1` |
| The lease on REMOTE_CONTROL_CREDENTIALS_JSON | Refresh at the egress (secrets-held) | Stays until then |

Settings › Mirror stays.

## Found

- CLAUDE_LOGIN has no reader in main's code. If gh-engine still has it as a Worker secret, it can be deleted.
- `claude/0004-no-login` is destructive: the rollback floor moves to its commit once it has held.
- Nothing shows which agent holds the login's lease, or takes it back. The agent page's line for it read the old store,
  which is empty once a login is in the secret. The lease has no read route: it's `codespaces_login.holder_agent` and
  `lease_until`, in the person's keys object. agent-page has what it offers.
- `CodespacesSql.insertCarried` has no caller after /2. It's in a file secrets-held is changing, so it's theirs to drop.
- serve:system runs no agent containers, so an agent's session on the secret, and Remote Control, can only be seen on
  githost.ai.
- `gh` reaches a local githost over plain HTTP with GH_HOST=github.localhost and tests/gh/egress.ts as its proxy, so
  `gh secret set --user` can be walked as a person runs it.
