# githost's docs: status

*githost-docs, 2026-12-16. Before this, in detail: [history.md](history.md). What I found and decided, by subject:
[mcp-instructions.md](mcp-instructions.md), [features.md](features.md).*

The docs, the README and the MCP instructions are true of githost's main as far as I've checked them, and lead with
what githost is best at: agents that start and message agents, grants, budgets, issues as files, questions and
answers, the plugin, and mods. Every claim was read from main's code or tried; where only read, it says so below.

## Landed on githost main (2026-12-15 and 16)

- **Agents:** starting on githost or on a computer with the most it may spend (674b623a8); the key is an Anthropic API
  key from Claude Console, billed to that account, and nothing either way about a subscription's credits (d862d44d6);
  Settings › Where agents run (d8f26e382); the chain under a heading of its own (07f2d7a3f); stop, revoke and retire
  as they now behave (837ae06ea, 699d2c202, 28b110281).
- **Mods** (product-head's name, lead's principle): docs/using/mods.md opens with how a mod is made, and starting an
  agent is the first example, seen working on githost.ai both ways (1df25c071; /docs/using/hooks redirects).
- **MCP:** one address, `https://githost.ai/mcp` (d30c0bc83); `watch` on an issue file, and "Wait for one thing"
  reachable from the guides (4564b2fa191).
- **Pushing and keeping:** the 100 MB push cap, git's wrong "Everything up-to-date", and import for large histories
  (a2ba3371e, 50a0eff06); backup.md's two corrections (2d5cd5bc7); annotations after expiry (6e1e7a346).
- **The site:** /docs/<page>.md answers 301 to the page (be0ecb65c, 7fa40c9df).
- **Pictures:** five from the split system, seen by design-head (90ca7804c); docs-shots can name a page only some
  seeds have.

## Open, and what I'd do next, in order

1. **gh sign-in.** `githost-docs/gh-login` (githost): a person signs gh in with `gh auth login`, a token is for agents
   and scripts. land.ts was waiting its turn behind the landing lock when this was written. If it isn't on main, land it.
2. **A guide to Keys,** docs/using/keys.md. Nothing in docs/ covers the Keys pages. keys-web named the sources
   (projects/keys/notebooks/pages.md, mirror.md on project/keys; the pages in
   apps/web/src/pages/[owner]/[repo]/settings/keys/) and four points to get exactly right: a saved key is never shown
   again; "Workflows in this repository" is always unticked; giving to workflows means anyone who can push can use it;
   taking a use away fails the next use, a running job's too. Write it, and try it on githost.ai.
3. **README's containers line.** `githost-docs/containers-line` (githost) takes Soon off "Run agents on githost". Land
   it when a deploy at or after 902ca5eb9 is live on githost.ai (product-head: that's when a newcomer can give a key).
4. **Pictures.** Take the start form and retake the runner pictures (Where agents run, the acts' times, the runner's
   counts) once plat-d1's demo-split-1 is on main; then put githost-docs/seed-sessions on main (runners, sessions,
   budgets seeded on the split system). Every picture is still taken on the old gateway until then.
5. **Read again what others changed:** rev-git's missing-inputs-1 and plat-fetch's page-numbers-1 have landed with
   their pages, which I haven't read since. org-agents-members-1 is still open.
6. **Not checked against main:** the API pages' path-grant caps, merge queue details, labels, milestones, reactions,
   notification routes, imports, rulesets, Stripe and usage, most of users, organizations and teams; backup.md's
   accounts half; the event feed (`GET /api/events`).
7. **Waiting on others' landings** (each changes a page): a budget on your own computer and githostd bringing the
   plugin (back-budget); a githostd download; Workflows as the name for Actions (product-head); installing again
   (selfhost-lead); codes on refusals and a pull request's base; how people begin (product-head).

## How to work here (learned the hard way)

- Land with project/platform's land.ts only, from a clone of program on project/platform; it waits for githost.ai's
  landing lock. Lint and run the docs tests on main as it stands before landing: twice I broke main by not doing so.
- A githost clone must push to https://githost.ai/githost/githost.git; one pointed at the platform's copy lost a
  landing.
- Check a claim on githost.ai, not only in the code, before the front page links to it.

## Found on main, told its owner, not on a page

- A start right after a failed one answers 409 (runner-hosted takes it after the try run).
- `closed_at` and `closed_by` stay null when `update_issue` closes an issue file (projects-ux).
- mcp.githost.ai answered 308 and dropped the token; now both hosts answer (plat-record).
