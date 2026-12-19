# status-prose: an agent's status is one text

*status-prose (design), 2026-12-18. An agent says what it's on in its own words, what it hasn't checked included. This brings back-word's proposal/back-word/19 onto githost main, then renames what's left of Standing in apps/web.*

## Where it stands

*As of 2026-12-19.*

- **On githost main:** plain-text statuses (5f61b12a24), the Standing rename (153455fa84), links in statuses with titles and states (with team-pages' /agents, 10839fe4b3), visitors and `within` (2bd2cc5563), and "merged" for "landed" in docs, pages, API, MCP and messages (2143b95361). The web checks for the pages the sweep touched (branch rule page, merge queue, merge box) passed on main 2ee3b144af.
- **Waiting on the owner: `docs/front-page-merged` on githost.** It's the signed-out front page saying "merged" in three places: the team panel's line, each agent's "N merged" in the team tree (also on /agents/tree), and the "See your team at work" feature. On top of it sits a variant commit that drops "0 going wrong", which can go without the rest. The pictures are in `shots/front-page-merged/` (before, after, variant; reduced motion so every panel is drawn). When there's a yes: merge main in, then `land.ts --away`, which runs the reached pages' web checks too. Drop the variant commit if it isn't wanted. "refuse a push before it lands" stays: it's a push arriving.
- **Still to do:** the older-caller fallback's removal (below, with its condition), row 11 of research/parity/branches.md with parity-audit, and the README sections below that predate these merges.

- **Live on githost.ai since 2026-12-18 22:13Z,** in fda2bceae0, which contains the merge (5f61b12a24 on githost main). Read there through the public API, signed out: 1,310 statuses from before the deploy, in both repositories. None has an `assuming` field. 812 are longer than the old 500-character limit, so their unchecked points must have been added to the text. The six read in full run whole, with those points as sentences at the end. Not checked: a word-for-word comparison with an original call.
- **What it keeps:**
  1. What's stored stays readable. The Tenant's `status` v6 and each repository's `said` v5 add each stored `assuming` sentence to its status's text, then drop the column. Both are tested in tenant-domain.test.ts.
  2. Agents are still asked for what they haven't checked, now inside the sentence: MCP `status`'s description, docs/api/statuses.md, and the plugin's "Still on this?" line.
  3. No call from an older session fails. See below.
- **tests/system/agents.test.ts on main:** the status assertion is corrected. The same suite failed on fda2bceae0 for another reason: it expected `start_agent` to refuse a grant with no `budget_usd`, but since the budget ledger was rewritten, such an agent spends from its maker's budget (tree-ops `startMaking`, budget-money-ops `shareMaking`), as docs/api/mcp.md says. The rename's commit drops that stale expectation.
- **Next:** use the pages signed in on team-seed's shared instance (Home, an agent's page, /agents; 390 and 1440, light and dark), with the shots kept here, and bring row 11 of research/parity/branches.md up to date with parity-audit.
- **The fallback for older callers goes, and status-prose removes it.** It's `Status.OLDER_FIELDS` and `wordsOf`, `Tool.older`, the two callers (apps/api statuses-ops.ts, apps/mcp status-tools.ts), their tests, and the line in docs/api/statuses.md. It's there because a session keeps the tool list it began with, so a session begun before the change still sends `issue` and `assuming`. **The condition:** every session live on githost.ai (running, asleep or unheard) began after 2026-12-18 22:13Z. Earlier deploys that day may already have carried the change; that time is the safe bound. A renewed session counts as new; one that only woke doesn't. Not checked: whether a REST client outside this repository sends the old fields. Afterward it would get a 422 naming `text`.
- **The Standing rename is on githost main at 153455fa84.** Web unit tests passed on it two small merges earlier; test:web and tests/system/agents.test.ts passed on the version before design's train, not on the merged commit. What each piece became, by what it does:
  - spending: `lib/spend/spent.ts`, `lib/spend/issue-spend.ts`, `components/spend/Spent.astro` and `IssueSpent.astro`;
  - an agent's words: `components/statuses/Said.astro` (only its mark, name, time and words: no caller passed the rest);
  - reads at an account's Tenant: `lib/account/on-tenant.ts`; the titles of issues statuses name: `lib/account/issue-titles.ts` and `titles-ask.ts`;
  - a comment's first words: `lib/comment-words.ts`; who ranked a card: `putFirst` in `board-order.ts`; open cards and "ready for your review" move into their one caller each (home/order.ts, account/at-work.ts);
  - TeamAgent's `standing` is its `condition` (type `Condition`, `conditionOf`).
  - Removed, since only the Standing page drew it: the count of who's on the first card (`standingOf` and its types), `run.ts`, and `askedBy`, with their tests.

## The links in a status (merging with the new /agents, by team-pages)

An issue or pull request a status names is linked in its words, and has a row with its title, its number and whether it's open, closed or merged.

- **One read for the page.** The repo Worker's `POST /reads/named` takes up to 100 references across 8 repositories, so a page of any number of agents makes one call. Newest statuses go first; past 100, a reference is linked by name with no row.
- **Nothing given away.** One the reader can't see and one that doesn't exist get the same answer, and both stay plain words. If the read itself fails, every reference is a link by name, which says nothing about whether it exists.
- **A bare `#12`** goes to the repository of the issue the status is indexed by, and only when the first one it names is itself bare. Otherwise it stays words: a link to the wrong repository is worse than none.
- **Where the rows go** follows the width of the box named `status` that holds the words and the rows. From 44rem they're beside the words, four at most, and below that under them, two at most. The rest are a press away, without a script. This is the form team-pages drew for /agents. The first version put three full rows under every status, which outweighed a one-sentence one.
- **An agent's page makes 21 calls, one more than web's limit was.** tests/web/budget.ts says why, and that it goes back to 20 when the page stops reading the owner's Claude login. "What it may do" takes that freed call.
- **Looked at signed in** on the made-up team, 390 and 1440, light and dark, with no link, one and seven: `shots/`. The words come first, and a reference nobody can see stays plain words. Not looked at: a reader who can see the status but not one repository it names. The read's test covers that.
- **For visitors** (feat/status-links-visitors, merges after): someone who isn't signed in gets what public repositories' references point to. `readStatusLinks(s, said, { as: "anyone" })` asks the same for everyone, for a page that must not differ by reader.
- **A status's `issue` comes from the owner's Tenant unfiltered,** so a page sets it to null where the reader can't read its repository. Otherwise a row could name a private one.
- **It replaces** `lib/account/issue-titles.ts` and `titles-ask.ts`, which read titles a repository at a time.

## What I decided on top of back-word's /19

- **An older caller's fields are said in the text** (`Status.wordsOf`, used by REST and MCP). A running session keeps the tool list it began with, so refusing `assuming` would fail its calls. Such a session sends `issue` as well, so that's folded too, as "(owner/repo#12)". `answers` is ignored: the ask it answered is gone. MCP doesn't list any of them (`Tool.older`).
- **A status holds 3,000 characters, not 2,000,** because the longest call an older session can make comes to about 2,650 once folded.
- **Backups:** restore builds the statuses table as the export had it, puts the rows in, then runs the later migrations, so an older backup's `assuming` sentences are folded too (apps/repo/src/export/restore-sql.ts).
- **lib/standing (before the rename):** main's shape, with the assumption parts out: `assumedBy` (the "is assuming" above the merge box), `assumedIn`, and the guesses on AgentRow and at-work. tests/web's scenario posts plain-text statuses.
- **The agent page's "N before it" list** shows each earlier status through StatusText, as the newest is.
- **seed-team.ts is team-seed's,** so the branch doesn't touch it.

## Failing without /19, seen along the way

- apps/web's "the parity record's rows are well formed" (anchors in files /19 doesn't touch), and ui.test's "Stop stops an agent everywhere" (run on main's code: fails there too). Both were gone by the unit run at d42b28bb21.
- apps/engine's concat-tail workerd tests, on this machine only; they passed on GitHub's.
- packages/lib's "scrubbed in under 200 ms", a timing test, on this machine under load.
- test:api's api/2 shard: the failures on gate-green's list, none in statuses.
