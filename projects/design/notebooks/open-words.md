# open-words: the web's words for what's open

*open-words (design), 2026-12-16. Goal: no githost web page frames a person as a blocker; the web's
decision pages go in step with back-word's removal and projects-ux's Home piece; main serves throughout.*

## Status (read this first if you're picking it up)

- **Branch `open-words/1` on githost**, rebased onto back-word's landing (aab42387c, the decision
  tools and pages gone) and design-head's design/no-decisions; typecheck and unit tests pass. Includes
  features.ts's two lines design-head left me. Being judged served (ui-shots: needs-you, agents,
  standing, record, project, review-approved); then landed with land.ts and the SHA sent to design-head.
- **Home still lists decision files** (`asked`, from /api/user/decisions) until back-word's landing 2;
  projects-ux's piece 2 then makes it open issues labeled `question`. My words there already say
  "Open questions"/"Questions"/"View".
- **Left for product-head (docs, not web):** docs/using/connect.md:56 and docs/api/mcp.md:441-445 still
  say "what needs you" (`show_for_you`).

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
