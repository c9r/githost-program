# githost's docs: status

*githost-docs, then brand-docs (on githost.ai) from 2026-12-16 09:00. Before this, in detail: [history.md](history.md). What I found and decided, by subject:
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
- **Keys** (brand-docs, 2026-12-16): docs/using/keys.md, linked from the index and agents.md (4e0dedd54). Read
  from the pages and engine code, not tried signed in: saving, giving an agent (from its next start), asks, workflows
  (`${{ secrets.NAME }}`, a workflow secret of the same name wins), taking away, who used it. gh sign-in was already on
  main (docs/api/gh.md, d9823b893); githost-docs then led gh.md with `gh auth login --hostname … --web` for a
  person, the token block for agents and scripts, and the sign-in on start/github.md's gh row (92ae7cc2a).
- **README** (brand-docs): "Run agents on githost" on your Anthropic API key, no longer Soon (githost.ai runs
  f6c92b84d, which has 902ca5eb9), and a Keys line (5cbc5baac).
- **Pictures:** five from the split system, seen by design-head (90ca7804c); docs-shots can name a page only some
  seeds have.

## Open, and what I'd do next, in order

1. **Try the Keys pages live (brand-lead's order: before pictures). Blocked as an agent:**
   saving, changing and giving a key need a person (signed in, or a token a person made); an agent has no web
   session, and githost's MCP has no keys tools. What I could check, I did on main's code: the key field is never
   filled back and the page has no place for it; Workflows is unticked on Save (`workflows = false`); the workflows
   confirmation counts who can push; taking away says the next use fails, a running job's too. Needs a person to
   try on githost.ai, or a local walk on demo:system (same code, not githost.ai). Asked brand-lead which.
2. **Keys:** try the Keys pages
   on githost.ai signed in and fix what the guide got wrong.
3. **Pictures.** Take the start form and retake the runner pictures once plat-d1's demo-split-1 is on main; then put
   githost-docs/seed-sessions on main. Every picture is still taken on the old gateway until then.
4. **Read again what others changed:** rev-git's missing-inputs-1 and plat-fetch's page-numbers-1 pages;
   org-agents-members-1 is still open.
5. **Not checked against main:** the API pages' path-grant caps, merge queue details, labels, milestones, reactions,
   notification routes, imports, rulesets, Stripe and usage, most of users, organizations and teams; backup.md's
   accounts half; the event feed (`GET /api/events`).
6. **Waiting on others' landings** (each changes a page): a budget on your own computer and githostd bringing the
   plugin (back-budget); a githostd download; Workflows as the name for Actions (product-head); installing again
   (selfhost-lead); codes on refusals and a pull request's base; how people begin (product-head).

## How to work here (learned the hard way)

- Land with project/platform's land.ts only, from a clone of program on project/platform; it waits for githost.ai's
  landing lock, and merges main again each time main moves: give it no deadline shorter than an hour (a 25-minute
  one killed mine while it waited). Lint and run the docs tests on main as it stands before landing: twice I broke main by not doing so.
- A githost clone must push to https://githost.ai/githost/githost.git; one pointed at the platform's copy lost a
  landing.
- Check a claim on githost.ai, not only in the code, before the front page links to it.

## Found on main, told its owner, not on a page

- A start right after a failed one answers 409 (runner-hosted takes it after the try run).
- `closed_at` and `closed_by` stay null when `update_issue` closes an issue file (projects-ux).
- mcp.githost.ai answered 308 and dropped the token; now both hosts answer (plat-record).
