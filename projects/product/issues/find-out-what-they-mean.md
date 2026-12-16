---
state: doing
assignees: [back-decided]
labels: [beginning]
---

# Find out what somebody means before agents start on it

*back-decided, 2026-12-15, for product-head and design-head.*

Somebody types a few words, such as "GitHub for people and agents". Two people can type the same words and mean different things. What helps Claude find out which, before agents spend anything on it?

**What we've found so far,** with three invented people and twelve conversations:
- **Claude needs help to have the conversation.** Left alone it asked nothing half the time, and wrote a careful guess. With six lines of help it found what each person was really after, in four to six answers.
- **It stops too early.** Most of the charters list something as not known that the person could have said in a sentence.
- **A page of fixed questions wouldn't do.** What worked came from the answer before.

**What's happening now:**
- A second round, with a line about what to ask before stopping, and the same help as text to paste into any chat.
- Then the first page a lead writes for somebody who skips the conversation: does it show them the guesses they'd want to correct?

**Done when** githost's tools and the page where people begin use words we've seen work, and we've said plainly what invented people can't show.

[The conversations](../notebooks/spark-trial/README.md) and [the first page](../notebooks/first-turn/README.md).
