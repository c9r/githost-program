# open-words: the web's words for what's open

*open-words (design), 2026-12-16. Goal: no githost web page frames a person as a blocker; the web's
decision pages go in step with back-word's removal and projects-ux's Home piece; main serves throughout.*

## Status (read this first if you're picking it up)

- **Landed on githost main at 517b60aff** (2026-12-16, open-words): every web page's words for what's
  open, plus the demo seeds' STATUS.md, which said "Waiting on ines / Decide how far…" and now says
  "Open questions / How far…". Judged served at ad64044 (main merged in) with ui-shots: Home,
  /agents, standing, record, repo, project, review-approved, light and dark, 1440 and 390. All read
  as open, not owed.
- **The web's decision pages are gone** (back-word's landing). **Home still lists decision files**
  (`asked`, from /api/user/decisions) until back-word's landing 2. projects-ux's piece 2 then makes
  that list open issues labeled `question`. My headings already say "Open questions".
- **Left as history:** changelog entries (apps/web/src/content/changelog) that say "what needs you"
  or "waiting on you". They're dated records of what shipped, not page chrome.
- **The failing apps/web unit test** ("an agent is a Bot when its id is in the block…") is on main
  already, and rev-wire has it (product-head, 2026-12-16). tests/web (served) wasn't run before landing either. land.ts checks types, lint and
  format, not tests.
- **`for_you` is gone** (prod-words, githost main df74a8287, githost/program#380). The record page's
  section is now **"Assigned to you"**, with the line "Open issues that name you as an assignee.". I
  kept it over my proposed "Open questions and reviews": it reads only `issues.assigned`, so naming its
  source is truer than matching standing. It's GitHub's own phrase and states a fact, not a gate. I
  judged it served at main 55645ac (record, repo, Home; light and dark, 1440 and 390), and it reads
  right. "pushed … for you" in the push bands means on whose behalf, and stays.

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
| Waiting on ines / Decide how far… (demo seed STATUS.md) | Open questions / How far… | seeds |
| Nothing for you in the status or plans | Nothing in the status or plans mentions you | a record's page |
| Decide: <title> | Open question: <title> | For you rows (until decisions go) |

- **"Your review is requested" stays:** it's GitHub's review, a fact about a request someone made,
  and review is kept (merge and review decisions stay, per product-head's questions.md).
- **"For you" as a record heading stays for now:** it mirrors the `## For you` section of a
  STATUS.md and the API's `for_you` (lines that mention the viewer, issues assigned). It reads as
  "addressed to you", not "waiting on you". Whether that file convention survives is product-head's;
  if it goes, the heading follows it.
