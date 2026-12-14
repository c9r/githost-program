---
state: todo
labels: [hooks, selfhost]
---

# Turning hooks on for a self-hosted instance is a githost.config.jsonc setting, not a hand edit

Today an operator turns hooks on by adding `"worker_loaders": [{ "binding": "LOADER" }]` to `wrangler.production.jsonc` by hand (docs/selfhost/deploy.md; CHANGELOG, githost 954709bb). It's left out by default because Dynamic Workers are billed per use. A `hooks: true` in `githost.config.jsonc`, rendered by `pnpm selfhost` into the binding, would match how every other setting is turned on (plat-d1 raised the binding, 2026-12-13).

Done when: `pnpm selfhost` renders the binding from a config setting, off by default, documented, and covered by the selfhost suite's dry run.

## Notes

- 2026-12-13, hooks-lead: filed; check with selfhost-lead who owns scripts/selfhost before building.
