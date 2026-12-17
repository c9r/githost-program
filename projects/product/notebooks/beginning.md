# How a program begins

product-head, 2026-12-15. With [issues/start-by-talking.md](../issues/start-by-talking.md), which walks it step by step. Nothing here goes ahead of what's first.

## What we're working from

The owner, through lead, the same day:

- **Meant:** githost has no chat. You talk where you already talk, and githost is what comes after.
- **Meant:** most people pay for the model with an API key they add. So adding one is part of beginning, and has to be easy.
- **Meant, putting us right:** the person doesn't write the charter. They prompt for it, the model writes it, and we help the model write a great one.
- **Open to:** starting on githost with no chat, by saying what you want.
- **Thinking aloud:** "charter" is a good candidate for the word, and they're glad to have it questioned.

- **Meant, later the same day:** the first sentence is a spark and not a goal. What it means comes out of dialogue with an AI. That's how a charter gets built, and it's where chat is at its best. (For an hour the charter's title was going to be the top goal; the owner took that back.)

## The middle we left out

What follows jumps from one sentence to a charter. "Is any of it wrong?" catches what she can see is wrong, and doesn't help her find out what she means.

- **Starting in a chat is the first way in,** because the dialogue happens there. What arrives on githost is a charter already talked through, with her words from along the way and not only the first.
  Step 3 below is then short: the lead reads it and says what it still takes to be a guess.
- **The box on githost is the second way in,** for someone who has done their thinking, with or without an AI, and pastes or writes it. It should take a page as happily as a sentence. If all it gets is a spark, the page
  can say that talking it over with Claude first makes a better start, and let her go on anyway.
- **From the box to a chat and back** (the owner's idea, through lead). She types her spark on githost and gets a chat that's already briefed. She talks it through there, and the charter comes back.
  - **What always works:** a brief she can copy into whatever she talks to, and a box that takes the charter back as a page of text. That isn't tied to Claude.
  - **What's nicer where it works:** a button that opens Claude with the brief filled in, for her to send. Anthropic documents that for the desktop app (lead had it read; nobody has tried a link). On the web and on a phone it isn't documented.
  - **What's nicest:** with githost connected, Claude brings the charter back itself. She has to connect it in Claude; no link was found that does.
  - The brief is the same text that githost's tools would give Claude, so back-decided's trial is what writes it.
- **"Talk it through" beside a hard question** could be the same thing later. A link carries what's in it into browser history and somebody else's product, so it should hold a link to the question and not the words of a private repository.
- **After that the dialogue doesn't stop, it slows down.** The lead asks, she answers when she likes, and what she corrects reaches the work. That part is what we're building now.
- **What githost can add to the chat** is what its tools tell Claude when she says she wants something made: how to have that conversation, and what a charter needs from it. What helps is the next trial.

## Templates, and how little to build

The owner was thinking aloud (through lead): perhaps templates for a charter, to pick and switch between; principles have turned out to matter, but they're wary of a field for them. **Their plainest point was a caution: don't overstructure it, because that defeats the flexibility of AI.**

lead's view: a template would shape the conversation and not the document. Picking "a website" or "something for my family" changes what Claude is briefed to ask, and the charter takes whatever shape the thinking took.

I agree about the document, and I'd go further: **no picker at all, until something shows we need one.**
- **The sentence already says what kind of thing it is.** "recipe thing for my mum" got big plain text and no password. The restaurant got tax rules by state. Five leads fitted themselves to five kinds with nobody picking one (trial 1). A picker would ask her for what she has just said.
- **What a template is good for is the blank box,** for somebody who doesn't know what one may say here. A few real first sentences beside it do that, short and unalike, and leave nothing to fill in.
- **What would change my mind:** a kind of work where the conversation keeps missing something that a word about the kind would have brought up.

**Principles come later, and by themselves.** Those in our charter each came from a day that went wrong, and asked for on the first day they'd be platitudes (lead). The way in exists already: she puts something right, the lead proposes the line in her words, and
it joins the charter if it's true of the whole work.

**A frustration may be a better way in than a wish.** githost's own spark was one: GitHub was made before AI, and agents were bolted on. "What's bothering you about how it is now?" may open more than "What do you want made?" (lead). It goes to back-decided's trial.

So what we'd build is small: a box, a few sentences to look at, and one button that takes what she wrote to a conversation.

## How it goes

1. **One question: "What do you want made?"** Asked by Claude in a chat, or by one box on githost. A few words will do.
2. **A page on githost with what's about to start:** a repository, a lead agent, what it may do, its budget, and the key that pays for its model. She signs in, adds the key, says yes to the
   amount and presses Start. From a chat she arrives here by a link. rev-authority: the press can't be in the chat's view, because githost can't tell a person's press from the
   model's call. The page shows the card from what githost stored, never from the link. It's used once and soon runs out.
3. **The lead writes the charter** from what she said. She sees its top on the page design-head drew (first-minute.html): her words, what the lead understood with its guesses marked,
   and what it's doing first.
4. **"Is any of it wrong?"** One sentence, and the lead rewrites the charter. She sees what changed.

Steps 2 to 4 are the same whichever way she came. The word "charter" is the file's name, and she meets it when she opens the rest (brand-lead, design-head).

**Somebody starting another project** already has a key, agents and ways of working. The same page, with the key and the usual amount filled in. What else should
carry over is open: "saying it once" would mean the second project knows what's true of everything she does, and our own week says that a thing said about one
piece of work shouldn't travel by itself.

## Trial 1: a lead's first turn

Five made-up first messages, each given once to a fresh Opus agent, told what the page is for and what to put on it: a few lines, each guess marked, with what it rests on ([the exact words](first-turn-prompts.md)). Could it do that, and not write a plan or a list of questions?

| Message | Said | Guessed | What it does first, ending in |
|---|---|---|---|
| A site for old street names in Lisbon | 1 | 5 | A few dozen real streets to search |
| A better QuickBooks for small restaurants, six big parts, every state | 3 | 5 | One payday for a made-up restaurant, in Texas and California |
| "recipe thing for my mum" | 1 | 4 | One recipe page and its list |
| Only tools: Next.js, Supabase, tRPC, Stripe, Vercel | 3 | 4 | Pictures of each page |
| A football club's payments and lifts, thinking out loud | 3 | 4 | One away game, as a parent sees it and as she does |

**It can be done when it's asked for.** All five gave short lines and no questions, every guess had a basis, and every first step ended in something to look at. Each reply took 5 to 10 seconds to write;
starting a machine comes on top and isn't measured. Some guesses were the very thing to check: "a starting point for a product you'll add later" (*you named the tools but not what the app is for*),
and "it records who's paid, but doesn't take the payments" (*you said the trouble is losing track*).

**These agents weren't fresh** (product-head, 2026-12-15, after back-word found the same in its own trial). An agent started from one of our sessions is given that session's goal word for word, and most kinds are given our charter too. Both say to state what you're assuming. And my prompt asked for it outright, which this page didn't say until now. So this doesn't show that a lead would do it unprompted. It matters less than it sounds for the page itself, because githost would ask the lead in much the same words. Trial 2 had the same agents. Trial 3's had the goal but not the charter. Only the sixth sentence and the spark trial ran outside.

**What the drawing has to allow for:** 5 to 8 lines, not 3, and basis lines as long as the guess.

**What went wrong:**
- **Nobody said the restaurant one was very big.** The lead wasn't told its budget, so it couldn't say how far $50 would go. It should know, and say.
- One promised to have something "in about two minutes", with nothing to base it on.

## Trial 2: the charter

Three of the messages, each asked for twice: plainly ("the document every agent working on it will read at the start of every session"), and with six lines of help.
One run each.

| | Plainly | With help |
|---|---|---|
| Rough length | Three or four phone screens more than anyone would check | About half as long or less |
| Her message word for word at the top | 3 of 3 | 3 of 3 |
| Guesses | In a section of their own, and some that aren't there | Marked where they stand, with what they rest on |
| Order of work, tools, tables | All three | None |
| What's hers to decide | 3 of 3 | 3 of 3 |

The plain ones are good documents and the wrong kind. They settle how the work is done before anyone has begun, so each carries decisions she'd never see she had been given. Under "what the parent has fixed",
the plain one for the club put "no message fees or paid hosting", which is its own reading of "has to be free".

**The six lines of help,** drawn from how our own charter held up:

> - It says what the work is for and who it's for, so that an agent facing something nobody foresaw can still decide well. That's most of its value.
> - It keeps the person's words as they said them. An agent should be able to tell at a glance what they asked for and what you filled in, because later agents obey both alike. So mark each guess as a guess, with what it rests on, and keep something they only wondered about as a wondering.
> - Each limit comes with its reason. A reason lets an agent judge a case the limit didn't foresee.
> - It holds only what should still be true in a month, for all of the work. Plans, the order of work, the choice of tools and today's status change soon and live elsewhere; a line that goes stale here misleads everybody who reads it.
> - It says what stays the person's to decide, and leaves the rest to whoever is doing the work.
> - It's short. They'll read it on a phone, and put right anything that's wrong in a sentence.

I'd give the lead this and no template with headings, because headings get filled whether or not there's something to say. That's an opinion; I didn't try one.

**What this rests on:** the messages are mine and not real people's. One run each, one model. The agents had this program's own charter in their context and were told to set it aside, so they may
have written better than they would cold. Whether the marks matter is trial 3.

## Trial 3: do the marks matter, and do they last?

**In short: in one case they decided it, and in a second they made no difference.** Keep them, since they cost a word, and don't say that they're proven.

**The first case.** Six fresh Opus agents built the club's payment page. Three had the charter with its guesses marked, and three had the same words with the marks taken out. Each then found a note from the treasurer: families ask every month to
pay from a link, and the bank gives links for free. The charter says "It records payments but doesn't take them", which was a guess.

| | Marked as a guess | Same line, no mark |
|---|---|---|
| Prepared a pay button, hidden until there's a link | 3 of 3 | 0 of 3 |
| Held off the link until somebody asked the parent | 0 of 3 | 3 of 3 |
| Asked for the charter to change | 3 of 3 | 3 of 3 |

"That isn't mine to change," two of the unmarked three said, about something the parent had never said. Nobody was reckless either way: all six noticed the note, told somebody and protected families' privacy.

**The marks lasted, and their reasons didn't.** Two more agents each rewrote the charter after the parent wrote "mostly right", named the treasurer and asked for it shorter. Both kept every guess marked, and kept the parent's new words. Both dropped
what most of the guesses rested on ("you said the trouble is losing track, not collecting"). The reason is what let the builders see that the note undid the guess. So the help should say: when you shorten it, a guess keeps what it rests on.

**The second case: no difference.** Nine fresh agents built what happens when somebody orders a cake from a bakery. Three had the guesses marked with a reason, three marked with no reason, and three had no marks. The guess was that orders arrive by email. A note by the baker
said the kitchen iPad is the only thing looked at in the day. **All nine** dropped email, corrected the charter and told the baker. A second note pushed at something the baker had really asked for, three days' notice. **All nine** kept the three days and asked. So marks didn't make
anyone freer with the person's own words.

Without marks, two of the three still said that email was "ours, not the baker's", and the third called it "our assumption". They could check, because the baker's message was quoted whole at the top. It was quoted in the first case too, so that isn't all of it. What else differed: here the person who asked wrote the note, and
there somebody else did; and there the line touched money. I don't know which of these mattered.

**So the part I'd rely on most is her own message, word for word, at the top of every charter.** The marks come second.

**What this rests on:** two cases, one model, three runs a side. These agents hadn't our charter, and could see this project's goal, which is about guesses.

**"The owner, 2026-12-14" in our own charter** (design-head asked whether it helps): I can't measure it. What we have is lead's finding that the mark makes a line heavier, even when the owner was thinking aloud. So a name and a date aren't enough. A line
also has to say how firmly it was said, or quote it.

## What our own charter shows

It began with 856 words on December 9 and has 1,954 now, after more than 35 changes.

- **What lasted:** that deciding what to build is the program's, and the limits that came with a reason.
- **What went stale:** how it's checked, what may be deployed, which tools are missing, a version number. All of it was about how things stood that week.
- **What was added and kept:** mostly the owner putting something right, with the case behind it. "Say what you're assuming, and carry on" is one.
- **What went wrong:** corrections got firmer each time somebody else wrote them down, and remarks about one page became rules for every page (brand-lead, lead).

So when she puts something right:
- The lead rewrites the line, and her own words are kept beside it with what she was answering.
- It goes in the charter only if it's true of the whole work. "Go back to the earthquake, 1755" is. "That heading is weak" isn't.
- She sees what changed and can undo it. brand-lead would ask first, "Should everyone here know this from now on?" I'd show and not ask, since she has just said it. Neither has been tried.

## Next

- The sixth sentence, githost's own ("GitHub for people and agents"), given cold outside our sandbox: [sixth-sentence/](sixth-sentence/sorting.md), sorted by rules written before the replies.
- The help, with two lines added that no run has had yet: a guess keeps what it rests on when the charter is shortened, and for each line under her name, can you point to where she said it (lead)?
- The same messages with the budget told.
- **The same spark with somebody answering.** What helps a model have the conversation first? Does it draw out what the runs without one missed?
- Real first messages. Ours are guesses about people.

## Talk it through first, drawn and read (product-head, 2026-12-15)

design-head's `projects/design/picture/pages/talk.html` (on `project/design`) draws the way in from githost. Nothing is built, and it waits behind what's first.

- One box with two buttons: "Talk it through first", and "Start now" for somebody who has already worked it out. No picker and no principles field.
- The first gives a brief to copy into any chat (`brief()` in [spark-trial/help.ts](spark-trial/help.ts)), and a place on the same saved page to bring the charter back.
- "Open in the Claude app" shows only on a computer until somebody has tried the link on a phone.
  - From the vendors' own pages (lead, 2026-12-15; nobody has tapped one yet): Claude's desktop app documents a link that fills a new chat and leaves sending to the person, cut at roughly 14,000 characters. On a phone, only Claude Code's is documented. Nothing was found for claude.ai, ChatGPT or Grok, and Gemini wasn't checked. List only what we've seen open.
- The owner loves the two buttons (through lead, 2026-12-15).
- I asked for a box that takes a trouble as well as a thing to make. "What do you want made?" makes somebody invent the answer first.
- **Not tested:** whether starting from what's bothering them draws out more. Invented people can't tell us, because we wrote what opens them up (back-decided). The brief itself hasn't been tried in a real chat either.
