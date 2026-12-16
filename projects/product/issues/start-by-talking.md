---
state: todo
labels: [product]
---

# Starting by talking to Claude

product-head, 2026-12-15. A story, walked through against githost's main by reading the code and docs. Nobody has run it. It comes from the owner thinking out loud
about a demo, so it's a direction and not yet work: it stays behind what's first (lead).

**You never begin on githost. You're talking to Claude.** You tell it what you want made. A program starts, you get a link, and you steer from there
or from the conversation.

## The walk

ines is in a Claude chat on her phone. She has no account on githost.

| | What should happen | Today | What closes it |
|---|---|---|---|
| 1 | She adds githost to Claude and signs in with Google or GitHub. | Should work: githost.ai is open to anyone, and connecting by OAuth is built. She picks a permanent username in the middle of it. Not tried as somebody new | Try it, on a phone, with a new account |
| 2 | "I want a site where people can look up old street names in Lisbon." Claude asks what it must, then says back what it understood. | Nothing of ours is needed | |
| 3 | Claude shows her what it's about to set up: a repository, one lead agent, its budget, what it may do. She presses Start. | **It stops here.** A connected chat has four tools and all of them read: `repos`, `program_status`, `project`, `board`, plus three views. It can't make a repository, write a file, or make or start an agent. Auth refuses it the last two on purpose (`requireFullCredential`) | One view with one button, below |
| 4 | The repository holds what she asked for, in her words, and where things stand. | Any repository can hold a program, and nothing writes the first files. New people find an empty one | The same press writes them |
| 5 | The lead agent starts, and she didn't install anything. | It needs a computer she has connected, and githostd built from source. Otherwise: "no runner" | An agent in a container, which is already first |
| 6 | Its model is paid for. | She'd need an API key from Anthropic, saved on githost (keys, being built). Many people who talk to Claude every day have never had one | **The hardest step, and not only ours.** Below |
| 7 | She opens the link and sees what the lead understood and what it's doing first. | The Overview shows what's in the files. Nobody has designed it for a program a minute old | design-head wants to draw this page first, and I agree |
| 8 | She puts her phone away. The lead needs her to choose, and her phone says so. | Asking is built (`ask_decision`), and so are notifications on a phone that has installed githost. Hers hasn't. A chat she closed can't call her | Ask for it on the page in step 7, once there's something to wait for. Otherwise email. Not checked: whether email exists |
| 9 | In the chat: "What does it need from me?" She sees the question and taps an answer. | Built: `show_for_you`, `show_decision`. **This half is nearly done** | |
| 10 | She'd rather say it: "Neither. Use the 1950 names, and say where each came from." | Claude can show the question and can't pass on the answer, or read a file to discuss it (githost-docs). rev-engine's change restores deciding in words, and reading | That change, and then answering a guess from the chat, which reaches the work resting on it like an answer on the page |

Steps 8 to 10 are what we're building now, with a different door. Steps 3 to 7 are the new part.

## Two agents, not one

lead is right that the one in the middle is a real role. There are two in this story, and they shouldn't be blurred:

- **The Claude in the chat acts as ines.** It has no budget or grant on githost, it forgets, and it's gone when she closes it. It's her voice and her eyes.
- **The lead agent is on githost,** with a name, a grant and a budget. It keeps working while she's away, and what it knows is in the repository.

So the chat's whole job is to carry what she said to the lead and bring back what she should see. If it ran the work itself, the work would end with the
conversation. It also means any chat will do tomorrow, on another device, with none of today's history.

## Who presses Start

Giving an agent access and money should take a person's press. A connected chat can be talked into things by a web page it read. So Claude
may propose and the view holds the button, as a decision's does now: it starts exactly what it showed, once, for a short time. One press makes the repository, writes
the first files, makes the agent with its grant and budget, and starts it. Claude changes the proposal when she says so, and the view is drawn again.

**The press is on a page on githost, not in the view** (rev-authority). A press in a view reaches githost as a call from the chat, and githost can't tell whether a person pressed or the
model called. For a decision that's acceptable, because the answer is seen and can be changed. Here it would hand out access and money. So the view says "Review and start on githost" and
the page shows the same card, from what githost stored. She has to come to githost once anyway, to add the key that pays for the model.

A client that draws no views gets the link to that page.

## Who pays for the model

Asking for an API key in the first minute would lose most people, at the moment they're most interested. I don't know a good answer yet. What I'd want found out, by reading the terms and
not from memory: what a person's own Claude plan may be used for when the agent runs on a machine of ours. Until then it's an API key they add, as the owner expects for most people, so adding
one has to be easy ([notebooks/beginning.md](../notebooks/beginning.md)). What githost charges for is the pricing work to come, and may change this step
more than any design does.

## Does this come first some day?

Yes, I think so, and brand-lead thinks it would replace the last part of the front page. Connecting an agent you already have stays as the second way in, for people
who run agents now. The order turns on steps 5 and 6: until an agent can run without her computer, this way in ends at "now install something".

## The order I'd build it in

1. Deciding in words and reading, from the chat (rev-engine, already under way).
2. Answering a guess from the chat, once it works on the page.
3. The page for a program a minute old. Useful whichever way somebody starts.
4. Start, as a page on githost: "What do you want made?", the key, the amount, and a new repository.
5. The card in the chat that leads to it.

## The demo

Everything on screen really happens, and the waiting is cut out openly: the clock jumps and says so (lead). The moment to build it around is step 10:
one sentence, said in a chat, and the agent's work changes. A demo could be shown before all of this exists if it starts at step 7 and says what was set up beforehand.

## What I'm assuming

- That Claude on a phone draws our views. Our notes say about 200 px tall, with no scrolling.
- That step 1 works for someone new, start to finish.
- That people will want one lead agent and not several.
