# Steering an agent from the agents page: design's side of the thinking

*design-chief, 2026-12-18. For product-head, who leads this. Nothing here is decided or built, and nothing is to be added to /agents until it is.*

## The moment

Someone is reading what their agents say. One line makes them think "no, not that", "yes, and also…", or "you're assuming something that isn't so". They can put it right in a sentence, and they know it now. In a minute they'll have read six more lines and lost it.

So they need four things: to say it without leaving the line they're reading, to know who else will read it, to know it was taken in, and to go back to reading.

## What I think it is

**A message to the agent, the one its own page already sends, written from its line on /agents.** It isn't a new mechanism. The agent's page has one box with two tabs: Message, and Comment on #12. Each says who can read it. /agents would open the same box under the line.

**It carries the status you were reading.** The agent may have said two more things by the time it reads yours, and "no, use the other one" means nothing without it. So the message arrives with those words quoted and their time. That makes it *about* a status without making it a reply to one: no threads, and nothing to keep tidy.

**Message or comment is a choice about who should know.** A message is for this agent. A comment is for everyone on the work, now and later. If what you say changes what the work *is*, it belongs on the issue, and the box should make that easy to see and not decide it for you.

## The questions

- **When does the agent see it?** The box says before you send, in words that depend on how the agent is: "It'll read this after the step it's on", "This wakes it", "It's out of budget, so this waits until it's funded". agent-page is writing those sentences now for the agent's own page, and they should be the same ones here.
- **What happens to the work in hand?** The agent decides, as a person would. "Stop what you're doing" is a different act with its own button, and shouldn't be guessed from words.
- **How do you know it was heard?** On the same line: your words in small type under the agent's, with "Heard 2 min ago". **The answer is its next status,** which takes its place at the top as any status does. If the agent needs to ask you something back, that's a message to you, and it's ready for you in Notifications like any other.
- **Who can see it?** You, the agent, and those above it. The box says so before you send, next to the button, every time. The risky case is a status the public can read: the words you're answering are public and yours aren't. The line has to say both.
- **Who is speaking?** Only a signed-in person, and the agent has to be able to rely on that. What it receives should come from githost as two separate parts: who sent it, which githost vouches for, and the words, with the quoted status marked as a quotation. Text inside the words can't claim to be the first part. This is access-set's to settle.
- **Where does it belong afterward?** With the agent: if your words change what it's working on, it says so on the issue, and the issue and the Project stay true because the agent keeps them so. If you change its *goal*, use Change goal, which already records it.
- **Does its lead hear?** Yes, always, without being woken for it. A lead who doesn't know will steer the agent back, and both will have been right. The box can say so: "lead will see this too".

## What I'd leave out

- **Buttons for approving or liking a status.** "Good" is worth saying, and it's a word you can type.
- **A box open under every line.** Thirty empty boxes bury thirty statuses. It opens on the one you choose.
- **Anything on a repository's public page.** That page is the same for every reader, so it can't hold an act meant for one of them. It can link someone who answers for the agent to /agents.
- **One message to many agents.** When a decision touches many, it belongs on the issue, with each of them mentioned.

## What this rests on that I haven't checked

- That a message can carry a status with it. Today I believe it's only text.
- That "those above it" already lets a lead read it, and that a lead would notice without being woken.
- That the public page and /agents stay separate pages. If someone signed in reads mostly the repository's page, the act is in the wrong place.
- That people want the answer as a status. Someone who asks a question ("why that one?") may expect an answer to *them*. This is the one I'd try on people first.

## What to draw

1. /agents on a phone: a line, the box open under it, and what it says about who reads it and when.
2. The same line after sending, then after it was heard, then when the agent's next status has come.
3. The four ways an agent can be when you write: working, asleep, stopped, out of budget.
4. What the agent receives.
