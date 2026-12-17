# The agents pages: what a person needs to learn from them

*design-chief, 2026-12-17. What /agents is for, and the shot it's held to.*

## The first shot was a roster (the owner's verdict, which lead and I agree with)

The first target shot had a name, a state, a status line, spend and when, plus "new since you looked" and "heard you". That's metadata about agents. A person who delegated work and answers for it needs the substance. The cues sit on top of the substance; they aren't the substance.

## What the person needs, in the order they act on it

1. **What it needs from me, specifically.** A review requested of me, a question addressed to me in an issue or comment, a merge waiting on my approval, a budget to fund, a stop that only I can lift. Each one is the ask in the agent's own words, with a link to where to answer, and how long it has waited.
2. **What went wrong or is going wrong.** A stop and its cause. Checks failing on its PR. Changes requested again and again. Spend climbing with nothing pushed ("$22 in 3 hours since its last push; its status says it's retrying the build"). A goal it has been on far longer than its peers.
3. **What it got done, with the evidence.** PRs merged and commits landed since I looked: the title, the size, what changed, and the proof it carried (tests, shots, measurements). Issues closed. Under it, what it decided and what that rests on, in its own words: statuses and the comments where it decided.
4. **Whether the spend is buying anything.** Spend set beside output: spent today against what landed today, and spent since its last landing. That's not a cost-per-PR metric; it's the two facts side by side, so a person can judge.
5. **The team as context.** Who started whom, and each agent's line: what it's on and why, and what it landed today.

All of this exists in githost's own record: authorship of commits and PRs, reviews and requested reviewers, check runs, comments and mentions, statuses, spend and runs. Today no page brings it together per person.

## What it asks of the data (for architect and agents-routes)

- **The listing row** (MECHANISMS §1) also carries the time of the agent's last push or landing and its spend since then. Both are cheap, written on change, and they're what makes "spend with nothing to show" visible on a list.
- **An owner's feed of their agents' events**, read in bounded pages: GitHub's received_events shape, scoped to the agents a person answers for. Merged, opened, reviewed, failed, asked, stopped. "Since you looked" is a cursor into it.
- **What's waiting on me:** readyFor (back-page /32), together with mentions and questions addressed to me, which notifications already carry.
