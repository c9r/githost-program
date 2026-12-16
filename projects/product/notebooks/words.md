# words: open questions, not "for you" (githost/program#380)

*prod-words (product), 2026-12-16. Brief from product-head. The rule comes from open-words
(projects/design/notebooks/open-words.md on project/design): name what's open, not who it waits on.*

## Status

Both parts are on githost main.

- **Part 1, words and the view:** merged at 5207f869b (githost/githost#25).
  - MCP agent instructions: "When a person should weigh in, leave an open question … Carry on with
    your best guess; their answer reaches you as a notification."
  - Connector instructions: `program_status` says what's open, not "what's asked of them".
  - `record`/`project`/`program_status` descriptions, the platform guide (record-guide-platform.ts:
    "write a decision" is gone, "Requests" now come before what's said), the plugin's `goal_closed`
    ("a goal you set was closed", with no "confirm it"), and the docs.
  - `show_for_you` is now **`show_open`**, view `ui://githost/open`. It reads only GitHub's
    mechanisms: open pulls whose review is requested of you, and unread notifications with reason
    assign, mention/team_mention or goal_closed. Its kinds are `review`, `assigned`, `mention` and
    `goal_done`. When empty: "Nothing open names you."
- **Part 2, `for_you` removed:** merged at df74a8287 (githost/githost#26).
  - The engine no longer reads a "For you" or "For the owner" heading. The summary's `for_you` and
    each project's `for_owner` are gone.
  - The API's `issues.for_you`/`for_you_more` are now `issues.assigned`/`assigned_more`.
  - The web's "For you" section is "Assigned to you" (assigned issues only), drawn only when there
    are some.
  - The docs say an open question is an open issue (labeled `question` if you like) that mentions
    whoever should answer.

## Left for others

- **Decision text** ("decision asked of you" in slots-ops, push-copy and github-shapes; WHY.decision
  in the plugin; `decisions.for_you`) goes away when back-word removes decisions.
- **apps/gateway** is legacy and not in config/workers.ts, so it's untouched.
- **The web's section** could become open-words' "Open questions and reviews". That needs review
  requests and mentions on the record page, which the record doesn't carry. `show_open`'s reads
  (reviews + Inbox threads) are the model for it. That's open-words'/projects-ux's call.
- **Not run:** tests/api (record.ts, oauth.ts) were edited to match but need a serve. Neither
  part was deployed by me.

## Words chosen

| Was | Now |
|---|---|
| what's said to you and asked of you | what's addressed to you |
| what's asked of you / waiting on the owner (tool descriptions) | the issues assigned to you |
| What's asked of you (a review request…) comes before | Requests (a review request…) come before |
| a goal you set was closed: confirm it | a goal you set was closed |
| Show what needs you / Nothing needs you right now | Show what's open / Nothing open names you |
| Review / Confirm done (view rows) | Review requested / Assigned / Mentioned / Goal closed |
| For you (Overview) | Assigned to you |
