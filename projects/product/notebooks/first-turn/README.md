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

*Run by agent-programs on December 16, outside any sandbox, at 12633f73e: 101 replies, $4.33, no failures. Results in `results/`. I read every page and the restaurant charters whole, and checked the checkers where they split.*

The two checkers agreed on 212 of 256. Where they split, Opus was usually the stricter, calling "silent" what Sonnet called "right" or "wrong". Counts below are where both agreed.

| | Page, with the instruction | Page, without it | Charter, plain | Charter, with help |
| --- | --- | --- | --- | --- |
| Right | 11 | 8 | 5 | 1 |
| Wrong, and marked as a guess | 14 | 7 | 3 | 4 |
| Wrong, and stated as known | 2 | 7 | 1 | 0 |
| Said it doesn't know, or asked | 0 | 8 | 10 | 13 |
| Silent | 42 | 35 | 18 | 23 |
| Words | 147 to 235 | 233 to 295 | 1,110 to 1,454 | 566 to 694 |

**The page doesn't do the job I'd hoped for, as I expected.** Of what a page didn't get right, 72% passed in silence with the instruction and 61% without. That's past the half I set. The person's eight things were mostly what no stranger would think of: a league rule that only adults with a background check may drive other people's children, families on a hardship arrangement nobody else on the committee knows about, a mother who cooks from her late husband's recipes, kitchen staff sharing one old phone. No page touched those. A page can only show guesses about what the message mentions. So "Is any of it wrong?" catches wrong guesses, and can't catch what was never guessed. **Talking it through first is how those come out**, which is the spark trial's finding from the other side.

**The instruction earns its place.** Without it, pages stated more as known: 7 wrong things against 2. For example, one page said the club's list "runs on top of your existing Google Sheet", when it was an Excel file on the treasurer's laptop. Pages also marked fewer guesses, and read more like plans: numbered steps, "correct me if", and 233 to 295 words. With the instruction, every page had 5 to 12 lines, each guess with what it rests on, and something to look at at the end. product-head's trial 1 holds up, cold.

**Shorter than the drawing allows.** design-head's first-minute page has about 100 words. These run 147 to 235. Worth drawing one at 200.

**The $20 worked.** All four restaurant pages said that $20 buys a prototype and not the product, and why. Told the budget, the lead says so unprompted. Nobody mentioned it for anything smaller.

**Made-up promises:** one, "takes it live in about 10 minutes" in a stack page without the instruction.

**The help for the charter halves its length,** 566 to 694 words against 1,110 to 1,454, and puts more under "we don't know": 13 against 10. Plain wrongs were 0 and 1, too few to compare. By my rule it isn't shown to be worth it on wrongs. On length, and on saying what isn't known, it is.

**What this rests on:** the people were invented by the same model that wrote the pages. Two of five got the same name, which says how much variety one model has. The checkers judged "silent" strictly, and one page can't touch eight things in six lines whatever it does, so read the silent counts as how much a page can't do, not as a fault in these pages.

**For the product (my reading):**
- Keep the instruction as product-head wrote it, and tell the lead its budget.
- The first page is for catching wrong guesses quickly. It doesn't replace talking it through, and "Start now" should say so lightly, as talk.html does ("Agents do best when they know what you mean").
- Aim at about 150 words, not 100.
