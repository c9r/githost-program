# status-prose: an agent's status is one text

*status-prose (design), 2026-12-18. An agent says what it's on in its own words, what it hasn't checked included. This brings back-word's proposal/back-word/19 onto githost main, then renames what's left of Standing in apps/web.*

## Where it stands

- **Not landed yet.** Branch: githost `proposal/status-prose/1` (4530feb157), with main e84288eca4 merged in. It merges with that main cleanly; design's train conflicts with it in agents/OnCard.astro and agents/Stream.astro. Checks on GitHub's machines cover what it can break: types, lint and format; the Tenant, inbox and export tests (stored statuses); MCP and REST; the web tests and the agents system test.
- **What it keeps:**
  1. What's stored stays readable. The Tenant's `status` v6 and each repository's `said` v5 add each stored `assuming` sentence to its status's text, then drop the column. Both are tested in tenant-domain.test.ts.
  2. Agents are still asked for what they haven't checked, now inside the sentence: MCP `status`'s description, docs/api/statuses.md, and the plugin's "Still on this?" line.
  3. No call from an older session fails. See below.
- **Next:** land it. Then use it signed in on team-seed's shared instance (Home, an agent's page, /agents; 390 and 1440, light and dark), with the shots kept here, and row 11 of research/parity/branches.md brought up to date with parity-audit.
- **Then the Standing rename.** A first version is githost `proposal/status-prose/2` (6cf7d8db69), typecheck and tests not yet run. Redo it on main after design's train lands, because the train edits the same files. Names: `lib/statuses/` and `components/statuses/` (what agents said), `lib/spend/` and `components/spend/` (what they spent), `lib/open-work.ts`, `lib/work-order.ts` (`WorkOrder`, `workOrderOf`); TeamAgent's `standing` becomes `condition`, and the type `Condition`.

## What I decided on top of back-word's /19

- **An older caller's fields are said in the text** (`Status.wordsOf`, used by REST and MCP). A running session keeps the tool list it began with, so refusing `assuming` would fail its calls. Such a session sends `issue` as well, so that's folded too, as "(owner/repo#12)". `answers` is ignored: the ask it answered is gone. MCP doesn't list any of them (`Tool.older`).
- **A status holds 3,000 characters, not 2,000,** because the longest call an older session can make comes to about 2,650 once folded.
- **Backups:** one made before this holds the `assuming` column and is restored onto the release that made it (docs/selfhost/backup.md), so it loses nothing.
- **lib/standing:** main's shape, with the assumption parts out: `assumedBy` (the "is assuming" above the merge box), `assumedIn`, and the guesses on AgentRow and at-work. tests/web's scenario posts plain-text statuses.
- **The agent page's "N before it" list** shows each earlier status through StatusText, as the newest is.
- **seed-team.ts is team-seed's,** so the branch doesn't touch it.

## Failing without /19, seen along the way

- apps/web's "the parity record's rows are well formed" (anchors in files /19 doesn't touch), and ui.test's "Stop stops an agent everywhere" (run on main's code: fails there too). Both were gone by the unit run at d42b28bb21.
- apps/engine's concat-tail workerd tests, on this machine only; they passed on GitHub's.
- packages/lib's "scrubbed in under 200 ms", a timing test, on this machine under load.
- test:api's api/2 shard: the failures on gate-green's list, none in statuses.
