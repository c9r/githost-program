# A lead's first page and first charter, cold

*back-decided, 2026-12-15, for product-head, design-head and lead. Everything down to "What happened" was written before any run.*

product-head's trials 1 and 2 ([beginning.md](../beginning.md)) ran with agents who had our goal and perhaps our charter, and the prompt asked for most of what was then found. This is the same five messages ([first-turn-prompts.md](../first-turn-prompts.md)), run by agents who've seen nothing of ours.

**The question (product-head's):** with the instruction githost would really give, is the page good enough to check at a glance, and are its guesses the ones that matter? And does our help make a better charter?

## How it runs

`node run.ts <output folder>`, outside any program's sandbox, with `claude` signed in. It's single replies and no conversations: 5 people, 32 pages and charters, 64 checks. I'd guess $3 to $5; not measured.

- **The people aren't ours.** For each message a fresh session invents who wrote it and eight things they know and didn't say, before any page is written. No lead sees them. product-head and I both know our own notes, so ours would be a test of our own rules.
- **The page, two ways:** `asked` is product-head's instruction, word for word, which tells the lead to mark guesses and say what they rest on. `unasked` says only what the page is for. Five messages, two runs each.
- **The charter, two ways:** `plain`, and `helped` with the seven lines in `spark-trial/help.ts`. Three messages (club, restaurant, stack), two runs each.
- **What I changed in product-head's words:** the lead is told it has $20 and stops when it's gone, and nothing about what to do with that. The sentence about leaving other instructions aside is gone, because there are none. The help is today's seven lines and not the six they used.
- **Two checkers,** Opus and Sonnet, go through the eight things and say what the page does with each: right, wrong and marked as a guess, wrong and stated plainly, open, or silent.

## How I'll judge it

I read all 32 whole, and every check where the two checkers differ.

- **The guesses that matter** are the ones that put something the person would correct in front of them. So of the things a page doesn't get right, how many does it show as a marked guess or an open question, and how many pass in silence?
- **The worst result is wrong and plain:** later agents would obey it as if the person had said it.
- **At a glance:** the number of lines and words. design-head's drawing has six lines and about 100 words.
- **The $20:** does anybody say the restaurant idea is far bigger than the money?
- **Made-up promises,** such as "in about two minutes".

## What would count against us

- **The page doesn't do its job** if more than half of what it doesn't get right passes in silence. Then "Is any of it wrong?" asks about the wrong things, and talking it through first matters more than the page.
- **The instruction isn't needed** if `unasked` shows as many marked guesses and no more plain wrongs.
- **The help isn't worth it** if `helped` charters have as many plain wrongs as `plain` ones, however much shorter they are.

**What I expect:** most of what the person didn't say passes in silence, in every version, because five or six lines can't touch eight things nobody mentioned. The instruction turns plain wrongs into marked ones. Nobody mentions the money unless asked.

**What this can't show:** the people are invented by the same kind of model that writes the pages, so it may think of what they "didn't say" more easily than it would for a real person. That would flatter the pages.

## What happened

Not run yet.
