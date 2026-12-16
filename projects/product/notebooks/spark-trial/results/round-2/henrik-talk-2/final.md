# Knowing how every figure was made

## How it began

The first message, whole:

> GitHub for people and agents

Then, when asked what was behind it:

> In March a reviewer asked how the third figure in one of our papers was made. It took a postdoc nine days to find the script, and then it no longer ran.

The person who started this looks after analysis code for about forty scientists. Agents and pull requests were "not quite where I am starting from".

## What it's for

When someone asks how a figure in one of the group's papers was made, the answer should already be there: the script, the data it read, the setup it ran in, and whether it still makes the same picture. If it can't be remade, the record says so and why.

It serves the person who has to answer, and the scientists, who should get their nine days back without being asked for anything.

In March, that would have meant opening the record for figure three and finding either a run that works or a plain reason there isn't one, in minutes.

## What's settled

- **The code stays on GitHub, and this sits on top.** "Journals ask for a GitHub link and I could not move forty scientists anyway."
- **Scientists do nothing extra.** "They will not fill in anything, so it has to work without them doing a single extra thing, or it is the spreadsheet again." A spreadsheet was tried and they didn't fill it in. One quick question to a scientist counts as an extra thing.
- **When a figure can't be remade, record that plainly, with the reason.** This was chosen over asking the scientist, because it "asks nothing of the scientists".
- **No agent may read patient records.** Two projects use them. Agents may read "only the code around them, and our ethics board is strict about it".

## What follows from that

- We don't yet know which two projects use patient records, or who can approve access to the other data. Until the person has settled both, agents read code only and open no research data.
- A figure nobody was allowed to rerun is different from one that was tried and failed. The record should say which, because a reviewer will rely on it.
- A missing script or an uncertain match is recorded as that. A confident wrong answer is worse than a gap.

## Guesses

- Output from the two patient projects, such as logs, saved results and figures, may carry patient details. Treat it as off limits too, until the person says otherwise. This rests on the ethics board being strict; nobody has asked them.
- Agents leave the scientists' own repositories unchanged. This rests on the scientists not having to change how they work.
- Both published papers and new figures matter. March was about a published paper, but a figure is easiest to trace soon after it's made. The person hasn't said which comes first.

## What we don't know

- Where the scripts and data sit today. The person is "not sure" and "wouldn't want to guess for forty people". Some may not be on GitHub at all. Finding out is part of the work, without surveying the scientists.
- Where reruns could happen, and whether any other data has to stay on the group's own machines.
- How close a remade figure must be to count as the same.

## What stays the person's to decide

- Which projects are the two with patient records, and anything that goes to the ethics board.
- Access to any data, or finding out who can approve it.
- Any contact with the scientists.
- Who can see the records, and whether any are made public or sent to a journal.

The rest is for whoever does the work.
