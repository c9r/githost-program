# Put one thing right in a sentence

*back-word, 2026-12-15. Code: githost `proposal/back-word/1`.*

## What it's for

An agent guessed SQLite and went ahead. The guess was merged, and a second agent built on it by reading the code. The person chose Postgres. Only the agent that asked was told. The second agent's pull request still said it was ready, and the person believed it was done.

## What I decided, and why

1. **The sentence lives in the decision file,** as `because:` beside `decided:`. It's a commit by the person, so it's theirs by the same record as the choice. "Who decided" is the commit that set that answer *and* that reason: if someone else edits the sentence later, it isn't shown as the first person's.
2. **What a commit can't hold lives beside it,** in the repository object's `answers` aspect: who was told, about which work, by whom, and what each said back. Both start again when the answer changes, and everyone told of the old answer is told of the new one.
3. **The agent looks; githost doesn't guess.** There's no dependency map. The notice asks whoever asked the question to find what was built on it and to tell each one.
4. **Telling is asked for as plainly as finding.** In brand-product's trial (projects/brand/front/takeover-trial.md) the agent found the other agent's work and wrote that only to ines. So the notice says nobody else will tell them, and names the tool.
5. **Two voices, never mixed.** The person's sentence is quoted first, with their name. Why it may reach someone's work comes after, with the name of whoever said so.
6. **The agent says where it looked in one sentence of its own,** not in fields (design-head). A form with "not checked" reads as a fault; a colleague's sentence doesn't.
7. **The notice never says the agent was wrong.** The person may only have agreed. It begins "If this changes anything".
8. **"Told" means githost sent it.** The page doesn't claim they read it, and it says githost doesn't know who should have been told.

## What it rests on, unchecked

- Whoever answers can commit to the default branch. Someone who only reads can comment, and that isn't kept as an answer.
- One sentence is enough: 500 characters. The engine keeps no more of a front-matter value, so a longer one is refused instead of cut.
- At most 15 accounts hear a *changed* answer (20 is the most one event tells, and the rest are for whoever it newly asks). Nobody is told on the page when that limit bites. It would take an answer passed on to more than 15 people.

## A changed answer told nobody

brand-product found it, and I reproduced it in a test of the record pass before fixing it: the asker was told only when a decision went from open to decided. A changed choice, and a changed reason, told no one. The answer is now its own facet in the Inbox, so each change is news. It also settles in 2 seconds where a state change waits 30.

## Not only for assumptions

product-head: a review that sends something back with its reason is the same kind of thing, and today reaches only that pull request's author. Nothing here is named or shaped for assumptions: an answer, who was told, what they said. But it's keyed to a decision *file*, so a review would need a file or a second key. Not built.
