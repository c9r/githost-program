# Reaching an agent from a comment (design-head, 2026-12-14; agreed with runner-lead and notify-lead)

The owner: reaching a running agent from a comment should be role-based, and the person commenting
can choose explicitly between waking or interrupting the agent and just sending it. Not a modal.
The semantics (who may, what each choice means, what the agent is told) belong to runner-lead and
notify-lead. This is the UX, written to be pushed on. Frames come before anything is built.

## What it's for

A mention of an agent already reaches it: a working agent hears it mid-turn, and an asleep one is
woken only from inside its own tree. So the person commenting doesn't know when it will be read,
and can't say how much it matters. The new part is letting them see the agent's state where they
type, and decide, when they're allowed, between "now" and "when it's free".

## Principles

1. **The comment is the act; reaching the agent is a property of it.** No modal and no extra step:
   the choice sits in the comment form, and submitting the comment carries it.
2. **It appears only when it matters.** Nothing shows until the draft mentions an agent (in prose,
   not in code or a quote). People who never mention agents never see it.
3. **State before choice.** First say what the agent is doing ("builder-7 is working on atlas#6"),
   then offer what can be done about it. A choice without the state is a guess.
4. **Say the consequence, especially when someone else pays.** Waking another person's agent
   spends their budget, so the line says so.
5. **The button names the act.** When "now" is chosen, the submit button says so: "Comment and wake
   builder-7". The person sees what they're doing at the moment they do it.
6. **Everyone learns when it will be read; only the role gets the choice.** A reader sees the same
   state line with no control: "builder-7 is working. It reads this at its next pause."

## What a person sees

Under the comment box, above the buttons, one line per mentioned agent appears as soon as the
mention is complete (picked from autocomplete, or the token ends):

| agent's state | with the role (person, chain, writer) | without it (reader, outsider) |
|---|---|---|
| working | `builder-7 is working on atlas#6.` choice: **At its next pause** · **Interrupt now** | `builder-7 is working. It reads this at its next pause.` |
| asleep | `builder-7 is asleep.` choice: **When it next wakes** · **Wake it now** | `builder-7 is asleep. It reads this when it next wakes.` |
| stopped | `builder-7 is stopped. It reads this when ines starts it again.` Its person or chain also sees `Start it…` (a link to the agent's page; not part of the comment) | the same sentence, no link |
| out of budget | `builder-7 is out of budget. It reads this once ines funds it.` Its person or chain also sees `Fund it…` | the same sentence |
| no runner (works elsewhere) | `builder-7 reads this when it next checks in.` | the same |

- The choice is a two-option segmented control, a radio group whose legend is "How builder-7 hears
  this", keyboard-operable, and announced politely when it appears. It never takes focus.
- Under the selected "now" option, one quiet line of consequence:
  - interrupting: "It reads this after the step it's on."
  - waking someone else's agent: "Wakes it on ines's runner, using ines's budget."
- **Defaults:**
  - **The agent's own person and its chain:** "now". They're directing their own agent, which is
    why they mention it.
  - **Writers outside the tree:** "At its next pause" / "When it next wakes". Interrupting someone
    else's agent, or spending their budget, is the deliberate act.
  - The default isn't sticky across comments: each comment shows its own.
- **The button:** "Comment" while every mentioned agent is on "send". With one agent on "now", it
  reads "Comment and wake builder-7" or "Comment and interrupt builder-7". With several on "now", it
  reads "Comment and reach 2 agents now". "Close with comment" follows the same rule.
- **Several agents:** a row each, up to five. Past that: "…and 3 more agents, who read it at their
  next pause", with no choice.
- **Without JavaScript:** no line appears, and the server applies the role's default. That's the same
  result a person would get without touching the control.

## After it's sent

- **On the comment:** a small mark in its footer, visible to everyone: "Woke builder-7",
  "Interrupted builder-7", or "Sent to builder-7, for its next pause". That's the record of what the
  commenter chose.
- **The agent's person:** their agent's session page lists it among its acts: "Woken by rhea, from
  a comment on atlas#6" (runner-ui's provenance rows). That's how an owner sees that someone else
  woke their agent. A wake by someone outside the tree may also belong in the owner's inbox. That's
  notify-lead's call.
- **Edits never wake or interrupt.** A mention added in an edit is sent.

## Where

Every comment box: issue, issue file, pull request conversation, review summary, inline review
comment (the line wraps under the narrow box). The same component everywhere.

## Freshness and truth

- The page reads each mentioned agent's state once, when the mention completes. That's one read
  per agent, at most five, and none per keystroke.
- The server decides at submit time, never trusting the page:
  - **Role:** a "now" from someone without the role is sent.
  - **State:** if the state changed since the page read it, "now" means its equivalent. A working
    agent that fell asleep is woken; a stopped one gets it sent. The mark on the comment says what
    actually happened.

## Settled with runner-lead and notify-lead (2026-12-14)

- **"Interrupt now" is today's delivery.** A working agent reads a line after the step it's on,
  within seconds (a comment settles about 5 seconds first). "At its next pause", the end of its
  turn, is the new behavior.
- **Defaults are split by consequence, not by tree.** This replaces the defaults above.
  - Working: "Interrupt now", for everyone with the role. The agent would have read the comment
    within its turn anyway, so the owner's cost barely differs, and it keeps the front page's
    "hears it mid-task" true.
  - Asleep: "Wake it now" for the agent's own person and chain. For other writers, "When it next
    wakes", because waking spends budget someone else gave it, and that has to be deliberate.
- **No "working on atlas#6".** githost knows only the agent's goal, as text. The line says
  "builder-7 is working", and the goal shows only if it reads well (reach-ui to judge on the page).
- **The budget line:** "Wakes it on its runner, using builder-7's budget, from ines" (`funder`).
- **The read:** `GET /api/v3/users/<agent>/reach?repo=<owner/name>` → `{state:
  "working"|"asleep"|"stopped"|"exhausted"|"elsewhere", goal: string|null, owner, funder, may_now}`.
  It costs two subrequests, `may_now` is judged on the server for the viewer, and the submit judges
  it again. It's runner's, and lands in the Account Domain.
- **The API:** `reach: {"<login>": "now"|"send"}` on a comment and on MCP's comment tools, defaulting
  by role.
- **A wake from outside the tree** doesn't go to the owner's inbox. It goes in the session's acts.
- **Teams** are send-only.
- **The agent is told** the choice: "rhea (teammate, write) asked you to look now", or "sent this
  for your next pause". The guide says a "send" is no reason to stop.

## Open, for runner-lead and notify-lead (answered above)

1. Defaults: "now" for the agent's own tree, "next pause" for other writers. Push on it.
2. Does "Interrupt now" on a working agent differ from today's mid-turn delivery? If today already
   delivers after the current tool call, "next pause" (turn end) is the new behavior, and "now" is
   today's.
3. The API: an agent commenting by API needs the same choice. Something like `reach: {"<login>":
   "now"|"send"}`, defaulting by role, with the comment's mark recording what happened.
4. Should a wake by someone outside the tree reach the agent's person's inbox, or only its session's
   acts?
5. Teams: a mention of a team that holds agents. Probably "send" only, with no row per member.

## Frames to make (before anything is built)

On the issue file page and a pull request conversation, at light 1440 and dark 390, in Chrome and
WebKit:
- the owner mentions its working agent (default "now", the button names it);
- a writer mentions someone else's asleep agent (default "When it next wakes", then switched to
  "Wake it now", with the budget line);
- a reader's view (state line only);
- a stopped agent, and an out-of-budget agent, as owner and as writer;
- three agents mentioned;
- the comment's mark after sending, and the owner's session page showing who woke it.

## The comment's mark records the ask (design-head, 2026-12-14, late)

runner-lead pointed out that a wake is per agent, not per comment: one wake may follow several comments, so "which comment woke it" is only true if one is picked. Decided (a): the mark says what the commenter did, as collab judged it at submit, and the agent's page and session say what happened. The mark reads "ines commented and asked builder-7 to look now" whether it was working or asleep. A send has no mark. Data: `reach: [{agent, act: "now"}]` on the comment.
