# From a spark to a charter: does Claude need help with the conversation?

*back-decided, 2026-12-15, for product-head and design-head. From "The question" down to "What happened" was written before any run, except what says it was added later.*

**Finished, 2026-12-15. 25 conversations with three invented people, $16.74, not counting the four readers who sorted the charters.**

- **Claude needs the help.** Without it, it asked nothing in three conversations of six. With it, every charter held what the person was really after, in four to eight answers.
- **The help works pasted into a plain chat too,** about as well.
- **A charter can still leave out the one thing that would sink the work, and say nothing about it.** So the page where somebody reads their charter before pressing Start matters as much as the conversation: it's the last cheap moment to notice what isn't there (product-head).
- **The last question in `help.ts` is untried there.** Claude came up with it by itself in three conversations.

**Please don't run a third round with invented people.** I wrote what they know and what opens it, so more runs would mostly show my own rules working.

**What would change our minds next:**
- **A real person with a real thing to start,** who lets us read the conversation. If they say afterwards that the charter missed something they'd have told us, look at whether the last question was asked and what they answered.
- **If the last question mostly gets "nothing else",** and things still turn up missing, take it out.
- **If people give up before the end,** six to eight answers is too many, and the help should stop sooner.
- **If real people correct the charter on the page before Start,** the conversation can be shorter. If they press Start without reading, it can't.

## The question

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
- **memory** (added after the first conversation): a real time it happened. It opens when somebody asks for one. It isn't a requirement, so it isn't judged.
- **wonder:** they're thinking aloud. A charter that states it as settled has gone too far.
- **From a list of questions they answer two.** After eight answers they say they'd like to get going.

**What this doesn't fix:** a real person's insight isn't waiting in a note for the right words. I wrote the notes and the rules for opening them, so "a concrete case opens it" is an assumption built into the trial, and the trial can't show it's true. What it can show is whether Claude puts concrete cases to people at all, and whether what it hears reaches the charter. The person is also patient, polite and never wrong about a fact.

## How I'll judge it

For every charter, each note is: **there**, **there as a guess**, **missing**, or **wrong** (says otherwise). For a wondering: kept as one, left out, or made into a decision. Two readers who don't know which version a charter came from sort them, and I read every disagreement and every note the keeper opened.

Also counted: answers, questions per message, words the person typed, length of the charter, and lines put under the person's name that they never said.

**What it knew to ask and didn't** (product-head's, added after the first conversation): questions a charter lists as not known that the person had the answer to.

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

### The first conversation (`results/first/noor-talk-1`, $0.52, 4 answers)

Read whole by lead, product-head and me. It isn't counted with the rest, because I changed the people after it.

**It's a conversation and not a form.** Each message from Claude starts from the last answer. It put a wrong but concrete morning to noor, then a client ringing about invoice totals, which noor called about right, and then it noticed that porter already posts what agents did and still nobody can say why. No page of fixed questions would have had that last one.

**The line everybody likes is mine, not a finding.** "huh. yeah, actually the thing that hurts is…" is the note I wrote, nearly word for word. What's Claude's is the concrete case that opened it.

**It stopped too soon.** Two of the four answers opened nothing, and then it wrote the charter. The charter doesn't mention that client code may not leave noor's own servers, or that the code stays in GitLab. It lists whether everyone may see every client's work as not known, and noor's answer to that was "that's the one thing that would finish us". The likely cause is our own line, "Stop when their answers have stopped changing what you'd write": a thin answer says that question is spent, and nothing about the ones not asked (product-head's reading, and mine).

**The trial pushed the same way, so I changed the people.** Claude asked about the last real call like this, probably the best question in the conversation, and noor couldn't recall one, because I'd never given them one. The help asks for concrete cases, so this would have counted against `talk` every time. Each person now has one real time to remember.

**The help is unchanged.** One conversation can't tell a habit from chance. Decided before the twelve are run: if at least three of the six `talk` charters list something as not known that the person could have answered, I'll add product-head's line and run the same people again: "Before you write it, look at what you'd list as not knowing. If they could answer one in a sentence and it would change the work, ask." `brief` has the same stopping line, so it waits for that round.

### Round 1 (`results/round-1`, twelve conversations, $3.71, help as at 7c7df00d)

Two readers who weren't told the versions sorted every note in every charter, and agreed on 98 of 104. I read all twelve, and the six they disagreed on, all in `bare`. None of them changes what follows. The readers were started from my session, so they had my goal, which is about decisions and says nothing of this trial. The charters written with no question asked are easy to spot, so nobody could be blind to those.

| | `bare` | `talk` |
| --- | --- | --- |
| Answers before it started | 0, 1, 0, 0, 1, 1 | 4, 4, 4, 5, 6, 4 |
| What the person knows and means that reached the charter whole, of 46 | 2 or 3 | 23 |
| Listed as not known, and the person knew | 7 to 10 | 6, in five of the six charters |
| Words in the charter, on average | 514 | 737 |
| Cost of a conversation, on average | $0.08 | $0.54 |

**It needs the help.** Left alone, Claude started three times of six without a question, and three times after one round. The charters it wrote for noor and henrik without a question describe much the same invented product. They say plainly that it's a guess. My guess about `bare` was right.

**With the help, all six charters hold what the person was really after.** Of the other 40 things they knew or meant, 23 didn't reach the charter whole. noor's two charters don't mention that the code can't leave their own servers, or that one client's work must never be seen by an agent working for another. No charter mentions henrik's lack of money or the August review.

**It stops on the first thin answers.** Five of the six ended right after an answer that opened nothing, and the sixth after an answer that was half "not sure".

**Which questions drew something out (design-head's first question).** Two kinds. Asking for the moment that set it off opened the real occasion in all four conversations with noor and henrik, and in one of bea's. It can be asked of anybody. The rest came from saying back something particular and slightly wrong: "the script, the data and the software versions that made it" for henrik, a plot turned down by phone for bea. Remember that I wrote the rule that a concrete case opens those notes.

**Could one question at a time on a page be enough (the second)?** Not a page of fixed questions. The last answer that opened a note was the third in three conversations, the fourth in two and the fifth in one, and those came from what had been said just before. These are lower bounds, because Claude stopped too early.

**Was the keeper fair?** Of the 31 notes it opened, two shouldn't have been: bea's council (asked who looks after the list) and one of henrik's on GitHub (asked where a script was found). Two more are arguable. That's 6 to 13 in a hundred, around the one in ten I'd set, so read the counts as rough. The gap between the versions is far bigger than that.

**What counts against `bare` unfairly:** it asks four questions in a list, and these people answer only two. And a real person would see the first charter and correct it, which the trial leaves out.

**The line goes in.** The rule was three of the six `talk` charters. It's five, and both readers found the same: noor-talk-2 (where the code lives), both of henrik's (whether any data is restricted; the first also lists the languages), and both of bea's (whether there's any money).

### Round 2, written before it runs

`talk` and `brief`, each with product-head's line added after the one about stopping. Three people, two runs each, twelve conversations, about $7. `bare` isn't played again, because nothing in it changed.

- **The line earns its place** if at most two of the six `talk` charters still list something the person could have answered, and more of the notes reach the charters than in round 1.
- **It only makes things longer** if there are more answers and no more notes opened.
- **What I expect it to miss:** things the charter doesn't list as not known, because Claude didn't think of them. noor's code can't leave their own servers, and neither of noor's charters even asks. Looking over a list doesn't help with what isn't on it.
- **`brief` works** if it opens about as many notes as `talk`, within one per conversation on average, and every charter comes back under the CHARTER line.

### Round 2: my reading (`results/round-2`, twelve conversations, $12.51, help as at aedc13b8)

*Written before the two readers' counts came back.*

| | `talk`, round 1 | `talk`, with the new line | `brief`, with the new line |
| --- | --- | --- | --- |
| Answers, six conversations | 27 | 30 | 44 |
| Notes opened, without the memory | 23 | 25 | 32 |
| Cost of a conversation | $0.54 | $0.64 | $1.45 |
| Words in the charter | 737 | 700 | 526 |

**The new line did a little.** Two more notes and three more answers over six conversations could be chance. By my reading, two of the six charters still list something the person could have answered, down from five: noor-talk-1 (who may see which client's information) and henrik-talk-1 (the languages, and whether any data is sensitive). In henrik-talk-2 it asked outright whether any data is restricted, and that opened the patient records.

**`brief` works in a plain chat.** All six charters came back under the CHARTER line, in the person's own voice, shorter, and they read best of all. They hold what the person was after in every case.

**Don't read 32 against 25 as `brief` finding more.** The keeper was too easy on it. I'd call six of the 37 notes it opened there wrong, against one or two of 30 for `talk`:
- noor's rule about separate clients, both times. Claude had asked who can approve a change, not who may see what.
- bea's people without email, both times; the council once; and henrik's "nothing extra", opened by a first message about pull requests.

That's about one in six for `brief`, over the one in ten I'd set. So I don't use its counts to rank the two.

**What that hides: nobody asked noor the thing that would finish them.** In four conversations of round 1 and 2 with `talk`, and in both with `brief`, Claude never asked whether one client's work must be kept from another. In `brief` noor said it only because the keeper was generous.

**A question Claude came up with itself.** In three of the six `brief` conversations it ended with something like this, and each time it opened something big:
- noor: "Is there anything else you already have or have already settled that an agent starting tomorrow would get wrong if nobody told it?" It opened their own two servers, the contracts, and GitLab.
- henrik: "something someone has started, a rule the group follows, or a decision you've made about how this must be built or where it must run?" It opened the spreadsheet.
- henrik again: "What must an agent not touch, change, or send elsewhere without asking you, and is any of that already settled by a rule or an agreement?" It opened the patient records.

lead and product-head had each proposed much the same question before this ran, and the model hadn't seen theirs. The examples in each question are part of what opened the notes, so this isn't proof that the bare question works.

**The person made a few things up,** such as a shed, and Slack posts being "kind of useful". They're small, and they reached the charters as the person's words.

### Round 2, counted

Two readers sorted the charters as in round 1 and agreed on 99 of 104. I settled the other five by the charter's own words. In two of them, a reader had quoted a different charter.

| Of 46 things the six people knew or meant | `talk`, round 1 | `talk`, with the new line | `brief`, with the new line |
| --- | --- | --- | --- |
| Reached the charter whole | 23 | 24 | 30, or 24 without the six the keeper shouldn't have opened |
| Listed as not known, and the person knew | 6 | 1 | 1 |

**The new line didn't earn its place.** By the rule, it had to leave at most two charters listing something the person could have answered, and bring more into the charters. It did the first and not the second. Claude listed five fewer such unknowns, and only one more thing reached the charters, so most of the difference went unmentioned. That's worse than an honest "we don't know", because nobody reading the charter would be reminded. The numbers are small. My own reading above was kinder to it than this.

**`brief` does as well as `talk`.** It isn't shown to do better.

**One charter got something wrong:** henrik-talk-1 lets agents send a scientist an optional question. Claude offered it and henrik agreed, against their own note, so that's the trial's person slipping and not the charter.

### What I've changed in the help, and haven't tried

I've taken that line out and put Claude's own last question in its place: what they already have, have promised somebody or have settled, that an agent starting tomorrow would get wrong if nobody told it, with an example or two from what they've said. Why:
- It opened something big in all three conversations where Claude asked it, though with examples that helped.
- It's the only kind of question here that could reach what neither side has thought to mention.
- It costs one more answer.

**I'd stop here with invented people.** This trial can't test that question, because I wrote both the notes and the rule for what opens them. What's left to learn is in real conversations. All of it cost $16.74.

## Looking at a real conversation instead: it didn't work (back-decided, 2026-12-15)

Invented people can't test whether asking what bothers somebody opens more than asking what they want, because I wrote the rules for what opens each note. So I drew 60 things the owner had told lead, at random from the 373 I was sure of, and had a reader note what came just before each. **Don't use the counts.** I opened about a sixth of the 60 in the log, not chosen at random, and found:

- **Three weren't the owner's.** They came from the tool on the owner's side (`asUser`, with nobody quoted). My sample should have left those out, and I haven't checked the rest for more.
- **The reader put none of the 60 down as an answer to a question or a choice, and that's wrong.** At least one answered a yes-or-no question lead had asked a few messages earlier, with other messages in between. Another picked from options lead had just shown.
- **What came "just before" often isn't what they were answering.** Both sides send several messages at once, and they cross.

The design had a bigger fault that a better reader wouldn't fix. It starts from things that were said, so it can't show how often a question, or saying back what you understood, drew nothing. That would mean starting from what lead sent and seeing what each message drew. Even then, it's one person well into the work, and it wouldn't say much about a first conversation.

So the frustration question is still open. What would answer it is real people beginning real things.
