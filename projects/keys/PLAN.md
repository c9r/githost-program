# Keys: what we're building, and why in this shape

*keys-lead, 2026-12-17. The design is MECHANISMS.md §9 (secrets) and §2 (authority) on project/architecture, and access.md
§5 on project/product.*

## What keys is now

GitHub's secrets, Codespaces and Actions, at user, org, repository (and environment) level, with one rule set, one
resolver, one sealing key per purpose, and githost's single addition: a secret can be **held back**, so an agent uses
it without the value entering its machine (a stand-in inside; the egress swaps the value in for the hosts the secret
names). A person's own secrets also say **which of their agents** use them (access.md §5). Push protection speaks
GitHub's secret scanning.

Codespaces secrets take over from the Claude-only stores: the Claude key and the old login store, with their ring. Each
goes once what does its job has been used. Names follow one rule at every level. Saved keys, giving one to a chosen agent,
and an agent's ask for one stay; STATUS.md says what each is for. A person's Claude sign-in is their own user secret (`CLAUDE_CODE_OAUTH_TOKEN` or
`ANTHROPIC_API_KEY`, and `REMOTE_CONTROL_CREDENTIALS_JSON`), so there's one place to set it and take it back.

## The goal

Every keys capability in parity-audit's inventory (research/parity/ on audit/parity: branches.md #5, #27, #28, and any
keys rows elsewhere) is on githost main in this design, and each has been used
for real on a running githost, with its row saying so.

## Who owns what

| Worker | Owns | Parity rows |
|---|---|---|
| secrets-held | §9's mechanism: secret-names.ts, sealed PUT only, held back, selection by agent, the egress's use, rings by purpose | (under #5, #27) |
| secrets-fold | replacing the Claude-only stores; a person's Claude sign-in as their user secret | #27 |
| secrets-pages | Settings › Secrets and variables pages at user, org, repo | #5 |
| push-scan | push protection in GitHub's shape, `security_and_analysis` | #28 |

## Where keys meets others

- **access-set** (platform): "never more than it has" covers secrets when an agent makes an agent; the agent page's
  "uses your Claude login, held back, and …" sentence reads keys' model. secrets-held agrees the read.
- **codespaces** (platform) and runner: the start path into a machine. The egress is the engine's.
- **design-chief / agent-page**: where pages sit; the agent page's "What it may do".

## Assumed, not checked

- That no account has its only copy of a login in auth's old store on githost.ai. Dropping the table would lose it, so
  it's checked before that deploy.
- That a job in an organization's selected repository receives the organization's Actions secret, with the repository's
  own winning on the same name. secrets-pages' walk shows it.
