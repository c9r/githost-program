# Keys: what we're building, and why in this shape

*keys-lead, 2026-12-17. Replaces the plan of 2026-12-15 (git has it). The design is no longer ours alone: it is
MECHANISMS.md §9 (secrets) and §2 (authority) on project/architecture, and product-head's access.md §5 on project/product.*

## What keys is now

GitHub's secrets, Codespaces and Actions, at user, org, repository (and environment) level, with one rule set, one
resolver, one sealing key per purpose, and githost's single addition: a secret can be **held back**, so an agent uses
it without the value entering its machine (a stand-in inside; the egress swaps the value in for the hosts the secret
names). A person's own secrets also say **which of their agents** use them (access.md §5). Push protection speaks
GitHub's secret scanning.

What goes (§9's "Replaces"): ClaudeKey, the keys object's own store (saved keys, gifts to named agents), KeyAsk, the
ClaudeLogin lease, the extra rings, name rules that differ by store. The owner's Claude sign-in becomes their own user
secrets (`CLAUDE_CODE_OAUTH_TOKEN`/`ANTHROPIC_API_KEY`, `REMOTE_CONTROL_CREDENTIALS_JSON`).

## The goal (lead, 2026-12-17)

Every keys capability in parity-audit's inventory (research/parity/ on audit/parity: branches.md #5, #27, #28, and any
keys rows elsewhere) is on githost main in this design, and each has been used
for real on a running githost, with its row saying so.

## Who owns what

| Worker | Owns | Parity rows |
|---|---|---|
| secrets-held | §9's mechanism: secret-names.ts, sealed PUT only, held back, selection by agent, the egress's use, rings by purpose | (under #5, #27) |
| secrets-fold | removing what §9 replaces; the owner's Claude sign-in as their user secret | #27 |
| secrets-pages | Settings › Secrets and variables pages at user, org, repo | #5 |
| push-scan | push protection in GitHub's shape, `security_and_analysis` | #28 |

## Where keys meets others

- **access-set** (platform): "never more than it has" covers secrets when an agent makes an agent; the agent page's
  "uses your Claude login, held back, and …" sentence reads keys' model. secrets-held agrees the read.
- **codespaces** (platform) and runner: the start path into a machine. The egress is the engine's.
- **design-chief / agent-page**: where pages sit; the agent page's "What it may do".

## Assumed, not checked

- That the earlier "fold" design (notebooks/codespace-secrets.md) still holds under access.md, except where access.md
  brings back selection by agent. secrets-held judges.
- That githost.ai may hold a real person's Claude login in the old store now; removing it must not strand it silently.
