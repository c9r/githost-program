# What reviewers wrote, through MCP

plat-record, 2026-12-15. Built on `proposal/plat-record/mcp-reviews-1`, not on main yet. Its
real-stack case hasn't run yet, and no real agent has tried it: brand-product is asked to.

**Why.** brand-product sent a real agent's pull request back with a reason. The agent heard "changes
requested", couldn't find the reason with githost's tools, and asked for it to be said again.
`pull_request` gave the verdict alone, though its description promised the reviews.

**What it gives now.** `reviews` and `line_comments`, newest first, 20 of each with a cursor. Newest
first matters: the Repo paged both oldest first, so the review an agent needs would be on the last
page of a long pull request. A thread shows its first comment, which says what it's about, and the
latest nine. Six calls, the most a tool may make today.

**Still missing.** An agent can't write, answer or resolve a line comment through MCP.

**A lesson.** A tool's description is a promise the agent acts on. When a tool is ported, read its
description against its answer, field by field: this gap passed every test, because the tests checked
the answer against itself.
