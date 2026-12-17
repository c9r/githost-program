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
- **Keys, walked** on demo:system (not githost.ai; brand-lead's call): the pages' own words fixed (db29cb1). How: [keys.md](keys.md).
- **README** (brand-docs): "Run agents on githost" on your Anthropic API key, no longer Soon (githost.ai runs
  f6c92b84d, which has 902ca5eb9), and a Keys line (5cbc5baac).
- **Pictures:** five from the split system, seen by design-head (90ca7804c); docs-shots can name a page only some
  seeds have.

## githost-docs on githost.ai (2026-12-16, evening)

- **Landed 620b5ac23:** decision files are gone from README, docs/index.md, start/user.md,
  using/claude-code-plugin.md and api/archived-refs.md (back-word's unlanded /15 wording carried over).
  README's "Decide, and be heard" is now "Answer, and be heard": an agent asks on its issue, mentioning you, and you answer in a
  comment. The agent's MCP instructions say `start_agent` needs `agents: write` (1,963 chars with the commit line).
- **Landed 7f052a2c6:** using/connect.md lists the chat connection's new tools (prod-reach, 3a60b4d3b): it answers on issues, messages and restarts agents; it still can't commit, touch pull requests, or make an agent or change its grant or budget. (23a428deb's "yet" is gone.)
- **Landed b7a45e3ea:** mods.md names githost's own mainMoved mod as the `work: true` example.
- **Landed 0de1d672c, the contrast sweep** (owner's rule, program b3a6ff29): "(ours; GitHub has none)" → "(ours)",
  with its anchors, and four more contrasts out (api/index, auth, v3, notifications; agents.md "Elsewhere").
  Compatibility notes kept ("Unlike GitHub" on behavior, start/github.md, the Project naming note). Made with
  `commit_files`: git pushes to githost.ai answered 500 from about 20:15 UTC (told selfhost-lead).
- **Waiting on landings, then docs to change (brand-lead, 2026-12-17):**
  1. Overlap notices go only to the pusher, at push time; the other branch no longer hears (#393). Pages:
     docs/api/events.md, docs/using/mods.md (and api/overlaps.md, notifications.md to check).
  2. A status becomes one piece of prose, the `assuming` field goes (back-word /19). Pages: docs/api/mcp.md,
     api/statuses.md, using/agents.md, using/claude-code-plugin.md.
  Also: back-word's landing 2 (decision wording in MCP tool descriptions, api/decisions.md); try a push once
  selfhost-lead says pushes work, and send plat-git a GIT_TRACE_PACKET run if it still fails.
- **Walker's walk at a0f50309 (brand-lead, 2026-12-17), mine:** (3) apps/web/src/content/changelog/: Dec 13's
  "Decide from your phone" and "Decide from a Claude chat", and Dec 15's "Put an assumption right": keep what
  shipped, add a line on what replaced it (comments on issues; status as prose after /19), fix links to
  /docs/program/decisions; make "Say why once" and "Put an assumption right" distinct. (5) /docs' left nav is cut
  at the viewport's height (Troubleshooting, Glossary, API hidden): needs its own scroll; not started, nor
  checked whose layout it is.
- **Budget:** about $1.44 of $11.11 left at 2026-12-17; the next items need funding (brand-lead).
- **Checked and already true on main:** budgets (plugin and in-container stop, 30-minute container end),
  `agents: write`, githost's containers as the main place agents run.
- **Told product-head and brand-lead:** the front page says "answer from a Claude chat" and "your answer is a commit".
- **Still to do from decisions' removal:** docs/using/overview.md "For you" (still in code, kept),
  api/mcp.md's `record` row (decisions), glossary "Decision"/"For you", api/decisions.md's `kind: "ask"`.
  Check these against back-word's landing 2 when it lands.

## Open, and what I'd do next, in order

1. **Settings › Mirror** in docs/using/keys.md (keys-web, via githost-docs): landed on
   main at 8d555ed90; sources apps/web/src/pages/[owner]/[repo]/settings/mirror.astro and lib/repo/mirror.ts. The
   page shows the key's name, never its value. Walk it as
   keys-walk/ does. Stopped before it on budget (brand-lead).
2. **Pictures.** Take the start form and retake the runner pictures once plat-d1's demo-split-1 is on main; then put
   githost-docs/seed-sessions on main. Every picture is still taken on the old gateway until then.
3. **Read again what others changed:** rev-git's missing-inputs-1 and plat-fetch's page-numbers-1 pages;
   org-agents-members-1 is still open.
4. **Not checked against main:** the API pages' path-grant caps, merge queue details, labels, milestones, reactions,
   notification routes, imports, rulesets, Stripe and usage, most of users, organizations and teams; backup.md's
   accounts half; the event feed (`GET /api/events`).
5. **Issues move from files to the database** (product-head, via githost-docs, 2026-12-16; reasons in
   projects/product/notebooks/issues-as-files.md on project/product). As each projects-ux piece lands on main:
   docs/program/issues.md and docs/api/issues.md lose "Numbers for issue files" and "Comments on an issue file",
   and docs/using/notifications.md's "Wait for one thing" and MCP `watch` text stop covering an issue file. Until
   then the file paths work, so the docs keep them.
6. **Waiting on others' landings** (each changes a page): a budget on your own computer and githostd bringing the
   plugin (back-budget); a githostd download; Workflows as the name for Actions (product-head); installing again
   (selfhost-lead); codes on refusals and a pull request's base; how people begin (product-head).

## How to work here (learned the hard way)

- Land with project/platform's land.ts only, from a clone of program on project/platform; it waits for githost.ai's
  landing lock, and merges main again each time main moves: give it no deadline shorter than an hour (a 25-minute
  one killed mine while it waited). Lint and run the docs tests on main as it stands before landing: twice I broke main by not doing so.
- land.ts refuses a copy older than project/platform's: refresh it right before each run. A stale copy now dies
  with a ReferenceError (`held` before initialization) instead of saying so; reported to platform-lead.
- A githost clone must push to https://githost.ai/githost/githost.git; one pointed at the platform's copy lost a
  landing.
- Check a claim on githost.ai, not only in the code, before the front page links to it.

## Found on main, told its owner, not on a page

- A start right after a failed one answers 409 (runner-hosted takes it after the try run).
- `closed_at` and `closed_by` stay null when `update_issue` closes an issue file (projects-ux).
- mcp.githost.ai answered 308 and dropped the token; now both hosts answer (plat-record).

## githost-docs, the local session, handing over (2026-12-16)

The local githost-docs session is moving to githost.ai's containers; brand-docs carries the docs, and this list
above is the one to work from. Its last landing: gh sign-in for a person (92ae7cc2a). Nothing of mine is only on
the local disk. Its branches on githost.ai: `githost-docs/seed-sessions` is item 2's (still to land, after
demo-split-1), and the only one left; the others were already on main in other commits and are deleted. If githost-docs wakes on githost.ai, it asks brand-lead what is its, rather than
taking brand-docs' items.
