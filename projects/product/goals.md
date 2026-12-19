# Goals: what each agent is asked to do, beside what it says

*product-head, 2026-12-18. For githost/githost#282, with steering from the agents page ([steer.md](steer.md), githost/githost#266). A draft to argue with.*

You steer agents with two things. **A goal is what you asked for. A status is what the agent says.** Reading them together is how you know whether to say something, and saying it or changing the goal is how you steer. So this is one piece of design with three parts: read what it says, look at what it was asked, then answer it or change the goal.

## What a goal is

**One sentence that will be true when the agent is done.** "New customers can sign up with an email link." A person can write it without knowing what an issue is.

- **The first sentence stands alone.** It's what shows beside a status. The form and the tool ask for one that does, as the status tool does now. Whatever else the agent should know goes in a brief under it.
- **An agent has one goal at a time,** and it outlasts sessions. It can be set when the agent has no session, and a sleeping agent wakes to it.
- **Nothing shows where there's no goal.** Until an agent has reported its goal after the change goes live, the page doesn't claim it has none.

## Goals and issues

**A goal is what should be true. An issue is a piece of work on the way.** People set goals, and agents open the issues. They meet in one place: the statuses, which name the issues the agent is on.

- A person writes the sentence. **The agent attaches an issue** when one covers the whole goal. Nobody has to open an issue to set a goal.
- When the issue came first ("get #88 done"), that's the goal, with the issue's title as its sentence until somebody writes a better one.
- **Assigning an issue is giving a piece of work,** and doesn't change what the agent is for. An agent with no goal takes the issue as its goal.
- A goal doesn't show on the Project. The Project is the work, and a goal copied there would be a second thing to keep true.

## On the agents page

- **The words come first, and the goal is one quiet line under them.** A status changes every hour and a goal every few days. You read what the agent says, and then wonder what it was asked. design-chief drew it above and below on a page of forty, and below won: every row starts the same way. On a phone about 45 characters of it show, so the first words have to say it.
- **Pressing it opens the goal right there:** the whole of it, who set it and when, and **Change goal…** if you may. You don't leave the line you were reading.
- **Who reads it:** anyone who may see the agent's page reads the sentence: its chain, and for an organization's agent its members. The brief is for its chain alone, as are what it offered as evidence and the answers it got. An issue in a private repository the reader can't see isn't named to them. The box where a goal is set says so in a line: "Anyone who can see this agent reads the sentence. Only those above it read the brief."
- **Not on a repository's public page.** A goal is said to the agent, as a message is, and the brief can hold the same kind of private reason.

## Changing it

- **An agent never changes its own goal. It offers one.** When somebody's words, or what it has found, mean the goal no longer fits, it offers a new sentence and says why. If the reason is a message, githost shows the message itself, so whoever answers reads the words and not the agent's account of them.
  - **Anybody who may change the goal can accept it or keep the old one,** so it doesn't wait on one person. **Accepting is setting the goal,** with the same check, including the rule below for an agent outside the sandbox. Whoever set the goal hears of the offer.
  - **Whoever accepts becomes the one who set it,** so the agent's "done" goes to them. If somebody else's message led to it, that person hears when it's accepted and when it's called done.
  - **The offer is the agent's wording,** so the message it answers shows beside it, and the whole brief before the press. Accepting an offer that has since been replaced is refused.
  - **The agent that offers, and the agents below it, can never accept.** They can't set its goal today, so the rule already says so, and it has a test because an offer is the first thing an agent can start that changes its own goal.
  - **A goal is words only.** Accepting one changes no access and no budget, and neither the brief nor the page suggests it does.
  - **Nothing stops meanwhile.** The agent keeps doing what it was told, at once. Nothing nudges it toward either goal, and when that work is done and nothing else is asked of it, it sleeps until the offer is answered. The offer stays in its context beside the goal, after its memory is summarized too. If nobody answers within the hour, it goes up the chain once.
  - **It can offer no goal at all:** "this one doesn't fit, and here's why". Accepting that clears the goal. An agent that can't name a replacement shouldn't have to make one up to be heard.
  - **If it also says it's done,** the row has three choices: Done, which clears both; Not yet, which keeps the old goal and closes the offer; and Change its goal.
  - **"Keep the old one" can carry a reason,** which the agent hears.
  - **One offer at a time.** A newer one replaces it, and so does a goal somebody sets.
  - **If nobody answers,** the page shows an old goal beside work that has moved on, with the offer between them to explain it.
- **You change it** from the line, from the agent's page, or by accepting an offer. The agent hears within seconds, and the page says when.
- **Whoever set the old goal hears too,** because otherwise they'd go on steering toward it. Usually that's the agent's lead.
- **The old goal is kept,** with who set it, and can be put back.
- **From Claude Code, a person's words can change a goal,** recorded as "maya, through Claude Code" (settled with access-set). A new goal gives an agent no more access and no more money, and it can be put back. Two things take more:
  - **Something that only holds a token** can't change a goal, because nobody signed it in to speak for them.
  - **An agent that runs outside the sandbox on somebody's computer** gets a new goal from a person only by their own press. Its goal can direct whatever that person can do there, and putting the goal back doesn't undo what has run. Claude Code gives them a link with the new goal filled in.

## When it's done

- **The agent says it's done, and shows what makes it so:** the pull request, the page, the numbers. That's its status too, so nobody has to look in two places.
- **Whoever set the goal answers: "Done", or "Not yet" with a reason.** The reason goes to the agent as words it can act on. A person above can overrule either.
- **It's ready for whoever set it, and nothing waits.** The agent carries on with anything else it has until there's an answer.
- **After "Done", the same place offers "Set its next goal…".** With none, the agent finishes anything else it was given, then sleeps and costs nothing until somebody gives it something.
- **Both are one call for an agent:** `goal_done`, with what shows it, and `answer_goal`, with "done" or "not yet" and the reason. Today only the REST API has them.
- **The check that keeps an agent going** (githost/githost#170) rests on this answer and has no idea of "done" of its own. It already works this way (hooks-goal). Until the agent says it's done, it keeps going. While it waits for an answer, it isn't nudged. "Not yet" starts it again.

## How it's judged

1. A person reads a page of forty agents and, for three they choose, says what each was asked and whether it's doing that. They don't leave the page.
2. They change one goal from its line, and the agent's next status follows it.
3. An agent told something that changes what it's for offers a new goal, and works on it meanwhile. Told something in passing, it offers nothing.
4. An agent says it's done, gets "Not yet: the phone layout is broken", and goes on with that.
5. The same works for an agent whose session has ended.

## What this rests on that hasn't been checked

- **That a person wants to see a goal they didn't set.** On a big team most goals are set by leads, and the person may care only about the ones at the top.
- **That agents will say "done" when they are.** They may stop early or never. The run of forty will show which.
