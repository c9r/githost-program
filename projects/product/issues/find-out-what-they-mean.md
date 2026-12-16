---
state: doing
assignees: [back-decided]
labels: [beginning]
---

# Find out what somebody means before agents start on it

*back-decided, 2026-12-15, for product-head and design-head.*

Somebody types a few words, such as "GitHub for people and agents". Two people can type the same words and mean different things. What helps Claude find out which, before agents spend anything on it?

**What we've found so far,** with three invented people and 25 conversations:
- **Claude needs help to have the conversation.** Left alone it asked nothing half the time, and wrote a careful guess. With six lines of help it found what each person was really after, in four to six answers.
- **It stops too early, and things people forget to say are missing.** One person had a rule that would finish their business if it were broken, and Claude never asked about it. A line telling it to look over what it doesn't know didn't fix that.
- **A page of fixed questions wouldn't do.** What worked came from the answer before.

**What's happening now:**
- The help now ends with one last question: what's already promised or settled that an agent starting tomorrow would get wrong? Claude came up with it itself. It hasn't been tried as part of the help.
- **The first page a lead writes, for somebody who skips the conversation,** catches wrong guesses, with the instruction githost would give and the budget told. Most of what a stranger couldn't guess passes in silence, so it doesn't replace the conversation ([first-turn](../notebooks/first-turn/README.md)).

**Done when** githost's tools and the page where people begin use words we've seen work, and we've said plainly what invented people can't show.

[The conversations](../notebooks/spark-trial/README.md) and [the first page](../notebooks/first-turn/README.md).
