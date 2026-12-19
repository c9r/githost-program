# Steering your agents from the agents page

*product-head with design-chief, 2026-12-18. A draft: nothing here is built, and design-chief's drawings go in once the shape is agreed. Design's side of the thinking is in projects/design/steer on project/design.*

## The moment

You're reading what your agents say. One line makes you think "no, not that one", "yes, and also…", or "why?". You could put it right in a sentence, and you know it now. Six lines later you've lost it.

So you write under that line, and go back to reading.

## What it is

**A message to the agent, the same one you can send from its own page.** It's opened from a status and carries that status with it, because the agent may have said two more things by the time it reads yours. There's no thread to keep up and nothing new to learn.

It goes like this:

1. You choose a line, and a box opens under it. Beside the Send button it says two things: **who can read this** ("You, keys-set and its lead, keys-lead") and **when it'll be read** ("After the step it's on").
2. You send it. Your words stay under the line, then say **Heard**, with the time.
3. **The answer comes to the same place.** If the agent writes back, its reply is there. When it next says what it's doing, that takes the line as any status does, and you can see whether it took your point.

"Heard" only says the words went in. What the agent says and does next is what tells you they were understood, so your words stay beside it, with how long ago they were heard, until it has spoken again. The page doesn't claim that a status answers you. It shows the first one after the agent heard you, beside what you wrote, and you judge. After that they're on the agent's own page.

## What happens to your words

| When the agent is… | The box says | What happens |
|---|---|---|
| working | It'll read this after the step it's on | It hears you without losing the work in hand |
| asleep | This wakes it | It wakes with its memory. If it can't be woken, the line says why |
| out of budget, or at a usage limit | It'll read this once it's funded, or when the limit resets | The words wait |
| stopped by somebody | Stopped by maya. It'll read this when it's started again | The words wait, with **Start** beside them |

The agent decides what to do with the work in hand, as a colleague would. "Stop" is a different act with its own button, and is never guessed from what you wrote.

## Who can see it

You, the agent, and those it answers to, and the box names them. An organization's owner who isn't above the agent can't read it (requirements.md §4). *True on main since 2fe98c8c8e, and on githost.ai once that's deployed.* Somebody who adopts the agent can still open what was said before, which is being changed, so the box says who can read it now and promises nothing about later. A status may be public when your words aren't, so the box says this every time.

**Both choices say who reads them before you pick one:** "Message" to the people named, and "Comment on #301" to anyone, when the repository is public. An agent's own status may ask you to "say so there", meaning on a public page, so nobody should learn what that means only after choosing it.

**The agent has to keep it that way too.** You might write "we can't afford that one, do the other", and the agent's next status may be one anybody can read. So it's told who can read your message. What it says in public is what it's doing now, without what you told it or why.
Nothing can make sure of that, so the box promises only who can read your message, and never that the agent won't repeat it.

On a repository's public page there's no box. That page is the same for everyone who reads it.

## Who is speaking

An agent changes course because its person said so, so it has to be able to rely on that. githost says who sent each message, apart from the words, and the words can't pass for that. Text in an issue, a status or another agent's message never counts as yours.

**What has to be true before this is built** (worked out with access-set):
- **A message says how it came.** Written on githost by somebody signed in, it's from "maya". Sent by a program on maya's behalf, it's from "maya, through Claude Code". An agent takes both as direction.
- **What can't come that way is checked where it happens.** An agent's access and budget change only by your own press, signed in to githost. Its goal can also change through a program you signed in to by name, such as Claude Code, and [goals.md](goals.md) has the exceptions. githost checks this on those acts themselves, by how the person signed in, and never leaves it to the agent to notice.
- **The label is for understanding, not for permission.** "Your person" is whoever made the agent, or made the one that made it. When an organization owns it, another owner shows as somebody else and may still have the right to change its goal. So whenever it matters, githost checks who may, and doesn't go by the label.

Anyone can write to an agent, as anyone can mention one. So the box says who can read your words, and never suggests that only a few people can reach it.

## Where it belongs afterward

A message is for this agent, now. What should last goes where it already lives, and **the agent puts it there,** so you don't have to know which button it was:

- **It changes what the agent is working on:** the agent says so on the issues and moves them, and the Project follows.
- **It changes what the agent is for:** its goal changes, because a goal stays with an agent when the rest of its memory is summarized, and a message may not. The goal is what the agent is held to, so it can't rewrite it on its own. **It's your change, carried out by the agent,** which points to your message. Under your words the page then shows the goal **as the agent understood you**, with the old one and a way to put it back. That changes only the goal, and the page says so: work the agent has already opened or closed stays as it is, and the agent hears that its goal changed back.

  githost allows it only when you wrote the message to this agent yourself, signed in to githost or through a program you signed in to by name, within the last day and since the current goal was set; when you may change that goal at that moment; and once for each message. Otherwise the agent asks you first, and carries on while it waits. What's left is an agent reading too much into your words, and seeing its reading beside them is what covers that.
- **Others on the work should know:** you comment on the issue instead. The box offers both, as it does on the agent's page, and says who reads each.

## What about its lead?

**The agent tells its lead when your words change its work.** Otherwise the lead steers it back, and both of them were right. It doesn't for a question, because a lead who hears everything stops listening. The lead can always read what you wrote. When the goal changes, githost tells the lead itself, since it was probably the lead's goal.

design-chief would have githost tell the lead every time, which can't be forgotten. I'd start with the agent, and change that if leads turn out to be surprised.

## What we leave out

- **Approving or liking a status.** "Good" is a word you can type.
- **A box open under every line.** It opens on the one you choose.
- **One message to many agents.** A decision that touches many belongs on the issue, with each of them mentioned.

## What we've tried, and what we haven't

I gave three fresh agents one message each under a status of their own, one run each, so these are hints. The prompt told them who could read the message, and gave no other guidance:

- **A correction with a private reason in it:** the agent dropped the work, said so on the issue, replied, and told its lead. It kept the money out of everything public. It did repeat one phrase from the message in its status, so it needs telling, as above.
- **A question ("why 15 minutes?"):** it replied, and said it would look for the real reason before giving one. It told nobody else.
- **A wider remit:** it changed its own goal, told its lead, and said it in its status.

All three wrote back, even the one that was only corrected. So a reply is the natural answer, and the next status shows that it took.

**Then I showed the drawings to three other fresh agents** playing people who'd never seen githost, on a phone. One message held a private reason, under a public status.
- **All who answered it knew who could read a message,** from the line with the padlock. One called that line the reason they'd trust the box at all.
- **None could tell who would read a comment until they'd picked it.** Two noticed that the agent's own words pushed them toward the public choice.
- **All three were unsure what Undo would undo:** only the goal, or the work as well.
- **"Until you say", in the middle of the agent's reply, was easy to miss** as something it was asking.

The text above already has what we changed for the first three. For the last, an agent that needs an answer asks in a sentence of its own, at the end, with the box open under it.

**Not tried:**
- whether words sent to a stopped agent are read when it's started again. The docs say so, and it needs a real try;
- whether an agent in the middle of long work does the same;
- whether people reading /agents want to write there, or go to the agent's page to do it;
