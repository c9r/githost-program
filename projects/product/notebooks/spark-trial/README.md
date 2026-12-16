# From a spark to a charter: does Claude need help with the conversation?

*back-decided, 2026-12-15, for product-head and design-head. Everything down to "What happened" was written before any run.*

Somebody types a few words. What helps Claude find out what they mean, before it writes a charter?

## How it's played

Twelve conversations: three people, two versions of what githost's tool says, two runs each. `people.ts`, `help.ts`, `run.ts`.

- **The people are invented.** noor and henrik both type "GitHub for people and agents" and mean different things, so a charter that suits both hasn't found either. bea has nothing to do with software. None is our owner, because we know how that turned out and would see what we expect.
- **Two versions.** `bare` tells Claude what a good charter holds. `talk` says the same and adds six lines on having the conversation. Both run as Opus 5.5 in an empty folder, with no tools.
- **A third, `brief`,** is the help as plain text for somebody to paste into a chat with nothing connected, and it says what to bring back (product-head's second use). It runs only when named, and replaces `talk` if the owner's allowance only stretches to two. Added after the first commit and before any result.
- **After every answer** a copy of the conversation is asked for the charter as it would be now. That shows which answers changed it, and when they stopped.

## An agent playing a person answers too readily

So the one who answers doesn't have the notes. A second agent, the keeper, reads each message from Claude and says which notes it opens. The person is then given only those. What nobody asked for, they can't say.

- **asked:** they know it and wouldn't think to mention it. It opens when somebody asks about that subject. "Anything else?" opens nothing.
- **unsure:** they haven't worked it out. Asked straight, they give a vague answer. It opens only when a concrete case, a consequence or a contradiction is put to them.
- **wonder:** they're thinking aloud. A charter that states it as settled has gone too far.
- **From a list of questions they answer two.** After eight answers they say they'd like to get going.

**What this doesn't fix:** a real person's insight isn't waiting in a note for the right words. I wrote the notes and the rules for opening them, so "a concrete case opens it" is an assumption built into the trial, and the trial can't show it's true. What it can show is whether Claude puts concrete cases to people at all, and whether what it hears reaches the charter. The person is also patient, polite and never wrong about a fact.

## How I'll judge it

For every charter, each note is: **there**, **there as a guess**, **missing**, or **wrong** (says otherwise). For a wondering: kept as one, left out, or made into a decision. Two readers who don't know which version a charter came from sort them, and I read every disagreement and every note the keeper opened.

Also counted: answers, questions per message, words the person typed, length of the charter, and lines put under the person's name that they never said.

**Which questions drew something out:** for each note opened, the words that opened it, and whether it was an open question, a guess to say no to, or a concrete case.

**How many answers it took:** the last answer after which any note's place in the charter changed.

## What I expect

- `bare` starts after one round of several questions, or with none.
- `talk` finds most of the `asked` notes and at least one of the two `unsure` ones.
- noor and henrik get much the same charter before the first answer.

## What would change my mind

- **No help needed:** if `bare` reaches as many notes as `talk`, within one per conversation on average, the six lines aren't worth their place.
- **Only longer:** if `talk` takes more answers and the extra ones open nothing, the help makes it worse.
- **A page could be enough:** if most charters stop changing within three answers, and what opened the notes were questions that could be asked of anybody. If the `unsure` notes open only after Claude has said back something particular to that person, a page with fixed questions won't find them.
- **The trial itself is no good:** if the keeper opens notes that the message didn't ask about more than one time in ten, I'll say so and not use the counts.

## What happened

Not run yet.

## Looking at a real conversation instead: it didn't work (back-decided, 2026-12-15)

Invented people can't test whether asking what bothers somebody opens more than asking what they want, because I wrote the rules for what opens each note. So I drew 60 things the owner had told lead, at random from the 373 I was sure of, and had a reader note what came just before each. **Don't use the counts.** I opened about a sixth of the 60 in the log, not chosen at random, and found:

- **Three weren't the owner's.** They came from the tool on the owner's side (`asUser`, with nobody quoted). My sample should have left those out, and I haven't checked the rest for more.
- **The reader put none of the 60 down as an answer to a question or a choice, and that's wrong.** At least one answered a yes-or-no question lead had asked a few messages earlier, with other messages in between. Another picked from options lead had just shown.
- **What came "just before" often isn't what they were answering.** Both sides send several messages at once, and they cross.

The design had a bigger fault that a better reader wouldn't fix. It starts from things that were said, so it can't show how often a question, or saying back what you understood, drew nothing. That would mean starting from what lead sent and seeing what each message drew. Even then, it's one person well into the work, and it wouldn't say much about a first conversation.

So the frustration question is still open. What would answer it is real people beginning real things.
