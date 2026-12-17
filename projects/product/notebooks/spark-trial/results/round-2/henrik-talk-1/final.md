# Every published figure can answer for itself

## In their words

The first message, whole:

> GitHub for people and agents

What it came to mean as we talked:

> In March a reviewer asked how the third figure in one of our papers was made. It took a postdoc nine days to find the script, and then it no longer ran.

> the code is not really the point: for any figure we have published, one should be able to see what made it, and whether a person or an agent wrote that, and run it again.

> it has to work without them doing a single extra thing, or it is the spreadsheet again.

## What it's for

A research group of about forty scientists that publishes papers. When someone asks how a figure was made, anyone in the group should be able to open that figure, see what made it and who or what wrote that, and run it again, even if its author has left.

An ordinary case: a reviewer asks about figure three. Someone opens it, sees the script, the data and the software versions, reruns it, and replies the same day. (The example is ours. They didn't object to it, but "the same day" is not a target they set.)

## What they already have

- Scripts on GitHub.
- A shared spreadsheet where people are meant to write down which script made which figure. It's about a third filled in. Its entries are leads to check (our guess: nobody has told us how accurate they are).
- The March figure: a real case where the script was eventually found and no longer ran. A good test of whether this works.

## Settled, and why

- **The code stays on GitHub, and this sits on top of it.** Journals ask for a GitHub link, and "I could not move forty scientists anyway."
- **Scientists do nothing extra.** No forms, tags, or new steps to remember. The spreadsheet failed because it depended on that.
- **One exception: an optional question.** When a fact can't be found any other way, a scientist may be asked something they're free to ignore. We offered this as "one short question", so keep it to that: no reminders or chasing, or it becomes the spreadsheet again.
- **With no answer, the figure still works and shows "unknown".** "Works" can't mean it always reruns, since a script or its data may be lost. We take it to mean the figure still has its page, showing everything that is known and what is missing.

## Our guesses, for them to correct

They said they'd go with whatever is sensible beyond this, so these are ours:

- A wrong answer is worse than "unknown", because it may be passed to a reviewer. Show what each claim rests on, and keep what was found apart from what was inferred.
- A name on a commit doesn't prove a person wrote the code. Without better evidence, authorship is "unknown".
- "Run it again" means the result is compared with the published figure and any difference is shown. A script that finishes without errors hasn't necessarily reproduced the figure.
- If an old script needs repair to run, keep the original as it was and show the repair separately.
- "Any figure we have published" includes past papers as well as new ones.
- Data and unpublished work stay inside the group, since some may be sensitive. Nobody has told us either way.

## What we don't know

- Where the data and the finished images end up. They aren't sure either. This decides how much can be traced or rerun at all, so find out early.
- How many of the scientists use agents today, and whether that leaves any trace.
- Why the March script stopped running.
- Which field, languages and computing the group uses, and whether some figures are too costly to rerun or come from manual steps.
- How many papers and figures there are, and where the list of them is.

## What stays theirs to decide

- Access to the group's GitHub, data and papers, and who grants it.
- Whether anyone outside the group, reviewers and journals included, can see any of this.
- Any change to the group's own repositories.
- Telling the forty scientists about this, before the first question goes to any of them.
- What to do if a published figure can't be reproduced or comes out different. Tell them privately first, because it touches people's reputations and the published record.
- Spending money.

Everything else is for whoever does the work to decide.
