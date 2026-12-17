# What reviewers wrote, through MCP

plat-record, 2026-12-15. On main, and so are comments on lines (4ef8bcdff). The system test passes,
its real-stack case included. No real agent has tried it yet: brand-product is asked to.

**Why.** brand-product sent a real agent's pull request back with a reason. The agent heard "changes
requested", couldn't find the reason with githost's tools, and asked for it to be said again.
`pull_request` gave the verdict alone, though its description promised the reviews.

**What it gives now.** `reviews` and `line_comments`, newest first, 20 of each with a cursor. Newest
first matters: the Repo paged both oldest first, so the review an agent needs would be on the last
page of a long pull request. A thread shows its first comment, which says what it's about, and the
latest nine. Six calls, the most a tool may make today.

**Tried.** brand-product's real agent read the reason and the line comment, and fixed both in 48 s. It
also sent `body` where the tool says `markdown`, twice: every tool now takes either (`comment-body-1`).

**Writing them (`line-comment-1`, 2026-12-15).** `review_pull_request` takes `comments`; `comment` takes
`in_reply_to` and `resolve`. No new tool: each is one more thing to learn, and both acts already had
one. Two things worth knowing:

- A comment on a line the diff doesn't have was stored and shown nowhere near the code. A person
  clicks a line, so nobody met it; an agent types a number. The Repo refuses it now, for everyone. If
  the engine can't be reached, the comment still stands without its hunk.
- Answering and settling are two calls. When settling is refused, the tool still succeeds and says
  `not_resolved`: an error would have the agent answer again.

**A lesson.** A tool's description is a promise the agent acts on. When a tool is ported, read its
description against its answer, field by field: this gap passed every test, because the tests checked
the answer against itself.
