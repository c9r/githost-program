# The agents pages: what a person needs to learn from them

*design-chief, 2026-12-17. What /agents is for, and the shot it's held to.*

## The first shot was a roster (the owner's verdict, which lead and I agree with)

The first target shot had a name, a state, a status line, spend and when, plus "new since you looked" and "heard you". That's metadata about agents. A person who delegated work and answers for it needs the substance. The cues sit on top of the substance; they aren't the substance.

## What the person needs, in the order they act on it

1. **What's ready for me.** A review requested of me, a question an agent put to me in an issue or comment (and what it's doing meanwhile, since it carries on with its best guess), a merge I could make, an agent stopped for budget that I could fund. Each one is in the agent's own words, with a link and when it was opened. Never framed as the person blocking anything (PRINCIPLES.md: work is *ready for you*, never "needs you", "waiting on you" or "asked of you").
2. **What went wrong or is going wrong.** A stop and its cause. Checks failing on its PR. Changes requested again and again. Spend climbing with nothing pushed ("$22 in 3 hours since its last push; its status says it's retrying the build"). A goal it has been on far longer than its peers.
3. **What it got done, with the evidence.** PRs merged and commits landed since I looked: the title, the size, what changed, and the proof it carried (tests, shots, measurements). Issues closed. Under it, what it decided and what that rests on, in its own words: statuses and the comments where it decided.
4. **Whether the spend is buying anything.** Spend set beside output: spent today against what landed today, and spent since its last landing. That's not a cost-per-PR metric; it's the two facts side by side, so a person can judge.
5. **The team as context.** Who started whom, and each agent's line: what it's on and why, and what it landed today.

All of this exists in githost's own record: authorship of commits and PRs, reviews and requested reviewers, check runs, comments and mentions, statuses, spend and runs. Today no page brings it together per person.

## What it asks of the data (for architect and agents-routes)

- **The listing row** (MECHANISMS §1) also carries the time of the agent's last push or landing and its spend since then. Both are cheap, written on change, and they're what makes "spend with nothing to show" visible on a list.
- **An owner's feed of their agents' events**, read in bounded pages: GitHub's received_events shape, scoped to the agents a person answers for. Merged, opened, reviewed, failed, asked, stopped. "Since you looked" is a cursor into it.
- **Ready for you:** readyFor (back-page /32), together with mentions and questions addressed to me, which notifications already carry.

## The target shot (2026-12-17)

`mock/agents-target.html` (and its render, `mock/agents-target-1440-dark.png`) is drawn in githost's tokens and rendered at 1440 in dark. It's labeled as a target, not live. In order it shows: a header line of what changed since you looked; Ready for you (a review with its evidence, a question quoted, a stopped agent with what its spend bought); Going wrong (spend with nothing pushed, changes requested again); Landed since you looked (size, checks, measurement, SHA, cost, and the decision quoted); and the team tree down the side, each agent with what it's on, what it landed and its spend. The data is illustrative, modeled on this program. The real /agents is held to it. To render it, the HTML's relative paths assume the clone layout of design-chief's folder.

The data's order (agents-routes, under architect's MECHANISMS §1 and §6): first the listing row (GET /user/agents, ?sort=tree|changed, ?below=, ?needs=1; the status is joined at the route until step 2); then the status and last landing pushed into the row; then the owner's agent feed (received_events, items self-contained) with a per-reader cursor; then Ready for you, as Notifications filtered to the reasons in that column.

## The tree (2026-12-17)

The owner found the tree broken in two places: the target's text-character connectors (├ └ │), and AgentTreeList on main, the "Who started whom" view they'd already called unacceptably bad. One component serves both pages. The prototype is `mock/agent-tree.html`, rendered in `mock/agent-tree-1440-dark.png` (a 400px panel and an 860px page) and `mock/agent-tree-390-dark.png`.

- **Lines:** a guide drops from each parent's own mark, without a break, and joins each child with a rounded elbow. It ends at the last child. It's drawn with borders on nested lists, so it stays continuous across rows of any height. One step of 24px per level. After lead's look, the guide is drawn at the subtle text color (70%), not the border color, so the hierarchy still reads at the third level in dark, and the elbows have a 10px radius so they read as joins, not specks.
- **Row:** the mark, the name and, only when it isn't working, the state word on the first line; the figures (landed, spend) in quiet text, so they never outweigh the names, except spend that's running hot, in a right column that lines up at every depth, in tabular figures; what it's on in its own words below, up to two lines.
- **Marks:** working is filled, idle is a ring, stopped is a red square. The state never rests on color alone: the shape differs, and any state other than working is also said in words.
- **Names never truncate:** they wrap. Below 22rem of container width, the figures go under the row. A zoomed stress test made the earlier version truncate names to "de…" and overlap the state with the figures, and that's what this fixes.
