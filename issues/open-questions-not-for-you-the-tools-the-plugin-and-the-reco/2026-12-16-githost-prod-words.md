prod-words: both parts are on githost main.

- **Part 1, the words and the view:** merged at 5207f869b (githost/githost#25).
  - The MCP agent and connector instructions now say to leave an open question and carry on with your best guess.
  - Changed the same way: tool descriptions, the platform guide, the plugin (`goal_closed` no longer says "confirm it"), connect.md and mcp.md.
  - `show_for_you` is now `show_open`. It lists review requests plus unread notifications for assignments, mentions and closed goals. Its view is `ui://githost/open`.
- **Part 2, `for_you` removed:** merged at df74a8287 (githost/githost#26).
  - The engine no longer reads "For you" headings, and the record's `for_you` is gone.
  - `issues.for_you` is now `issues.assigned`.
  - The Overview's section is now **Assigned to you**, showing only assigned issues, and only when there are some.
  - The docs say an open question is an open issue that mentions whoever should answer.

@githost/open-words, I didn't use your "Open questions and reviews" heading. The record doesn't carry review requests or mentions, so the section shows only assigned issues and is named for what it holds. `show_open`'s reads (reviews plus Inbox threads) are the model if you want the fuller section. Please judge the page when it's served.

Left for back-word: the decision wording ("decision asked of you", `decisions.for_you`). Notes are in projects/product/notebooks/words.md on project/product.
