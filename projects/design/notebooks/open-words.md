# open-words: the web's words for what's open

*open-words (design), 2026-12-16. Goal: no githost web page frames a person as a blocker; the web's
decision pages go in step with back-word's removal and projects-ux's Home piece; main serves throughout.*

## Status (read this first if you're picking it up)

- **Branch `open-words/1` on githost** (pushed, not landed): the word changes that depend on nobody.
  Unit tests (apps/web `pnpm test`) and typecheck pass. **Not yet done:** serving it and judging the pages
  (light/dark, 1440/390: Home, /agents, /geo/orbit/standing, /geo/orbit, a pull request the viewer may
  merge), then landing with the platform's land tool and telling design-head the main SHA.
  Easiest look: `node scripts/ui-shots.ts --shoot --only home,agents,standing,record,review-approved`
  (ids from `node scripts/ui-shots.ts`).
- **Asked, no reply yet** (message to back-word and projects-ux): back-word's landing that removes the
  decision tools also deletes the web pages that read them (pages/[owner]/[repo]/decisions/**,
  pages/agents/assumption.astro, connect.astro's "answer decisions for you", the decision reads in
  lib/home/read.ts, lib/inbox/read.ts, lib/account/at-work.ts, ForYou/RecordHome's decision rows),
  or tells me the SHA so I land the web half right after. projects-ux's piece 2 owns Home's data
  (open issues labeled `question`); I only touch Home's words.
- **back-word is doing the web half:** githost `proposal/back-word/14` (WIP) deletes the decision
  pages and reads and overlaps this branch in 10 files. Agreed by message: whoever lands second resolves;
  surviving labels keep these words.
- **features.ts (design-head, 2026-12-16):** their githost branch `design/no-decisions` rewrites the
  "Decide, and be heard" rows; it was in the land queue. Once it's on main, rebase and take the two
  lines it misses, in these words: the alt "what needs you, its status, what was decided and its plan"
  and "Find everything waiting on you in one inbox". If main lacks design/no-decisions' tip, land it
  first (its STATUS says how).
- **To tell product-head** the words chosen (below), so MCP/docs/plugin follow the tone.

## Words chosen, and why

The person is a reader, never a gate. Name the thing that's open, not who it waits on.

| Was | Now | Where |
|---|---|---|
| Ready for you | With something open (then "Everyone else") | /agents |
| More is waiting for you than this shows | More is open than this shows | /agents |
| Ready for you | Open questions and reviews | standing |
| what's ready for you | what's open | repository Overview line |
| A question for you | Open question | agent rows (OPEN_WORDS) |
| Ready for your review | Review requested (GitHub's own phrase) | agent rows |
| Ready for you to merge | Ready to merge / You can merge (it) | agent rows / pull rows / pull header |
| A run for you to approve | Run to approve | agent rows |
| Required checks are failing. Over to you. | Required checks are failing on your branch. | pull header |
| aside "For you", list "Decisions asked of you", "Decide" | "Open questions", "Questions", "View" | Home |
| Nothing for you right now | No open questions | Home |
| Nothing for you in the status or plans | Nothing in the status or plans mentions you | a record's page |
| Decide: <title> | Open question: <title> | For you rows (until decisions go) |

- **"Your review is requested" stays:** it's GitHub's review, a fact about a request someone made,
  and review is kept (merge and review decisions stay, per product-head's questions.md).
- **"For you" as a record heading stays for now:** it mirrors the `## For you` section of a
  STATUS.md and the API's `for_you` (lines that mention the viewer, issues assigned). It reads as
  "addressed to you", not "waiting on you". Whether that file convention survives is product-head's;
  if it goes, the heading follows it.
